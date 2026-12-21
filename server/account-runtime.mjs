import {createAccountRepository} from './account-repository.mjs'
import {createSessionRepository,createSessionService,createSessionAccountApi} from './account-sessions.mjs'
import {createWorkspaceDraftService} from './account-drafts.mjs'

// Deployment composition point. query must be a trusted parameterized
// PostgreSQL client, using the restricted runtime role. Identity issuance
// remains an internal provider callback, not a public endpoint.
export function createAccountRuntime({query,origin,lifetimeSeconds,drafting=null}={}){
  const repository=createAccountRepository(query)
  const sessionService=createSessionService({repository:createSessionRepository(query),origin,lifetimeSeconds})
  const workspaceDrafts=drafting===null?null:createWorkspaceDraftService(drafting)
  const accountApi=createSessionAccountApi({repository,sessionService,origin,workspaceDrafts})
  return {accountApi,sessionService}
}
