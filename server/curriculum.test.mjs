import {describe,it,expect,vi,afterEach} from 'vitest'
import {validateCurriculumWrite} from './curriculum-validation.mjs'
import {createAccountApi} from './account-api.mjs'
import {createAccountRepository} from './account-repository.mjs'
import {createAppServer} from './app.mjs'
const account='10000000-0000-4000-8000-000000000001',workspace='20000000-0000-4000-8000-000000000001',origin='https://example.test'
const sample=()=>({revision:0,curriculum:{grades:[{id:'g',name:'Grade 7',ageRange:'12',learningScope:'Motion',subjects:[{id:'s',name:'Robotics',description:'',lectures:[{id:'l',title:'Robot movement',updatedAt:'2026-12-09T00:00:00.000Z',sections:[{id:'sec',title:'Practice',blocks:[{id:'b',type:'text',content:'Try forward movement.'}]}]}]}]}],mediaAssets:[]}})
const blocks=p=>p.curriculum.grades[0].subjects[0].lectures[0].sections[0].blocks
const servers=[]
afterEach(async()=>{await Promise.all(servers.splice(0).map(s=>new Promise(resolve=>{s.close(resolve);s.closeAllConnections()})))})
describe('versioned curriculum persistence',()=>{
  it('preserves hierarchy, ordering and IDs; supports empty curriculum',()=>{
    const p=sample()
    blocks(p).push({id:'second',type:'heading',content:'Heading'})
    expect(validateCurriculumWrite(p)).toEqual(p)
    expect(validateCurriculumWrite({revision:2,curriculum:{grades:[],mediaAssets:[]}})).not.toBeNull()
  })
  it('refuses malformed images, unknown fields and invalid assets rather than silently dropping content',()=>{
    const p=sample()
    blocks(p)[0].type='image'
    expect(validateCurriculumWrite(p)).toBeNull()
    blocks(p)[0].type='text';blocks(p)[0].src='https://example.test/image.png'
    expect(validateCurriculumWrite(p)).toBeNull()
    const q=sample();q.curriculum.mediaAssets.push({id:'asset'})
    expect(validateCurriculumWrite(q)).toBeNull()
  })
  it('rejects duplicate IDs, invalid dates, invalid types, NUL and excessive text',()=>{
    const p=sample();blocks(p).push({...blocks(p)[0]})
    expect(validateCurriculumWrite(p)).toBeNull()
    const q=sample();q.curriculum.grades[0].subjects[0].lectures[0].updatedAt='2026-02-30T00:00:00.000Z'
    expect(validateCurriculumWrite(q)).toBeNull()
    const r=sample();blocks(r)[0].type=['text']
    expect(validateCurriculumWrite(r)).toBeNull()
    blocks(r)[0].type='text';blocks(r)[0].content='a\u0000b'
    expect(validateCurriculumWrite(r)).toBeNull()
    blocks(r)[0].content='a'.repeat(100001)
    expect(validateCurriculumWrite(r)).toBeNull()
  })
  it('uses trusted account IDs, validates writes, and exposes conflicts without data loss',async()=>{
    const p=sample(),repo={
      resolveAccount:vi.fn(async()=>account),
      readCurriculum:vi.fn(async()=>({revision:0,curriculum:p.curriculum})),
      writeCurriculum:vi.fn(async()=>({status:'saved',revision:1})),
    }
    const verifier=vi.fn(async()=>({issuer:'synthetic',subject:'owner'}))
    const app=createAppServer({accountApi:createAccountApi({verifyIdentity:verifier,repository:repo,origin})})
    await new Promise((resolve,reject)=>{app.once('error',reject);app.listen(0,'127.0.0.1',resolve)})
    servers.push(app)
    const url='http://127.0.0.1:'+app.address().port+'/api/workspaces/'+workspace+'/curriculum'
    const put=(body,site=origin)=>fetch(url,{method:'PUT',headers:{origin:site,'content-type':'application/json'},body:JSON.stringify(body)})
    verifier.mockResolvedValueOnce(null)
    expect((await fetch(url)).status).toBe(401)
    expect(await(await fetch(url)).json()).toEqual(p)
    expect(repo.readCurriculum).toHaveBeenCalledWith(account,workspace)
    expect((await put(p,'https://other.test')).status).toBe(403)
    expect((await put({...p,role:'owner'})).status).toBe(400)
    expect(repo.writeCurriculum).not.toHaveBeenCalled()
    expect(await(await put(p)).json()).toEqual({revision:1})
    expect(repo.writeCurriculum).toHaveBeenCalledWith(account,workspace,0,p.curriculum)
    repo.writeCurriculum.mockResolvedValueOnce({status:'conflict'})
    expect((await put(p)).status).toBe(409)
    repo.writeCurriculum.mockResolvedValueOnce({status:'denied'})
    expect((await put(p)).status).toBe(404)
  })
  it('parameterizes curriculum database calls',async()=>{
    const query=vi.fn().mockResolvedValue({rows:[{revision:1}]})
    const repo=createAccountRepository(query),p=sample()
    await repo.readCurriculum(account,workspace)
    expect(query).toHaveBeenLastCalledWith('SELECT * FROM codnbots.read_curriculum($1,$2)',[account,workspace])
    await repo.writeCurriculum(account,workspace,0,p.curriculum)
    expect(query).toHaveBeenLastCalledWith('SELECT * FROM codnbots.write_curriculum($1,$2,$3,$4::jsonb)',[account,workspace,0,JSON.stringify(p.curriculum)])
  })
})
