import { DisplayControls } from './Language'
import { useLocale } from './locale'
import { BrandLogo } from './BrandLogo'
import { useEffect,useState } from 'react'
import { ArrowLeft,ArrowRight,LockKeyhole,RefreshCw } from 'lucide-react'
import './welcome.css'
import './account-page.css'
import {WorkspaceTransfer} from './WorkspaceTransfer'
type Workspace={id:string;name:string;role:'owner'|'editor'|'viewer'}
type Status={kind:'loading'|'unavailable'|'restricted'|'error'}|{kind:'signed-out';signInEnabled:boolean}|{kind:'signed-in';workspaces:Workspace[];signInEnabled:boolean}
async function readAccount(signal:AbortSignal):Promise<Status>{
  const response=await fetch('/api/account',{credentials:'same-origin',cache:'no-store',signal})
  if(response.status===503)return {kind:'unavailable'}
  const signInEnabled=response.headers.get('X-CodnBots-Sign-In')==='enabled'
  if(response.status===401)return {kind:'signed-out',signInEnabled}
  if(response.status===403)return {kind:'restricted'}
  if(!response.ok)return {kind:'error'}
  const data:unknown=await response.json()
  if(!data||typeof data!=='object'||!('workspaces' in data)||!Array.isArray(data.workspaces))return {kind:'error'}
  const workspaces=data.workspaces.filter((w):w is Workspace=>!!w&&typeof w==='object'&&typeof w.id==='string'&&typeof w.name==='string'&&['owner','editor','viewer'].includes(w.role))
  return {kind:'signed-in',workspaces,signInEnabled}
}
export function AccountPage(){
  const { t } = useLocale()
  const [status,setStatus]=useState<Status>({kind:'loading'})
  const [attempt,setAttempt]=useState(0)
  const [busy,setBusy]=useState(false)
  const [notice,setNotice]=useState('')
  useEffect(()=>{
    const controller=new AbortController()
    readAccount(controller.signal).then(value=>{if(!controller.signal.aborted)setStatus(value)}).catch(()=>{if(!controller.signal.aborted)setStatus({kind:'error'})})
    return ()=>controller.abort()
  },[attempt])
  function retry(){setStatus({kind:'loading'});setNotice('');setAttempt(n=>n+1)}
  async function logout(){
    setBusy(true);setNotice('')
    try{
      const response=await fetch('/api/account/logout',{method:'POST',credentials:'same-origin'})
      if(!response.ok)throw Error('Could not sign out. Try again.')
      setStatus({kind:'signed-out',signInEnabled:status.kind==='signed-in'&&status.signInEnabled});setNotice('Your server session has been revoked.')
    }catch{setNotice('Could not confirm sign-out. Try again.')}
    finally{setBusy(false)}
  }
  return <div className="welcome-page account-page">
    <header className="welcome-header"><a className="welcome-wordmark" href="/" aria-label={t("CodnBots welcome")}><BrandLogo className="welcome-mark-image" alt="" /><span>CODNBOTS <small>{t("ACCOUNT ACCESS")}</small></span></a><nav aria-label={t("Account navigation")}><a href="/">{t("Home")}</a><a href="/workspace">{t("Local workspace")}</a></nav><DisplayControls /></header>
    <main className="account-main">
      <div className="account-intro"><p className="welcome-kicker">{t("IDENTITY / WORKSPACE ACCESS")}</p><h1>{t("Account access")}<span>.</span></h1><p>{t("Server-verified accounts and membership information are kept separate from the browser-local teaching preview.")}</p><a className="welcome-overview-link" href="/"><ArrowLeft size={16}/> {t("Back to home")}</a></div>
      <section className="account-status" aria-labelledby="account-status-title">
        <LockKeyhole size={28} aria-hidden="true"/><h2 id="account-status-title">{t("Your session")}</h2>
        <div aria-live="polite">
          {status.kind==='loading'&&<p>{t("Checking account service…")}</p>}
          {status.kind==='unavailable'&&<><h3>{t("Account service not configured")}</h3><p>{t("The local preview is available without signing in. A real identity service and database connection are needed before account access can be enabled.")}</p></>}
          {status.kind==='signed-out'&&<><h3>{t("Not signed in")}</h3><p>{status.signInEnabled?t('No verified server session was found. Continue to the configured identity provider to sign in.'):t('No verified server session was found. Provider sign-in has not been connected to this preview.')}</p></>}
          {status.kind==='restricted'&&<><h3>{t("Account unavailable")}</h3><p>{t("Your identity does not have an active application account. Contact the deployment administrator.")}</p></>}
          {status.kind==='error'&&<><h3>{t("Could not check account access")}</h3><p>{t("Retry the server connection. No credentials are collected on this page.")}</p></>}
          {status.kind==='signed-in'&&<><h3>{t("Verified server session")}</h3><p>{status.workspaces.length} {t("assigned workspaces. These memberships are server-provided; the local editor has not been migrated.")}</p>{status.workspaces.length>0&&<ul className="account-memberships">{status.workspaces.map(w=><li key={w.id}><strong>{w.name}</strong><span>{t(w.role)}</span></li>)}</ul>}</>}
        </div>
        {notice&&<p role="status">{t(notice)}</p>}
        {status.kind==='signed-in'?<button className="welcome-primary" disabled={busy} onClick={()=>void logout()}>{busy?t('Signing out…'):t('Sign out')}</button>:<button className="account-retry" type="button" disabled={status.kind==='loading'||busy} onClick={retry}><RefreshCw size={16}/> {t("Check again")}</button>}
        {status.kind==='signed-out'&&status.signInEnabled&&<a className="welcome-primary" href="/api/account/login">{t("Sign in with identity provider")} <ArrowRight size={16}/></a>}
        <a className="welcome-overview-link" href="/studio">{t("Continue local demo")} <ArrowRight size={16}/></a>
      </section>
      {status.kind==='signed-in'&&status.workspaces.map(w=><WorkspaceTransfer key={w.id} id={w.id} name={w.name} role={w.role}/>)}
      <aside className="account-note"><strong>{t("Local data stays separate.")}</strong><p>{t("Opening this page does not upload, migrate or delete any existing lessons or robot programs. Do not enter real student information in the local demo.")}</p></aside>
    </main>
    <footer className="welcome-footer"><span>{t("CODNBOTS / FIELD STUDIO")}</span><span>{t("ACCOUNT FOUNDATION · PREVIEW")}</span></footer>
  </div>
}
