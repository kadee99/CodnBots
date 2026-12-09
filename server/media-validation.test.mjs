import {describe,it,expect} from 'vitest'
import {validateJpegDataUrl} from './media-validation.mjs'
import {validateCurriculumWrite} from './curriculum-validation.mjs'
const src='data:image/jpeg;base64,/9j/4AAQSkZJRgABAQAAAQABAAD/2wBDAAgGBgcGBQgHBwcJCQgKDBQNDAsLDBkSEw8UHRofHh0aHBwgJC4nICIsIxwcKDcpLDAxNDQ0Hyc5PTgyPC4zNDL/wAALCAAEAAQBAREA/8QAFAABAAAAAAAAAAAAAAAAAAAAAP/EABQQAQAAAAAAAAAAAAAAAAAAAAD/2gAIAQEAAD8AP//Z'
describe('bounded JPEG workspace storage',()=>{
  it('accepts actual JPEG data and rejects external/SVG/malformed values',()=>{
    expect(validateJpegDataUrl(src)).toMatchObject({width:4,height:4})
    for(const v of ['https://example.test/image.jpg','data:image/svg+xml;base64,AAAA','data:image/jpeg;base64,YmFk',src+'A',src.slice(0,-4),null])expect(validateJpegDataUrl(v)).toBeNull()
  })
  it('rejects oversized dimensions in JPEG headers',()=>{
    const bytes=Buffer.from(src.slice(23),'base64'),i=bytes.indexOf(Buffer.from([255,192]))
    expect(i).toBeGreaterThan(0);bytes.writeUInt16BE(65535,i+5)
    expect(validateJpegDataUrl('data:image/jpeg;base64,'+bytes.toString('base64'))).toBeNull()
  })
  it('preserves visual block and saved asset with strict typed fields',()=>{
    const p={revision:0,curriculum:{grades:[{id:'g',name:'Grade',ageRange:'',learningScope:'',subjects:[{id:'s',name:'Subject',description:'',lectures:[{id:'l',title:'Lecture',updatedAt:'2026-12-09T00:00:00.000Z',sections:[{id:'sec',title:'Section',blocks:[{id:'b',type:'snippet',content:'',caption:'Snapshot',src}]}]}]}]}],mediaAssets:[{id:'a',kind:'snippet',name:'Image',src}]}}
    expect(validateCurriculumWrite(p)).toEqual(p)
    p.curriculum.mediaAssets[0].src='https://example.test/'
    expect(validateCurriculumWrite(p)).toBeNull()
  })
})
