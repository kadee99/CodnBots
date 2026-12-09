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
  src text:='data:image/jpeg;base64,/9j/4AAQSkZJRgABAQAAAQABAAD/2wBDAAoHBwgHBgoICAgLCgoLDhgQDg0NDh0VFhEYIx8lJCIfIiEmKzcvJik0KSEiMEExNDk7Pj4+JS5ESUM8SDc9Pjv/2wBDAQoLCw4NDhwQEBw7KCIoOzs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozv/wAARCAAEAAQDASIAAhEBAxEB/8QAHwAAAQUBAQEBAQEAAAAAAAAAAAECAwQFBgcICQoL/8QAtRAAAgEDAwIEAwUFBAQAAAF9AQIDAAQRBRIhMUEGE1FhByJxFDKBkaEII0KxwRVS0fAkM2JyggkKFhcYGRolJicoKSo0NTY3ODk6Q0RFRkdISUpTVFVWV1hZWmNkZWZnaGlqc3R1dnd4eXqDhIWGh4iJipKTlJWWl5iZmqKjpKWmp6ipqrKztLW2t7i5usLDxMXGx8jJytLT1NXW19jZ2uHi4+Tl5ufo6erx8vP09fb3+Pn6/8QAHwEAAwEBAQEBAQEBAQAAAAAAAAECAwQFBgcICQoL/8QAtREAAgECBAQDBAcFBAQAAQJ3AAECAxEEBSExBhJBUQdhcRMiMoEIFEKRobHBCSMzUvAVYnLRChYkNOEl8RcYGRomJygpKjU2Nzg5OkNERUZHSElKU1RVVldYWVpjZGVmZ2hpanN0dXZ3eHl6goOEhYaHiImKkpOUlZaXmJmaoqOkpaanqKmqsrO0tba3uLm6wsPExcbHyMnK0tPU1dbX2Nna4uPk5ebn6Onq8vP09fb3+Pn6/9oADAMBAAIRAxEAPwDIooopHMf/2Q==';
  payload jsonb;
  invalid jsonb;
BEGIN
  payload:=jsonb_build_object('grades',jsonb_build_array(jsonb_build_object('id','g','name','Grade','ageRange','','learningScope','','subjects',jsonb_build_array(jsonb_build_object('id','s','name','Subject','description','','lectures',jsonb_build_array(jsonb_build_object('id','l','title','Lecture','updatedAt','2026-12-09T00:00:00.000Z','sections',jsonb_build_array(jsonb_build_object('id','sec','title','Section','blocks',jsonb_build_array(jsonb_build_object('id','b','type','snippet','content','','caption','Snapshot','src',src)))))))))),'mediaAssets',jsonb_build_array(jsonb_build_object('id','asset','name','robot.jpg','kind','snippet','src',src)));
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
