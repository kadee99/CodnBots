\set ON_ERROR_STOP on
BEGIN;
INSERT INTO codnbots.accounts(id,issuer,subject) VALUES
('40000000-0000-4000-8000-000000000001','test','owner'),
('40000000-0000-4000-8000-000000000002','test','viewer'),
('40000000-0000-4000-8000-000000000003','test','other');
INSERT INTO codnbots.workspaces(id,name) VALUES
('50000000-0000-4000-8000-000000000001','Curriculum one'),
('50000000-0000-4000-8000-000000000002','Curriculum two');
INSERT INTO codnbots.memberships VALUES
('50000000-0000-4000-8000-000000000001','40000000-0000-4000-8000-000000000001','owner'),
('50000000-0000-4000-8000-000000000001','40000000-0000-4000-8000-000000000002','viewer'),
('50000000-0000-4000-8000-000000000002','40000000-0000-4000-8000-000000000003','editor');
SET LOCAL ROLE codnbots_runtime;
DO $$
DECLARE
  a uuid:='40000000-0000-4000-8000-000000000001';
  viewer uuid:='40000000-0000-4000-8000-000000000002';
  outsider uuid:='40000000-0000-4000-8000-000000000003';
  w uuid:='50000000-0000-4000-8000-000000000001';
  w2 uuid:='50000000-0000-4000-8000-000000000002';
  empty jsonb:='{"grades":[],"mediaAssets":[]}';
  payload jsonb:='{"grades":[{"id":"g","name":"Grade 7","ageRange":"12","learningScope":"Robot motion","subjects":[{"id":"s","name":"Robotics","description":"","lectures":[{"id":"l","title":"Movement","updatedAt":"2026-12-09T00:00:00.000Z","sections":[{"id":"t","title":"Practice","blocks":[{"id":"b2","type":"heading","content":"First"},{"id":"b1","type":"text","content":"Second"},{"id":"b3","type":"subheading","content":"Detail"}]}]}]}]}],"mediaAssets":[]}';
  invalid jsonb;
BEGIN
  IF (SELECT curriculum FROM codnbots.read_curriculum(a,w)) IS DISTINCT FROM empty THEN RAISE EXCEPTION 'new workspace not empty'; END IF;
  IF EXISTS(SELECT FROM codnbots.read_curriculum(outsider,w)) THEN RAISE EXCEPTION 'cross-workspace read'; END IF;
  IF (SELECT status FROM codnbots.write_curriculum(viewer,w,0,payload)) IS DISTINCT FROM 'denied'
    OR (SELECT status FROM codnbots.write_curriculum(a,w2,0,payload)) IS DISTINCT FROM 'denied' THEN RAISE EXCEPTION 'unauthorized write'; END IF;
  IF (SELECT revision FROM codnbots.write_curriculum(a,w,0,payload)) IS DISTINCT FROM 1 THEN RAISE EXCEPTION 'first write failed'; END IF;
  IF (SELECT curriculum FROM codnbots.read_curriculum(viewer,w)) IS DISTINCT FROM payload THEN RAISE EXCEPTION 'ordered round trip failed'; END IF;
  IF (SELECT status FROM codnbots.write_curriculum(a,w,0,empty)) IS DISTINCT FROM 'conflict' THEN RAISE EXCEPTION 'stale overwrite'; END IF;
  invalid:=jsonb_set(payload,'{grades,0,subjects,0,lectures,0,sections,0,blocks,1,type}','"image"');
  BEGIN
    PERFORM * FROM codnbots.write_curriculum(a,w,1,invalid);
    RAISE EXCEPTION 'unsupported block accepted';
  EXCEPTION WHEN check_violation THEN NULL;
  END;
  IF (SELECT curriculum FROM codnbots.read_curriculum(a,w)) IS DISTINCT FROM payload OR
    (SELECT revision FROM codnbots.read_curriculum(a,w)) IS DISTINCT FROM 1 THEN RAISE EXCEPTION 'failed save lost data'; END IF;
  IF (SELECT revision FROM codnbots.write_curriculum(outsider,w2,0,payload)) IS DISTINCT FROM 1 THEN RAISE EXCEPTION 'same IDs in isolated workspace failed'; END IF;
  IF (SELECT revision FROM codnbots.write_curriculum(a,w,1,empty)) IS DISTINCT FROM 2 THEN RAISE EXCEPTION 'empty replacement failed'; END IF;
  IF (SELECT curriculum FROM codnbots.read_curriculum(a,w)) IS DISTINCT FROM empty OR
    (SELECT curriculum FROM codnbots.read_curriculum(outsider,w2)) IS DISTINCT FROM payload THEN RAISE EXCEPTION 'delete isolation failed'; END IF;
  BEGIN
    PERFORM * FROM codnbots.content_blocks;
    RAISE EXCEPTION 'runtime can inspect tables';
  EXCEPTION WHEN insufficient_privilege THEN NULL;
  END;
  RAISE NOTICE 'PASS normalized curriculum, ordered IDs, role and workspace isolation, revisions, rollback and deletion';
END $$;
ROLLBACK;
