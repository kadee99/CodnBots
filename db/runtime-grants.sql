-- Run only after a DBA creates the dedicated, non-owner, non-superuser
-- login role codnbots_runtime. Credentials belong in the secret manager.
GRANT USAGE ON SCHEMA codnbots TO codnbots_runtime;
GRANT EXECUTE ON FUNCTION codnbots.resolve_account(text,text) TO codnbots_runtime;
GRANT EXECUTE ON FUNCTION codnbots.list_workspaces(uuid) TO codnbots_runtime;
GRANT EXECUTE ON FUNCTION codnbots.read_document(uuid,uuid) TO codnbots_runtime;
GRANT EXECUTE ON FUNCTION codnbots.write_document(uuid,uuid,integer,jsonb) TO codnbots_runtime;
GRANT EXECUTE ON FUNCTION codnbots.issue_session(text,text,text,integer) TO codnbots_runtime;
GRANT EXECUTE ON FUNCTION codnbots.lookup_session(text) TO codnbots_runtime;
GRANT EXECUTE ON FUNCTION codnbots.revoke_session(text) TO codnbots_runtime;
GRANT EXECUTE ON FUNCTION codnbots.read_curriculum(uuid,uuid) TO codnbots_runtime;
GRANT EXECUTE ON FUNCTION codnbots.write_curriculum(uuid,uuid,integer,jsonb) TO codnbots_runtime;
