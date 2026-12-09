import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import './index.css'
import App from './App.tsx'
import { Welcome } from './Welcome'
import { WorkspaceDashboard } from './WorkspaceDashboard'
import { RobotLab } from './RobotLab'
import { isWelcomePath, isWorkspacePath, isAccountPath } from './entry-route'
import { AccountPage } from './AccountPage'

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    {isAccountPath(window.location.pathname) ? <AccountPage /> : isWelcomePath(window.location.pathname) ? <Welcome /> : isWorkspacePath(window.location.pathname) ? <WorkspaceDashboard /> : window.location.pathname.replace(/\/$/, '') === '/block-lab' ? <RobotLab /> : <App />}
  </StrictMode>,
)
