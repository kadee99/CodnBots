\set ON_ERROR_STOP on
BEGIN;
INSERT INTO codnbots.accounts(id,issuer,subject) VALUES
('60000000-0000-4000-8000-000000000001','fixture','owner'),
('60000000-0000-4000-8000-000000000002','fixture','outsider');
INSERT INTO codnbots.workspaces(id,name) VALUES ('70000000-0000-4000-8000-000000000001','Media fixture');
INSERT INTO codnbots.memberships VALUES ('70000000-0000-4000-8000-000000000001','60000000-0000-4000-8000-000000000001','owner');
SET LOCAL ROLE codnbots_runtime;
DO $$
DECLARE a uuid:='60000000-0000-4000-8000-000000000001';
  b uuid:='60000000-0000-4000-8000-000000000002';
  w uuid:='70000000-0000-4000-8000-000000000001';
  payload jsonb;
  invalid jsonb;
BEGIN
  payload:='{"grades":[{"id":"g","name":"Grade","ageRange":"","learningScope":"","subjects":[{"id":"s","name":"Subject","description":"","lectures":[{"id":"l","title":"Lecture","updatedAt":"2026-12-09T00:00:00.000Z","sections":[{"id":"sec","title":"Section","blocks":[{"id":"b","type":"snippet","content":"","caption":"Snapshot","src":"data:image/jpeg;base64,/9j/4AAQSkZJRgABAQAAAQABAAD/2wBDAAgGBgcGBQgHBwcJCQgKDBQNDAsLDBkSEw8UHRofHh0aHBwgJC4nICIsIxwcKDcpLDAxNDQ0Hyc5PTgyPC4zNDL/wAALCAAEAAQBAREA/8QAFAABAAAAAAAAAAAAAAAAAAAAAP/EABQQAQAAAAAAAAAAAAAAAAAAAAD/2gAIAQEAAD8AP//Z"}]}]}]}]}],"mediaAssets":[{"id":"asset","name":"robot.jpg","kind":"snippet","src":"data:image/jpeg;base64,/9j/4AAQSkZJRgABAQAAAQABAAD/2wBDAAgGBgcGBQgHBwcJCQgKDBQNDAsLDBkSEw8UHRofHh0aHBwgJC4nICIsIxwcKDcpLDAxNDQ0Hyc5PTgyPC4zNDL/wAALCAAEAAQBAREA/8QAFAABAAAAAAAAAAAAAAAAAAAAAP/EABQQAQAAAAAAAAAAAAAAAAAAAAD/2gAIAQEAAD8AP//Z"}]}'::jsonb;
  IF (SELECT revision FROM codnbots.write_curriculum(a,w,0,payload)) IS DISTINCT FROM 1 THEN RAISE EXCEPTION 'media save failed'; END IF;
  IF (SELECT curriculum FROM codnbots.read_curriculum(a,w)) IS DISTINCT FROM payload THEN RAISE EXCEPTION 'media roundtrip failed'; END IF;
  IF EXISTS(SELECT FROM codnbots.read_curriculum(b,w)) THEN RAISE EXCEPTION 'media leaked'; END IF;
  IF (SELECT status FROM codnbots.write_curriculum(b,w,1,payload)) IS DISTINCT FROM 'denied' THEN RAISE EXCEPTION 'outsider wrote media'; END IF;
  invalid:=jsonb_set(payload,'{mediaAssets,0,src}','"data:image/jpeg;base64,YmFk"');
  BEGIN
    PERFORM * FROM codnbots.write_curriculum(a,w,1,invalid);
    RAISE EXCEPTION 'invalid bytes accepted';
  EXCEPTION WHEN check_violation THEN NULL;
  END;
  IF (SELECT curriculum FROM codnbots.read_curriculum(a,w)) IS DISTINCT FROM payload THEN RAISE EXCEPTION 'rollback lost media'; END IF;
  BEGIN
    PERFORM * FROM codnbots.media_blobs;
    RAISE EXCEPTION 'runtime can read raw media';
  EXCEPTION WHEN insufficient_privilege THEN NULL;
  END;
END $$;
RESET ROLE;
DO $$ BEGIN
 IF (SELECT count(*) FROM codnbots.media_blobs WHERE workspace_id='70000000-0000-4000-8000-000000000001')<>1 THEN RAISE EXCEPTION 'deduplication failed'; END IF;
 RAISE NOTICE 'PASS private media round trip, deduplication, access denial and rollback';
END $$;
ROLLBACK;
