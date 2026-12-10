import { createHash, randomBytes } from 'node:crypto'
import { createAccountApi } from './account-api.mjs'

const TOKEN = /^[a-f0-9]{64}$/
const digest = token => createHash('sha256').update(token,'ascii').digest('hex')
export function createSessionRepository(query) {
  if(typeof query!=='function')throw new TypeError('Database query function required.')
  return {
    async issue(identity,hash,seconds){
      const {rows}=await query('SELECT codnbots.issue_session($1,$2,$3,$4) AS issued',[identity.issuer,identity.subject,hash,seconds])
      return rows[0]?.issued===true
    },
    async lookup(hash){
      const {rows}=await query('SELECT * FROM codnbots.lookup_session($1)',[hash])
      return rows[0]??null
    },
    async revoke(hash){await query('SELECT codnbots.revoke_session($1)',[hash])},
  }
}

export function createSessionService({repository,origin,lifetimeSeconds=1800}={}){
  const url=new URL(origin)
  if(url.origin!==origin||!['https:','http:'].includes(url.protocol)||
    (url.protocol==='http:'&&!['localhost','127.0.0.1','[::1]'].includes(url.hostname)))throw new TypeError('Exact HTTPS origin required; HTTP only on loopback.')
  if(!repository||!Number.isInteger(lifetimeSeconds)||lifetimeSeconds<60||lifetimeSeconds>28800)throw new TypeError('Invalid session configuration.')
  const secure=url.protocol==='https:'
  const name=secure?'__Host-codnbots_session':'codnbots_local_session'
  const flags='; Path=/; HttpOnly; SameSite=Strict'+(secure?'; Secure':'')
  const clearCookie=name+'='+flags+'; Max-Age=0'
  function read(request){
    const header=request.headers.cookie
    if(typeof header!=='string'||header.length>16384)return null
    const matches=header.split(';').map(p=>p.trim()).filter(p=>p.startsWith(name+'='))
    if(matches.length!==1)return null
    const value=matches[0].slice(name.length+1)
    return TOKEN.test(value)?digest(value):null
  }
  return {
    // Internal provider-callback interface ONLY. Never expose a public route
    // that accepts issuer/subject from a request body or header.
    async issueAfterVerifiedIdentity(identity,request){
      if(!identity||typeof identity.issuer!=='string'||!identity.issuer.trim()||identity.issuer.length>512||
         typeof identity.subject!=='string'||!identity.subject.trim()||identity.subject.length>512)throw new TypeError('Verified provider identity required.')
      const token=randomBytes(32).toString('hex'),hash=digest(token)
      // Revoke any previous browser session on sign-in; rotate the credential.
      const old=request?read(request):null
      if(old)await repository.revoke(old)
      if(!await repository.issue({issuer:identity.issuer,subject:identity.subject},hash,lifetimeSeconds))return null
      return name+'='+token+flags
    },
    async verifyIdentity(request){
      const hash=read(request)
      return hash?await repository.lookup(hash):null
    },
    async logout(request){
      const hash=read(request)
      if(hash)await repository.revoke(hash)
      return clearCookie
    },
  }
}
export function createSessionAccountApi({sessionService,repository,origin,workspaceDrafts=null}){
  return createAccountApi({
    verifyIdentity:request=>sessionService.verifyIdentity(request),
    logoutSession:request=>sessionService.logout(request),repository,origin,workspaceDrafts,
  })
}
