\set ON_ERROR_STOP on
BEGIN;
INSERT INTO codnbots.accounts(id,issuer,subject,disabled) VALUES
('30000000-0000-4000-8000-000000000001','test-issuer','active',false),
('30000000-0000-4000-8000-000000000002','test-issuer','disabled',true);
INSERT INTO codnbots.sessions(token_hash,account_id,created_at,expires_at)
VALUES (repeat('e',64),'30000000-0000-4000-8000-000000000001',now()-interval '2 hours',now()-interval '1 hour');
SET LOCAL ROLE codnbots_runtime;
DO $$
BEGIN
  IF NOT codnbots.issue_session('test-issuer','active',repeat('a',64),1800) THEN RAISE EXCEPTION 'issue failed'; END IF;
  IF codnbots.issue_session('test-issuer','disabled',repeat('b',64),1800) OR codnbots.issue_session('wrong-issuer','active',repeat('c',64),1800) THEN RAISE EXCEPTION 'unavailable account issued session'; END IF;
  IF (SELECT subject FROM codnbots.lookup_session(repeat('a',64))) IS DISTINCT FROM 'active' THEN RAISE EXCEPTION 'lookup failed'; END IF;
  IF EXISTS(SELECT FROM codnbots.lookup_session(repeat('e',64))) OR EXISTS(SELECT FROM codnbots.lookup_session(repeat('f',64))) THEN RAISE EXCEPTION 'expired or unknown token accepted'; END IF;
  BEGIN
    PERFORM codnbots.issue_session('test-issuer','active',repeat('d',64),28801);
    RAISE EXCEPTION 'excessive expiry accepted';
  EXCEPTION WHEN invalid_parameter_value THEN NULL;
  END;
  BEGIN
    PERFORM * FROM codnbots.sessions;
    RAISE EXCEPTION 'runtime can inspect raw sessions';
  EXCEPTION WHEN insufficient_privilege THEN NULL;
  END;
  PERFORM codnbots.revoke_session(repeat('a',64));
  IF EXISTS(SELECT FROM codnbots.lookup_session(repeat('a',64))) THEN RAISE EXCEPTION 'revoked session accepted'; END IF;
  PERFORM codnbots.issue_session('test-issuer','active',repeat('9',64),1800);
END $$;
RESET ROLE;
UPDATE codnbots.accounts SET disabled=true WHERE subject='active' AND issuer='test-issuer';
SET LOCAL ROLE codnbots_runtime;
DO $$ BEGIN
  IF EXISTS(SELECT FROM codnbots.lookup_session(repeat('9',64))) THEN RAISE EXCEPTION 'disabled account retained session access'; END IF;
  RAISE NOTICE 'PASS session issue, lookup, expiry, revocation, disabled identity and restricted storage';
END $$;
ROLLBACK;
