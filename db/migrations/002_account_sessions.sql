-- Only token digests are stored. The provider callback must verify identity
-- before the trusted server calls issue_session; never expose this as public RPC.
BEGIN;
CREATE TABLE codnbots.sessions (
  token_hash text PRIMARY KEY CHECK (token_hash ~ '^[a-f0-9]{64}$'),
  account_id uuid NOT NULL REFERENCES codnbots.accounts(id) ON DELETE CASCADE,
  created_at timestamptz NOT NULL DEFAULT clock_timestamp(),
  expires_at timestamptz NOT NULL,
  CHECK (expires_at > created_at AND expires_at <= created_at + interval '8 hours')
);
CREATE INDEX sessions_expiry_idx ON codnbots.sessions(expires_at);
CREATE INDEX sessions_account_idx ON codnbots.sessions(account_id);
REVOKE ALL ON codnbots.sessions FROM PUBLIC;

CREATE FUNCTION codnbots.issue_session(p_issuer text,p_subject text,p_hash text,p_seconds integer)
RETURNS boolean LANGUAGE plpgsql SECURITY DEFINER SET search_path=pg_catalog
AS $$
DECLARE a_id uuid; issued timestamptz := clock_timestamp();
BEGIN
  IF p_seconds IS NULL OR p_seconds NOT BETWEEN 60 AND 28800 OR p_hash IS NULL OR p_hash !~ '^[a-f0-9]{64}$' THEN
    RAISE EXCEPTION 'Invalid session parameters' USING ERRCODE='22023';
  END IF;
  SELECT id INTO a_id FROM codnbots.accounts
    WHERE issuer=p_issuer AND subject=p_subject AND NOT disabled FOR SHARE;
  IF NOT FOUND THEN RETURN false; END IF;
  INSERT INTO codnbots.sessions(token_hash,account_id,created_at,expires_at)
  VALUES (p_hash,a_id,issued,issued+make_interval(secs=>p_seconds));
  RETURN true;
END
$$;

CREATE FUNCTION codnbots.lookup_session(p_hash text)
RETURNS TABLE(issuer text,subject text)
LANGUAGE sql STABLE SECURITY DEFINER SET search_path=pg_catalog
AS $$
  SELECT a.issuer,a.subject FROM codnbots.sessions s JOIN codnbots.accounts a ON a.id=s.account_id
  WHERE s.token_hash=p_hash AND s.expires_at > statement_timestamp() AND NOT a.disabled
$$;

CREATE FUNCTION codnbots.revoke_session(p_hash text)
RETURNS void LANGUAGE sql SECURITY DEFINER SET search_path=pg_catalog
AS $$ DELETE FROM codnbots.sessions WHERE token_hash=p_hash $$;

REVOKE ALL ON FUNCTION codnbots.issue_session(text,text,text,integer) FROM PUBLIC;
REVOKE ALL ON FUNCTION codnbots.lookup_session(text) FROM PUBLIC;
REVOKE ALL ON FUNCTION codnbots.revoke_session(text) FROM PUBLIC;
COMMIT;
