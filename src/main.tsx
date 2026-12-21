import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import './index.css'
import App from './App.tsx'
import { Welcome } from './Welcome'
import { WorkspaceDashboard } from './WorkspaceDashboard'
import { RobotLab } from './RobotLab'
import { isWelcomePath, isWorkspacePath, isAccountPath } from './entry-route'
import { AccountPage } from './AccountPage'
import {ServerStudio} from './ServerStudio'

import { LanguageProvider } from './Language'
import './language.css'
import './theme.css'

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <LanguageProvider>
      {window.location.pathname.replace(/\/$/,'')==='/server-studio'?<ServerStudio/>:isAccountPath(window.location.pathname) ? <AccountPage /> : isWelcomePath(window.location.pathname) ? <Welcome /> : isWorkspacePath(window.location.pathname) ? <WorkspaceDashboard /> : window.location.pathname.replace(/\/$/, '') === '/block-lab' ? <RobotLab /> : <App />}
    </LanguageProvider>
  </StrictMode>,
)
