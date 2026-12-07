// Unified local preview; homepage and legacy welcome route.
export function isWelcomePath(pathname: string): boolean {
  return pathname === '/' || pathname === '/welcome' || pathname === '/welcome/'
}

export function isWorkspacePath(pathname: string): boolean {
  return pathname === '/workspace' || pathname === '/workspace/'
}
