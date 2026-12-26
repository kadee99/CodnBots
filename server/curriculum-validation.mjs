import {validateJpegDataUrl} from './media-validation.mjs'
// Bounded whole-workspace snapshot; reject unsupported content instead of dropping it.
const exact=(value,keys)=>value!==null&&typeof value==='object'&&!Array.isArray(value)&&
  Object.keys(value).length===keys.length&&keys.every(key=>Object.hasOwn(value,key))
const string=(value,max,required=false)=>typeof value==='string'&&value.length<=max&&(!required||!!value.trim())&&!value.includes('\u0000')
export function validateCurriculumWrite(payload){
  if(!exact(payload,['revision','curriculum'])||!Number.isInteger(payload.revision)||payload.revision<0||payload.revision>=2147483647)return null
  const c=payload.curriculum
  if(!exact(c,['grades','mediaAssets'])||!Array.isArray(c.mediaAssets)||c.mediaAssets.length>512)return null
  if(Buffer.byteLength(JSON.stringify(c))>7000000)return null
  const images=new Map()
  let totalMedia=0
  const image=src=>{if(images.has(src))return true;const result=validateJpegDataUrl(src);if(!result)return false;totalMedia+=result.bytes;if(totalMedia>4*1024*1024)return false;images.set(src,true);return true}
  const assetIds=new Set()
  if(!c.mediaAssets.every(a=>{if(!exact(a,['id','name','kind','src'])||!string(a.id,128,true)||assetIds.has(a.id)||!string(a.name,240,true)||!['image','snippet'].includes(a.kind)||!image(a.src))return false;assetIds.add(a.id);return true}))return null
  const seen=[new Set(),new Set(),new Set(),new Set(),new Set()]
  const limits=[64,256,1024,4096,8192]
  const id=(value,level)=>{
    if(!string(value,128,true)||seen[level].has(value)||seen[level].size>=limits[level])return false
    seen[level].add(value);return true
  }
  const list=(value,check)=>Array.isArray(value)&&value.every(check)
  const block=b=>{
    if(!b||typeof b!=='object'||Array.isArray(b)||!id(b.id,4)||!string(b.content,100000))return false
    if(['image','snippet'].includes(b.type))return (exact(b,['id','type','content','src'])||exact(b,['id','type','content','src','caption']))&&image(b.src)&&(!Object.hasOwn(b,'caption')||string(b.caption,10000))
    return exact(b,['id','type','content'])&&['text','heading','subheading','divider','spacer'].includes(b.type)
  }
  const section=s=>exact(s,['id','title','blocks'])&&id(s.id,3)&&string(s.title,160,true)&&list(s.blocks,block)
  const lecture=l=>exact(l,['id','title','updatedAt','sections'])&&id(l.id,2)&&string(l.title,160,true)&&
    typeof l.updatedAt==='string'&&/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}\.\d{3}Z$/.test(l.updatedAt)&&
    Number.isFinite(Date.parse(l.updatedAt))&&new Date(l.updatedAt).toISOString()===l.updatedAt&&list(l.sections,section)
  const subject=s=>exact(s,['id','name','description','lectures'])&&id(s.id,1)&&string(s.name,160,true)&&string(s.description,10000)&&list(s.lectures,lecture)
  const grade=g=>exact(g,['id','name','ageRange','learningScope','subjects'])&&id(g.id,0)&&string(g.name,160,true)&&string(g.ageRange,160)&&string(g.learningScope,10000)&&list(g.subjects,subject)
  if(!list(c.grades,grade))return null
  return {revision:payload.revision,curriculum:c}
}
