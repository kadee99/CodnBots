// A separate, optional local-demo entry route. No account or authorization claim.
// Preserve the existing Studio as the default application route.
export function isWelcomePath(pathname: string): boolean {
  return pathname === '/welcome' || pathname === '/welcome/'
}

export function isWorkspacePath(pathname: string): boolean {
  return pathname === '/workspace' || pathname === '/workspace/'
}
