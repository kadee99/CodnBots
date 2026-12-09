// Adapter accepts a trusted PostgreSQL client's parameterized query function.
// The runtime role only needs the four restricted database functions.
export function createAccountRepository(query) {
  if (typeof query !== 'function') throw new TypeError('A database query function is required.')
  return {
    async resolveAccount({ issuer, subject }) {
      const { rows } = await query('SELECT codnbots.resolve_account($1,$2) AS id', [issuer, subject])
      return rows[0]?.id ?? null
    },
    async listWorkspaces(accountId) {
      const { rows } = await query('SELECT * FROM codnbots.list_workspaces($1)', [accountId])
      return rows
    },
    async readDocument(accountId, workspaceId) {
      const { rows } = await query('SELECT * FROM codnbots.read_document($1,$2)', [accountId, workspaceId])
      return rows[0] ?? null
    },
    async readCurriculum(accountId,workspaceId){
      const {rows}=await query('SELECT * FROM codnbots.read_curriculum($1,$2)',[accountId,workspaceId])
      return rows[0]??null
    },
    async writeCurriculum(accountId,workspaceId,revision,curriculum){
      const {rows}=await query('SELECT * FROM codnbots.write_curriculum($1,$2,$3,$4::jsonb)',[accountId,workspaceId,revision,JSON.stringify(curriculum)])
      return rows[0]
    },
    async writeDocument(accountId, workspaceId, revision, document) {
      const { rows } = await query('SELECT * FROM codnbots.write_document($1,$2,$3,$4::jsonb)', [accountId, workspaceId, revision, JSON.stringify(document)])
      return rows[0]
    },
  }
}
