import {describe,it,expect} from 'vitest'
import {starterWorkspace} from './seed'
import {editCurriculum,findItem,stepBlock} from './curriculum-edit'
const source=()=>structuredClone(starterWorkspace)
describe('curriculum management',()=>{
  it('deletes a grade and descendants, preserving unrelated grades and saved visuals',()=>{
    const w=source(),g=w.grades[0],result=editCurriculum(w,{gradeId:g.id},{kind:'delete'})
    expect(result.workspace.grades).toEqual(w.grades.slice(1))
    expect(result.workspace.mediaAssets).toBe(w.mediaAssets)
    expect(result.selection?.gradeId).toBe(w.grades[1].id)
    expect(w.grades).toHaveLength(2)
  })
  it('removes last grade or section safely',()=>{
    const w=source(),g=w.grades[0],s=g.subjects[0],l=s.lectures[0]
    const last={...w,grades:[g]}
    expect(editCurriculum(last,{gradeId:g.id},{kind:'delete'}).selection).toBeNull()
    const t={gradeId:g.id,subjectId:s.id,lectureId:l.id,sectionId:l.sections[0].id}
    const r=editCurriculum(w,t,{kind:'delete'})
    expect(findItem(r.workspace,t)).toBeNull()
    expect(r.selection).toEqual({gradeId:g.id,subjectId:s.id,lectureId:l.id})
    expect(findItem(r.workspace,r.selection!)?.lecture?.sections).toHaveLength(0)
  })
  it('renames only the scoped item and preserves its identity',()=>{
    const w=source(),g=w.grades[0],s=g.subjects[0]
    const t={gradeId:g.id,subjectId:s.id}
    const r=editCurriculum(w,t,{kind:'rename',name:'  New robotics ',detail:'Updated scope'})
    expect(findItem(r.workspace,t)?.name).toBe('New robotics')
    expect(r.workspace.grades[0].subjects[0].lectures).toBe(s.lectures)
    expect(()=>editCurriculum(w,t,{kind:'rename',name:' '})).toThrow('Enter a name')
  })
  it('deep duplicates a lecture with fresh IDs and preserved content',()=>{
    const w=source(),g=w.grades[0],s=g.subjects[0],l=s.lectures[0];let i=0
    const r=editCurriculum(w,{gradeId:g.id,subjectId:s.id,lectureId:l.id},{kind:'duplicate'},()=> 'new-'+(++i))
    const copy=findItem(r.workspace,r.selection!)!.lecture!
    expect(copy.title).toBe(l.title+' (copy)')
    expect(copy.id).not.toBe(l.id)
    expect(copy.sections[0].id).not.toBe(l.sections[0].id)
    expect(copy.sections[0].blocks[0].id).not.toBe(l.sections[0].blocks[0].id)
    expect(copy.sections[0].blocks[0].content).toBe(l.sections[0].blocks[0].content)
  })
  it('rejects stale targets and handles accessible block movement boundaries',()=>{
    const w=source()
    expect(()=>editCurriculum(w,{gradeId:'missing'},{kind:'delete'})).toThrow('no longer exists')
    const blocks=[{id:'a',type:'text' as const,content:'a'},{id:'b',type:'text' as const,content:'b'}]
    expect(stepBlock(blocks,'a',1).map(b=>b.id)).toEqual(['b','a'])
    expect(stepBlock(blocks,'a',-1)).toBe(blocks)
  })
})
