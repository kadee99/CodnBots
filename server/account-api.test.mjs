import {afterEach,describe,it,expect,vi} from 'vitest'
import {createAccountApi,validateDocumentWrite} from './account-api.mjs'
import {createAccountRepository} from './account-repository.mjs'
import {createAppServer} from './app.mjs'
const accountId='10000000-0000-4000-8000-000000000001',workspaceId='20000000-0000-4000-8000-000000000001'
const origin='https://example.test',path='/api/workspaces/'+workspaceId+'/document'
const servers=[]
async function start(accountApi){
  const server=createAppServer({accountApi,aiMode:'demo'})
  await new Promise((resolve,reject)=>{server.once('error',reject);server.listen(0,'127.0.0.1',resolve)})
  servers.push(server)
  return 'http://127.0.0.1:'+server.address().port
}
afterEach(async()=>{await Promise.all(servers.splice(0).map(s=>new Promise(resolve=>{s.close(resolve);s.closeAllConnections()})))})
const repository=()=>({
  resolveAccount:vi.fn().mockResolvedValue(accountId),
  listWorkspaces:vi.fn().mockResolvedValue([{id:workspaceId,name:'Test',role:'owner',internal:'not exposed'}]),
  readDocument:vi.fn().mockResolvedValue({revision:0,document:{title:'Test',notes:''},updated_at:'2026-12-09'}),
  writeDocument:vi.fn().mockResolvedValue({status:'saved',revision:1}),
})
const identity={issuer:'synthetic-test',subject:'alice'}
const valid={revision:0,document:{title:'First',notes:'Example'}}
const put=(body=valid,site=origin)=>({method:'PUT',headers:{origin:site,'content-type':'application/json'},body:JSON.stringify(body)})
describe('account foundation HTTP boundaries',()=>{
  it('is disabled in the existing demo without changing health',async()=>{
    const url=await start()
    expect((await fetch(url+'/api/account')).status).toBe(503)
    expect((await fetch(url+path)).status).toBe(503)
    expect(await (await fetch(url+'/api/health')).json()).toEqual({mode:'demo'})
  })
  it('rejects unverified identity and does not trust client identity headers',async()=>{
    const repo=repository(),url=await start(createAccountApi({verifyIdentity:async()=>null,repository:repo,origin}))
    expect((await fetch(url+path,{headers:{'x-user-id':accountId,'x-role':'owner'}})).status).toBe(401)
    expect(repo.resolveAccount).not.toHaveBeenCalled()
    expect(repo.readDocument).not.toHaveBeenCalled()
  })
  it('resolves only verified identities and exposes scoped workspace fields',async()=>{
    const repo=repository(),url=await start(createAccountApi({verifyIdentity:async()=>identity,repository:repo,origin}))
    expect(await(await fetch(url+'/api/account')).json()).toEqual({workspaces:[{id:workspaceId,name:'Test',role:'owner'}]})
    expect(repo.resolveAccount).toHaveBeenCalledWith(identity)
    expect(repo.listWorkspaces).toHaveBeenCalledWith(accountId)
    expect((await fetch(url+path)).status).toBe(200)
    expect(repo.readDocument).toHaveBeenCalledWith(accountId,workspaceId)
    repo.resolveAccount.mockResolvedValueOnce(null)
    expect((await fetch(url+path)).status).toBe(403)
  })
  it('rejects cross-origin writes, extra fields and invalid revisions, then saves valid data',async()=>{
    const repo=repository(),url=await start(createAccountApi({verifyIdentity:async()=>identity,repository:repo,origin}))
    expect((await fetch(url+path,put(valid,'https://other.test'))).status).toBe(403)
    expect((await fetch(url+path,put({...valid,accountId}))).status).toBe(400)
    expect((await fetch(url+path,put({...valid,revision:-1}))).status).toBe(400)
    expect(repo.writeDocument).not.toHaveBeenCalled()
    expect(await(await fetch(url+path,put())).json()).toEqual({revision:1})
    expect(repo.writeDocument).toHaveBeenCalledWith(accountId,workspaceId,0,valid.document)
    repo.writeDocument.mockResolvedValueOnce({status:'conflict'})
    expect((await fetch(url+path,put())).status).toBe(409)
    repo.writeDocument.mockResolvedValueOnce({status:'denied'})
    expect((await fetch(url+path,put())).status).toBe(404)
    repo.readDocument.mockResolvedValueOnce(null)
    expect((await fetch(url+path)).status).toBe(404)
  })
  it('does not expose internal errors or accept unsupported origins',async()=>{
    const repo=repository(),url=await start(createAccountApi({verifyIdentity:async()=>{throw Error('secret internal detail')},repository:repo,origin}))
    const response=await fetch(url+'/api/account')
    expect(response.status).toBe(503)
    expect(await response.json()).toEqual({error:'Account service unavailable.'})
    expect(()=>createAccountApi({verifyIdentity:async()=>identity,repository:repo,origin:'http://public.test'})).toThrow('HTTPS')
  })
  it('validates bounded text and uses parameterized database calls',async()=>{
    expect(validateDocumentWrite({revision:0,document:{title:'x',notes:'a'.repeat(100001)}})).toBeNull()
    const query=vi.fn().mockResolvedValue({rows:[{id:accountId}]})
    const repo=createAccountRepository(query)
    await repo.resolveAccount({issuer:"test' --",subject:'alice'})
    expect(query).toHaveBeenCalledWith('SELECT codnbots.resolve_account($1,$2) AS id',["test' --",'alice'])
    await repo.writeDocument(accountId,workspaceId,0,valid.document)
    expect(query).toHaveBeenLastCalledWith('SELECT * FROM codnbots.write_document($1,$2,$3,$4::jsonb)',[accountId,workspaceId,0,JSON.stringify(valid.document)])
  })
})
