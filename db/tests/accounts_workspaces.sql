\set ON_ERROR_STOP on
-- Synthetic CI data only. Run in an isolated disposable database as the migration owner.
BEGIN;
INSERT INTO codnbots.accounts(id,issuer,subject,disabled) VALUES
('10000000-0000-4000-8000-000000000001','test-issuer','alice',false),
('10000000-0000-4000-8000-000000000002','test-issuer','bob',false),
('10000000-0000-4000-8000-000000000003','test-issuer','viewer',false),
('10000000-0000-4000-8000-000000000004','test-issuer','disabled',true);
INSERT INTO codnbots.workspaces(id,name) VALUES
('20000000-0000-4000-8000-000000000001','Alice workspace'),
('20000000-0000-4000-8000-000000000002','Bob workspace');
INSERT INTO codnbots.memberships VALUES
('20000000-0000-4000-8000-000000000001','10000000-0000-4000-8000-000000000001','owner'),
('20000000-0000-4000-8000-000000000001','10000000-0000-4000-8000-000000000003','viewer'),
('20000000-0000-4000-8000-000000000001','10000000-0000-4000-8000-000000000004','editor'),
('20000000-0000-4000-8000-000000000002','10000000-0000-4000-8000-000000000002','owner');
INSERT INTO codnbots.workspace_documents(workspace_id) SELECT id FROM codnbots.workspaces;
SET LOCAL ROLE codnbots_runtime;
DO $$
DECLARE
  alice uuid:='10000000-0000-4000-8000-000000000001';
  bob uuid:='10000000-0000-4000-8000-000000000002';
  viewer uuid:='10000000-0000-4000-8000-000000000003';
  blocked uuid:='10000000-0000-4000-8000-000000000004';
  w1 uuid:='20000000-0000-4000-8000-000000000001';
  w2 uuid:='20000000-0000-4000-8000-000000000002';
  payload jsonb:='{"title":"First","notes":"Synthetic classroom note"}';
BEGIN
  IF codnbots.resolve_account('test-issuer','alice') IS DISTINCT FROM alice THEN RAISE EXCEPTION 'identity resolution failed'; END IF;
  IF codnbots.resolve_account('wrong-issuer','alice') IS NOT NULL OR codnbots.resolve_account('test-issuer','disabled') IS NOT NULL THEN RAISE EXCEPTION 'invalid identity accepted'; END IF;
  IF (SELECT count(*) FROM codnbots.list_workspaces(alice)) <> 1 OR (SELECT count(*) FROM codnbots.list_workspaces(blocked)) <> 0 THEN RAISE EXCEPTION 'membership listing leaked'; END IF;
  IF EXISTS(SELECT FROM codnbots.read_document(alice,w2)) OR EXISTS(SELECT FROM codnbots.read_document(blocked,w1)) THEN RAISE EXCEPTION 'unauthorized read'; END IF;
  IF (SELECT status FROM codnbots.write_document(bob,w1,0,payload)) IS DISTINCT FROM 'denied' OR
     (SELECT status FROM codnbots.write_document(viewer,w1,0,payload)) IS DISTINCT FROM 'denied' OR
     (SELECT status FROM codnbots.write_document(blocked,w1,0,payload)) IS DISTINCT FROM 'denied' THEN RAISE EXCEPTION 'unauthorized write'; END IF;
  IF (SELECT revision FROM codnbots.write_document(alice,w1,0,payload)) IS DISTINCT FROM 1 THEN RAISE EXCEPTION 'first save failed'; END IF;
  IF (SELECT status FROM codnbots.write_document(alice,w1,0,'{"title":"stale","notes":""}')) IS DISTINCT FROM 'conflict' THEN RAISE EXCEPTION 'stale write accepted'; END IF;
  IF (SELECT document FROM codnbots.read_document(viewer,w1)) IS DISTINCT FROM payload THEN RAISE EXCEPTION 'viewer read or conflict preservation failed'; END IF;
  BEGIN
    PERFORM * FROM codnbots.write_document(alice,w1,1,'{"title":"bad","notes":"","extra":true}');
    RAISE EXCEPTION 'invalid payload accepted';
  EXCEPTION WHEN check_violation THEN NULL;
  END;
  BEGIN
    PERFORM * FROM codnbots.accounts;
    RAISE EXCEPTION 'runtime role can read raw account table';
  EXCEPTION WHEN insufficient_privilege THEN NULL;
  END;
  IF (SELECT revision FROM codnbots.read_document(alice,w1)) IS DISTINCT FROM 1 THEN RAISE EXCEPTION 'invalid save changed version'; END IF;
  RAISE NOTICE 'PASS identity mapping, disabled accounts, workspace isolation, viewer access, revision conflicts, validation and runtime grants';
END
$$;
ROLLBACK;
