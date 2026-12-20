import {createHash} from 'node:crypto'
import {describe,it,expect,vi,afterEach} from 'vitest'
import {createSessionRepository,createSessionService,createSessionAccountApi} from './account-sessions.mjs'
import {createAppServer} from './app.mjs'
const origin='https://example.test',identity={issuer:'test-issuer',subject:'teacher'}
const headers=cookie=>({headers:{cookie}})
function fixture(){
  const records=new Map()
  const repository={
    issue:vi.fn(async(i,hash)=>{records.set(hash,i);return true}),
    lookup:vi.fn(async hash=>records.get(hash)??null),
    revoke:vi.fn(async hash=>{records.delete(hash)}),
  }
  return {repository,service:createSessionService({repository,origin})}
}
const servers=[]
afterEach(async()=>{await Promise.all(servers.splice(0).map(s=>new Promise(resolve=>{s.close(resolve);s.closeAllConnections()})))})
describe('opaque server sessions',()=>{
  it('generates unique 256-bit tokens, stores only digests and uses secure cookies',async()=>{
    const {service,repository}=fixture()
    const cookie=await service.issueAfterVerifiedIdentity(identity)
    expect(cookie).toMatch(/^__Host-codnbots_session=[a-f0-9]{64}; Path=\/; HttpOnly; SameSite=Strict; Secure$/)
    const pair=cookie.split(';')[0],token=pair.split('=')[1]
    const hash=createHash('sha256').update(token,'ascii').digest('hex')
    expect(repository.issue).toHaveBeenCalledWith(identity,hash,1800)
    expect(hash).not.toBe(token)
    expect(await service.verifyIdentity(headers(pair))).toEqual(identity)
    const rotated=await service.issueAfterVerifiedIdentity(identity,headers(pair))
    expect(rotated).not.toBe(cookie)
    expect(await service.verifyIdentity(headers(pair))).toBeNull()
    expect(await service.verifyIdentity(headers(rotated.split(';')[0]))).toEqual(identity)
  })
  it('rejects malformed, duplicate or spoofed credentials without repository access',async()=>{
    const {service,repository}=fixture()
    expect(await service.verifyIdentity({headers:{authorization:'Bearer fake','x-user-id':'teacher'}})).toBeNull()
    expect(await service.verifyIdentity(headers('__Host-codnbots_session=bad'))).toBeNull()
    const pair='__Host-codnbots_session='+'a'.repeat(64)
    expect(await service.verifyIdentity(headers(pair+'; '+pair))).toBeNull()
    expect(repository.lookup).not.toHaveBeenCalled()
  })
  it('rejects unknown identities and unsafe configuration, allows explicit loopback',async()=>{
    const {repository,service}=fixture()
    repository.issue.mockResolvedValueOnce(false)
    expect(await service.issueAfterVerifiedIdentity(identity)).toBeNull()
    await expect(service.issueAfterVerifiedIdentity({issuer:'',subject:'a'})).rejects.toThrow('Verified')
    expect(()=>createSessionService({repository,origin:'http://public.test'})).toThrow('HTTPS')
    expect(()=>createSessionService({repository,origin,lifetimeSeconds:999999})).toThrow('configuration')
    const local=createSessionService({repository,origin:'http://localhost:5173'})
    expect(await local.issueAfterVerifiedIdentity(identity)).toMatch(/^codnbots_local_session=.*HttpOnly; SameSite=Strict$/)
  })
  it('uses parameterized SQL for all session operations',async()=>{
    const query=vi.fn().mockResolvedValue({rows:[{issued:true}]})
    const r=createSessionRepository(query)
    await r.issue(identity,'hash',1800)
    expect(query).toHaveBeenCalledWith('SELECT codnbots.issue_session($1,$2,$3,$4) AS issued',[identity.issuer,identity.subject,'hash',1800])
    await r.lookup('hash')
    expect(query).toHaveBeenLastCalledWith('SELECT * FROM codnbots.lookup_session($1)',['hash'])
    await r.revoke('hash')
    expect(query).toHaveBeenLastCalledWith('SELECT codnbots.revoke_session($1)',['hash'])
  })
  it('authenticates an HTTP account request only with an issued cookie and revokes it on same-origin logout',async()=>{
    const {service,repository:sessions}=fixture()
    const repository={resolveAccount:vi.fn(async()=> '10000000-0000-4000-8000-000000000001'),listWorkspaces:vi.fn(async()=>[])}
    const app=createAppServer({accountApi:createSessionAccountApi({sessionService:service,repository,origin})})
    await new Promise((resolve,reject)=>{app.once('error',reject);app.listen(0,'127.0.0.1',resolve)})
    servers.push(app)
    const url='http://127.0.0.1:'+app.address().port
    const cookie=(await service.issueAfterVerifiedIdentity(identity)).split(';')[0]
    expect((await fetch(url+'/api/account')).status).toBe(401)
    expect((await fetch(url+'/api/account',headers(cookie))).status).toBe(200)
    expect((await fetch(url+'/api/account/logout',{method:'POST',headers:{cookie,origin:'https://other.test'}})).status).toBe(403)
    expect((await fetch(url+'/api/account',headers(cookie))).status).toBe(200)
    sessions.revoke.mockRejectedValueOnce(Error('db unavailable'))
    expect((await fetch(url+'/api/account/logout',{method:'POST',headers:{cookie,origin}})).status).toBe(503)
    const logout=await fetch(url+'/api/account/logout',{method:'POST',headers:{cookie,origin}})
    expect(logout.status).toBe(200)
    expect(logout.headers.get('set-cookie')).toContain('Max-Age=0')
    expect((await fetch(url+'/api/account',headers(cookie))).status).toBe(401)
    expect((await fetch(url+'/api/account',{method:'POST',body:JSON.stringify(identity)})).status).toBe(405)
  })
})
