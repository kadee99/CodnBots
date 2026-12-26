import {nextLectureTime,createId,type WorkspaceState,type Grade,type Subject,type Lecture,type LectureSection,type ContentBlock} from './domain'
export type Target = {gradeId:string;subjectId?:string;lectureId?:string;sectionId?:string}
export type Edit = {kind:'rename';name:string;detail?:string;scope?:string}|{kind:'delete'}|{kind:'duplicate'}
export function findItem(workspace:WorkspaceState,t:Target){
  const grade=workspace.grades.find(g=>g.id===t.gradeId)
  const subject=grade?.subjects.find(s=>s.id===t.subjectId)
  const lecture=subject?.lectures.find(l=>l.id===t.lectureId)
  const section=lecture?.sections.find(s=>s.id===t.sectionId)
  const item=t.sectionId?section:t.lectureId?lecture:t.subjectId?subject:grade
  if(!item)return null
  return {grade,subject,lecture,section,item,name:'name' in item?item.name:item.title}
}
export function editCurriculum(workspace:WorkspaceState,t:Target,edit:Edit,id:()=>string=createId,now=new Date().toISOString()):{workspace:WorkspaceState;selection:Target|null}{
  const found=findItem(workspace,t)
  if(!found)throw new Error('This item no longer exists.')
  const name=edit.kind==='rename'?edit.name.trim():''
  if(edit.kind==='rename'&&!name)throw new Error('Enter a name.')
  let selection:Target|null=t
  const copyBlock=(b:ContentBlock)=>({...b,id:id()})
  const copySection=(s:LectureSection):LectureSection=>({...s,id:id(),blocks:s.blocks.map(copyBlock)})
  const copyLecture=(l:Lecture):Lecture=>({...l,id:id(),updatedAt:now,sections:l.sections.map(copySection)})
  const copySubject=(s:Subject):Subject=>({...s,id:id(),lectures:s.lectures.map(copyLecture)})
  const copyGrade=(g:Grade):Grade=>({...g,id:id(),subjects:g.subjects.map(copySubject)})
  function change<T extends {id:string}>(items:T[],target:string,rename:(x:T)=>T,duplicate:(x:T)=>T,parent:Target|null,key:keyof Target){
    const i=items.findIndex(x=>x.id===target)
    if(i<0)return items
    const next=[...items],item=next[i]
    if(edit.kind==='rename')next[i]=rename(item)
    if(edit.kind==='duplicate'){const copied=duplicate(item);next.splice(i+1,0,copied);selection={...(parent??{}),[key]:copied.id} as Target}
    if(edit.kind==='delete'){next.splice(i,1);const sibling=next[Math.min(i,next.length-1)];selection=sibling?{...(parent??{}),[key]:sibling.id} as Target:parent}
    return next
  }
  let grades=workspace.grades
  if(!t.subjectId)grades=change(grades,t.gradeId,g=>({...g,name,...(edit.kind==='rename'?{ageRange:edit.detail?.trim()||'Age range not set',learningScope:edit.scope?.trim()||'Add a short description of the learning scope for this grade.'}:{})}),g=>({...copyGrade(g),name:g.name+' (copy)'}),null,'gradeId')
  else grades=grades.map(g=>g.id!==t.gradeId?g:{...g,subjects:!t.lectureId?change(g.subjects,t.subjectId!,s=>({...s,name,description:edit.kind==='rename'?edit.detail?.trim()||'A new subject in your curriculum.':s.description}),s=>({...copySubject(s),name:s.name+' (copy)'}),{gradeId:g.id},'subjectId'):g.subjects.map(s=>s.id!==t.subjectId?s:{...s,lectures:!t.sectionId?change(s.lectures,t.lectureId!,l=>({...l,title:name,updatedAt:nextLectureTime(l,now)}),l=>({...copyLecture(l),title:l.title+' (copy)'}),{gradeId:g.id,subjectId:s.id},'lectureId'):s.lectures.map(l=>l.id!==t.lectureId?l:{...l,updatedAt:nextLectureTime(l,now),sections:change(l.sections,t.sectionId!,x=>({...x,title:name}),x=>({...copySection(x),title:x.title+' (copy)'}),{gradeId:g.id,subjectId:s.id,lectureId:l.id},'sectionId')})})})
  return {workspace:{...workspace,grades},selection}
}
export function stepBlock(blocks:ContentBlock[],id:string,direction:-1|1):ContentBlock[]{
  const from=blocks.findIndex(b=>b.id===id),to=from+direction
  if(from<0||to<0||to>=blocks.length)return blocks
  const next=[...blocks];[next[from],next[to]]=[next[to],next[from]];return next
}
