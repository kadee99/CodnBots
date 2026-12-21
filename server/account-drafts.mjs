import {createGenerationLimiter} from './generation-limits.mjs'

const fields=['revision','gradeId','subjectId','lectureId','sectionId','prompt']
const validId=v=>typeof v==='string'&&v.length>0&&v.length<=128&&!v.includes('\u0000')
export function validateDraftRequest(value){
  if(!value||typeof value!=='object'||Array.isArray(value)||Object.keys(value).some(k=>!fields.includes(k)&&k!=='previousDraft')||
    (Object.hasOwn(value,'previousDraft')&&(typeof value.previousDraft!=='string'||!value.previousDraft.trim()||value.previousDraft.length>20000))||
    !fields.every(k=>Object.hasOwn(value,k))||!Number.isInteger(value.revision)||value.revision<0||value.revision>2147483647||
    !['gradeId','subjectId','lectureId','sectionId'].every(k=>validId(value[k]))||typeof value.prompt!=='string'||!value.prompt.trim()||value.prompt.length>4000)return null
  return {...value,prompt:value.prompt.trim()}
}
const clip=(text,max)=>typeof text==='string'?text.length>max?text.slice(0,max)+' [truncated]':text:''
function sectionText(section,max){
  let result=''
  for(const b of section.blocks){
    if(!['text','heading','subheading'].includes(b.type))continue
    const room=max-result.length
    if(room<=0)break
    result+=(result?'\n':'')+clip(b.content,room)
  }
  return result.slice(0,max)
}
export function buildStoredDraftContext(curriculum,target){
  const grade=curriculum.grades.find(g=>g.id===target.gradeId)
  const subject=grade?.subjects.find(s=>s.id===target.subjectId)
  const index=subject?.lectures.findIndex(l=>l.id===target.lectureId)??-1
  const lecture=index>=0?subject.lectures[index]:null
  const section=lecture?.sections.find(s=>s.id===target.sectionId)
  if(!section)return null
  // Only stored text/heading content from the selected subject; no media,
  // other subjects/grades, later lessons, or client-authored context.
  const metadata='Grade: '+clip(grade.name,160)+' ('+clip(grade.ageRange,160)+')\nLearning scope: '+clip(grade.learningScope,1200)+'\nSubject: '+clip(subject.name,160)+'\nDescription: '+clip(subject.description,1200)+'\nCurrent lecture: '+clip(lecture.title,160)
  const selected='Selected section: '+section.title+'\n'+sectionText(section,12000)
  const other=lecture.sections.filter(s=>s.id!==section.id).slice(0,12).map(s=>clip(s.title,160)+': '+sectionText(s,600)).join('\n').slice(0,8000)
  const previous=subject.lectures.slice(Math.max(0,index-4),index).map(l=>clip(l.title,160)+': '+l.sections.slice(0,6).map(s=>clip(s.title,160)+': '+sectionText(s,300)).join('\n')).join('\n').slice(0,10000)
  const revisionText=target.previousDraft?'\n\nPrevious draft to revise:\n'+target.previousDraft.trim():''
  const stored=[metadata,selected,'Other sections (brief):\n'+other,'Earlier lectures (brief):\n'+previous].join('\n\n')
  return {prompt:target.prompt,sectionTitle:section.title,context:stored.slice(0,50000-revisionText.length)+revisionText}
}
export function createWorkspaceDraftService({generateDraft,mode,limiter=createGenerationLimiter()}={}){
  if(typeof generateDraft!=='function'||!['ai','demo'].includes(mode))throw new TypeError('Explicitly configured drafting provider and mode required.')
  const error=(status,message,headers)=>({status,payload:{error:message},headers})
  const canEdit=async(repo,account,workspace)=>(await repo.listWorkspaces(account)).some(w=>w.id===workspace&&['owner','editor'].includes(w.role))
  return {
    mode,
    async run({repository,accountId,workspaceId,payload,stillAuthenticated}){
      const target=validateDraftRequest(payload)
      if(!target)return error(400,'Select a saved section and provide a valid prompt.')
      if(!await canEdit(repository,accountId,workspaceId))return error(404,'Workspace draft unavailable.')
      const record=await repository.readCurriculum(accountId,workspaceId)
      if(!record)return error(404,'Workspace draft unavailable.')
      if(record.revision!==target.revision)return error(409,'Curriculum changed. Reopen the workspace before drafting.')
      const request=buildStoredDraftContext(record.curriculum,target)
      if(!request)return error(404,'Selected section unavailable.')
      const permit=limiter.acquire()
      if(!permit.allowed)return error(429,'Drafting service busy. Try again shortly.',{'Retry-After':String(permit.retryAfter)})
      try{
        // Recheck role and identity before sending context to the configured provider.
        if(!await stillAuthenticated()||!await canEdit(repository,accountId,workspaceId))return error(404,'Workspace draft unavailable.')
        let result
        try{result=await generateDraft(request)}catch{return error(502,'Drafting provider unavailable. No draft was inserted.')}
        if(result?.mode!==mode||typeof result.content!=='string'||!result.content.trim()||result.content.length>20000)return error(502,'Drafting provider returned an invalid response.')
        // Do not return a draft if membership/session/revision changed during inference.
        if(!await stillAuthenticated()||!await canEdit(repository,accountId,workspaceId))return error(404,'Workspace draft unavailable.')
        const latest=await repository.readCurriculum(accountId,workspaceId)
        if(!latest)return error(404,'Workspace draft unavailable.')
        if(latest.revision!==target.revision)return error(409,'Curriculum changed during generation. Reopen before drafting.')
        return {status:200,payload:{content:result.content.trim(),mode,revision:target.revision}}
      }finally{permit.release()}
    },
  }
}
