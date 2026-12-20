-- Provider-neutral foundation, applied by a dedicated migration owner.
-- Never run the application as that owner. These functions accept an identity
-- resolved by the trusted server, not an identity supplied by a browser.
BEGIN;
CREATE SCHEMA codnbots;
REVOKE ALL ON SCHEMA codnbots FROM PUBLIC;
CREATE TABLE codnbots.accounts (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  issuer text NOT NULL CHECK (length(issuer) BETWEEN 1 AND 512),
  subject text NOT NULL CHECK (length(subject) BETWEEN 1 AND 512),
  disabled boolean NOT NULL DEFAULT false,
  created_at timestamptz NOT NULL DEFAULT now(),
  UNIQUE (issuer, subject)
);
CREATE TABLE codnbots.workspaces (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  name text NOT NULL CHECK (length(btrim(name)) BETWEEN 1 AND 160),
  created_at timestamptz NOT NULL DEFAULT now()
);
CREATE TABLE codnbots.memberships (
  workspace_id uuid NOT NULL REFERENCES codnbots.workspaces(id) ON DELETE CASCADE,
  account_id uuid NOT NULL REFERENCES codnbots.accounts(id) ON DELETE CASCADE,
  role text NOT NULL CHECK (role IN ('owner','editor','viewer')),
  PRIMARY KEY (workspace_id,account_id)
);
CREATE INDEX memberships_account_idx ON codnbots.memberships(account_id,workspace_id);
-- Transitional text-only authoring checkpoint, not the final lecture schema.
-- Media and actual curriculum migration are deliberately deferred.
CREATE TABLE codnbots.workspace_documents (
  workspace_id uuid PRIMARY KEY REFERENCES codnbots.workspaces(id) ON DELETE CASCADE,
  revision integer NOT NULL DEFAULT 0 CHECK (revision >= 0),
  document jsonb NOT NULL DEFAULT '{"title":"","notes":""}',
  updated_at timestamptz NOT NULL DEFAULT now(),
  CHECK (
    jsonb_typeof(document) = 'object'
    AND document ?& ARRAY['title','notes']
    AND document - 'title' - 'notes' = '{}'::jsonb
    AND jsonb_typeof(document->'title') = 'string'
    AND jsonb_typeof(document->'notes') = 'string'
    AND length(document->>'title') <= 160
    AND length(document->>'notes') <= 100000
    AND octet_length(document::text) <= 524288
  )
);
REVOKE ALL ON ALL TABLES IN SCHEMA codnbots FROM PUBLIC;

CREATE FUNCTION codnbots.resolve_account(p_issuer text,p_subject text)
RETURNS uuid LANGUAGE sql STABLE SECURITY DEFINER SET search_path = pg_catalog
AS $$
  SELECT id FROM codnbots.accounts
  WHERE issuer=p_issuer AND subject=p_subject AND NOT disabled
$$;

CREATE FUNCTION codnbots.list_workspaces(p_account uuid)
RETURNS TABLE (id uuid,name text,role text) LANGUAGE sql STABLE SECURITY DEFINER SET search_path = pg_catalog
AS $$
  SELECT w.id,w.name,m.role
  FROM codnbots.memberships m JOIN codnbots.workspaces w ON w.id=m.workspace_id
  JOIN codnbots.accounts a ON a.id=m.account_id
  WHERE m.account_id=p_account AND NOT a.disabled ORDER BY w.name,w.id
$$;

CREATE FUNCTION codnbots.read_document(p_account uuid,p_workspace uuid)
RETURNS TABLE (revision integer,document jsonb,updated_at timestamptz)
LANGUAGE sql STABLE SECURITY DEFINER SET search_path = pg_catalog
AS $$
  SELECT d.revision,d.document,d.updated_at
  FROM codnbots.workspace_documents d
  JOIN codnbots.memberships m ON m.workspace_id=d.workspace_id
  JOIN codnbots.accounts a ON a.id=m.account_id
  WHERE d.workspace_id=p_workspace AND m.account_id=p_account AND NOT a.disabled
$$;

CREATE FUNCTION codnbots.write_document(p_account uuid,p_workspace uuid,p_revision integer,p_document jsonb)
RETURNS TABLE (status text,revision integer)
LANGUAGE plpgsql SECURITY DEFINER SET search_path = pg_catalog
AS $$
DECLARE next_revision integer;
BEGIN
  -- Lock membership and account rows so revocation and disablement cannot
  -- race a successful write in the same database transaction.
  PERFORM 1 FROM codnbots.memberships m JOIN codnbots.accounts a ON a.id=m.account_id
  WHERE m.workspace_id=p_workspace AND m.account_id=p_account AND NOT a.disabled
  AND m.role IN ('owner','editor') FOR SHARE OF m,a;
  IF NOT FOUND THEN RETURN QUERY SELECT 'denied'::text,NULL::integer; RETURN; END IF;
  UPDATE codnbots.workspace_documents d SET revision=d.revision+1,document=p_document,updated_at=clock_timestamp()
  WHERE d.workspace_id=p_workspace AND d.revision=p_revision
  RETURNING d.revision INTO next_revision;
  IF FOUND THEN RETURN QUERY SELECT 'saved'::text,next_revision; RETURN; END IF;
  RETURN QUERY SELECT 'conflict'::text,NULL::integer;
END
$$;
REVOKE ALL ON ALL FUNCTIONS IN SCHEMA codnbots FROM PUBLIC;
COMMIT;
