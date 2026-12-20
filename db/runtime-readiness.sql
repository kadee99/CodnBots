-- Read-only startup check, executed by the dedicated runtime login.
-- A pass is necessary, not sufficient, for deployment approval.
SELECT (
  current_user = 'codnbots_runtime'
  AND EXISTS (
    SELECT 1 FROM pg_catalog.pg_roles
    WHERE rolname = current_user
      AND NOT (rolsuper OR rolcreaterole OR rolcreatedb OR rolreplication OR rolbypassrls)
  )
  AND COALESCE(pg_catalog.has_schema_privilege(current_user, 'codnbots', 'USAGE'), false)
  AND NOT COALESCE(pg_catalog.has_schema_privilege(current_user, 'codnbots', 'CREATE'), true)
  AND NOT EXISTS (
    SELECT 1
    FROM unnest(ARRAY[
      'codnbots.resolve_account(text,text)',
      'codnbots.list_workspaces(uuid)',
      'codnbots.read_document(uuid,uuid)',
      'codnbots.write_document(uuid,uuid,integer,jsonb)',
      'codnbots.issue_session(text,text,text,integer)',
      'codnbots.lookup_session(text)',
      'codnbots.revoke_session(text)',
      'codnbots.read_curriculum(uuid,uuid)',
      'codnbots.write_curriculum(uuid,uuid,integer,jsonb)'
    ]) AS required(signature)
    WHERE NOT COALESCE(pg_catalog.has_function_privilege(
      current_user, pg_catalog.to_regprocedure(required.signature), 'EXECUTE'
    ), false)
  )
  AND NOT EXISTS (
    SELECT 1
    FROM pg_catalog.pg_class c
    JOIN pg_catalog.pg_namespace n ON n.oid = c.relnamespace
    WHERE n.nspname = 'codnbots' AND c.relkind IN ('r','p','v','m','f')
      AND (
        pg_catalog.has_table_privilege(current_user, c.oid, 'SELECT,INSERT,UPDATE,DELETE,TRUNCATE,REFERENCES,TRIGGER')
        OR pg_catalog.has_any_column_privilege(current_user, c.oid, 'SELECT,INSERT,UPDATE,REFERENCES')
      )
  )
) AS ready;
