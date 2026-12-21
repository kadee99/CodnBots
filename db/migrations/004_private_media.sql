-- Bounded transitional private JPEG store. No public bucket, URLs or external provider.
BEGIN;
CREATE TABLE codnbots.media_blobs (
  workspace_id uuid NOT NULL REFERENCES codnbots.workspaces(id) ON DELETE CASCADE,
  hash text NOT NULL CHECK(hash ~ '^[0-9a-f]{64}$'),
  bytes bytea NOT NULL CHECK(octet_length(bytes) BETWEEN 16 AND 1048576),
  PRIMARY KEY(workspace_id,hash),
  CHECK(hash=encode(sha256(bytes),'hex')),
  CHECK(substring(bytes from 1 for 2)=decode('ffd8','hex') AND substring(bytes from octet_length(bytes)-1 for 2)=decode('ffd9','hex'))
);
CREATE TABLE codnbots.media_assets (
  workspace_id uuid NOT NULL REFERENCES codnbots.workspaces(id) ON DELETE CASCADE,
  id text NOT NULL CHECK(length(id) BETWEEN 1 AND 128),
  position integer NOT NULL CHECK(position>=0),
  name text NOT NULL CHECK(length(btrim(name)) BETWEEN 1 AND 240),
  kind text NOT NULL CHECK(kind IN ('image','snippet')),
  media_hash text NOT NULL,
  PRIMARY KEY(workspace_id,id), UNIQUE(workspace_id,position),
  FOREIGN KEY(workspace_id,media_hash) REFERENCES codnbots.media_blobs(workspace_id,hash)
);
ALTER TABLE codnbots.content_blocks DROP CONSTRAINT content_blocks_kind_check;
ALTER TABLE codnbots.content_blocks ADD COLUMN media_hash text, ADD COLUMN caption text CHECK(length(caption)<=10000);
ALTER TABLE codnbots.content_blocks ADD CONSTRAINT content_block_media_fk FOREIGN KEY(workspace_id,media_hash) REFERENCES codnbots.media_blobs(workspace_id,hash);
ALTER TABLE codnbots.content_blocks ADD CONSTRAINT content_block_kind_check CHECK(
  (kind IN ('text','heading','divider','spacer') AND media_hash IS NULL AND caption IS NULL) OR
  (kind IN ('image','snippet') AND media_hash IS NOT NULL)
);
REVOKE ALL ON codnbots.media_blobs,codnbots.media_assets FROM PUBLIC;
CREATE OR REPLACE FUNCTION codnbots.read_curriculum(p_account uuid,p_workspace uuid)
RETURNS TABLE(revision integer,curriculum jsonb) LANGUAGE sql STABLE SECURITY DEFINER SET search_path=pg_catalog
AS $$
SELECT COALESCE(v.revision,0),jsonb_build_object('grades',COALESCE((
  SELECT jsonb_agg(jsonb_build_object(
    'id',g.id,'name',g.name,'ageRange',g.age_range,'learningScope',g.learning_scope,
    'subjects',COALESCE((
      SELECT jsonb_agg(jsonb_build_object('id',s.id,'name',s.name,'description',s.description,
        'lectures',COALESCE((
          SELECT jsonb_agg(jsonb_build_object('id',l.id,'title',l.title,'updatedAt',l.updated_at,
            'sections',COALESCE((
              SELECT jsonb_agg(jsonb_build_object('id',sec.id,'title',sec.title,
                'blocks',COALESCE((
                  SELECT jsonb_agg((jsonb_build_object('id',b.id,'type',b.kind,'content',b.content) ||
                  CASE WHEN b.media_hash IS NOT NULL THEN jsonb_build_object('src','data:image/jpeg;base64,'||replace(encode(mb.bytes,'base64'),chr(10),'')) ||
                    CASE WHEN b.caption IS NOT NULL THEN jsonb_build_object('caption',b.caption) ELSE '{}'::jsonb END ELSE '{}'::jsonb END) ORDER BY b.position)
                  FROM codnbots.content_blocks b LEFT JOIN codnbots.media_blobs mb ON mb.workspace_id=b.workspace_id AND mb.hash=b.media_hash WHERE b.workspace_id=w.id AND b.section_id=sec.id
                ),'[]'::jsonb)) ORDER BY sec.position)
              FROM codnbots.lecture_sections sec WHERE sec.workspace_id=w.id AND sec.lecture_id=l.id
            ),'[]'::jsonb)) ORDER BY l.position)
          FROM codnbots.lectures l WHERE l.workspace_id=w.id AND l.subject_id=s.id
        ),'[]'::jsonb)) ORDER BY s.position)
      FROM codnbots.subjects s WHERE s.workspace_id=w.id AND s.grade_id=g.id
    ),'[]'::jsonb)) ORDER BY g.position)
  FROM codnbots.grades g WHERE g.workspace_id=w.id
),'[]'::jsonb),'mediaAssets',COALESCE((
  SELECT jsonb_agg(jsonb_build_object('id',ma.id,'name',ma.name,'kind',ma.kind,'src','data:image/jpeg;base64,'||replace(encode(mb.bytes,'base64'),chr(10),'')) ORDER BY ma.position)
  FROM codnbots.media_assets ma JOIN codnbots.media_blobs mb ON mb.workspace_id=ma.workspace_id AND mb.hash=ma.media_hash WHERE ma.workspace_id=w.id
),'[]'::jsonb))
FROM codnbots.workspaces w
JOIN codnbots.memberships m ON m.workspace_id=w.id
JOIN codnbots.accounts a ON a.id=m.account_id
LEFT JOIN codnbots.curriculum_versions v ON v.workspace_id=w.id
WHERE w.id=p_workspace AND m.account_id=p_account AND NOT a.disabled
$$;

-- Snapshot replacement is explicit, atomic and version-checked. The trusted
-- HTTP layer validates every nested field before this function is invoked.
CREATE OR REPLACE FUNCTION codnbots.write_curriculum(p_account uuid,p_workspace uuid,p_revision integer,p_curriculum jsonb)
RETURNS TABLE(status text,revision integer) LANGUAGE plpgsql SECURITY DEFINER SET search_path=pg_catalog
AS $$
DECLARE current_revision integer;
BEGIN
  PERFORM 1 FROM codnbots.memberships m JOIN codnbots.accounts a ON a.id=m.account_id
  WHERE m.workspace_id=p_workspace AND m.account_id=p_account AND NOT a.disabled
  AND m.role IN ('owner','editor') FOR SHARE OF m,a;
  IF NOT FOUND THEN RETURN QUERY SELECT 'denied'::text,NULL::integer; RETURN; END IF;
  -- All curriculum writes serialize on the workspace row, including first save.
  PERFORM 1 FROM codnbots.workspaces w WHERE w.id=p_workspace FOR UPDATE;
  SELECT COALESCE((SELECT v.revision FROM codnbots.curriculum_versions v WHERE v.workspace_id=p_workspace),0) INTO current_revision;
  IF p_revision IS DISTINCT FROM current_revision OR current_revision>=2147483647 THEN
    RETURN QUERY SELECT 'conflict'::text,NULL::integer; RETURN;
  END IF;
  IF p_curriculum IS NULL OR jsonb_typeof(p_curriculum) IS DISTINCT FROM 'object'
    OR jsonb_typeof(p_curriculum->'grades') IS DISTINCT FROM 'array'
    OR jsonb_typeof(p_curriculum->'mediaAssets') IS DISTINCT FROM 'array'
    OR p_curriculum - 'grades' - 'mediaAssets' <> '{}'::jsonb
    OR octet_length(p_curriculum::text)>8000000 THEN
    RAISE EXCEPTION 'Invalid curriculum snapshot' USING ERRCODE='22023';
  END IF;
  DELETE FROM codnbots.grades WHERE workspace_id=p_workspace;
  DELETE FROM codnbots.media_assets WHERE workspace_id=p_workspace;
  DELETE FROM codnbots.media_blobs WHERE workspace_id=p_workspace;
  -- The HTTP boundary validates canonical JPEG data URLs and dimensions.
  -- Store one private blob per digest per workspace, with FK-backed references.
  INSERT INTO codnbots.media_blobs(workspace_id,hash,bytes)
    SELECT DISTINCT p_workspace,encode(sha256(raw),'hex'),raw FROM (
      SELECT decode(substr(ma->>'src',24),'base64') AS raw
      FROM jsonb_array_elements(p_curriculum->'mediaAssets') ma
      UNION ALL
      SELECT decode(substr(b->>'src',24),'base64')
      FROM jsonb_array_elements(p_curriculum->'grades') g
      CROSS JOIN LATERAL jsonb_array_elements(g->'subjects') s
      CROSS JOIN LATERAL jsonb_array_elements(s->'lectures') l
      CROSS JOIN LATERAL jsonb_array_elements(l->'sections') sec
      CROSS JOIN LATERAL jsonb_array_elements(sec->'blocks') b
      WHERE b->>'type' IN ('image','snippet') AND b->>'src' IS NOT NULL
    ) images;
  INSERT INTO codnbots.media_assets(workspace_id,id,position,name,kind,media_hash)
    SELECT p_workspace,ma->>'id',mi-1,ma->>'name',ma->>'kind',encode(sha256(decode(substr(ma->>'src',24),'base64')),'hex')
    FROM jsonb_array_elements(p_curriculum->'mediaAssets') WITH ORDINALITY AS mas(ma,mi);
  INSERT INTO codnbots.grades(workspace_id,id,position,name,age_range,learning_scope)
    SELECT p_workspace,g->>'id',gi-1,g->>'name',g->>'ageRange',g->>'learningScope'
    FROM jsonb_array_elements(p_curriculum->'grades') WITH ORDINALITY AS gs(g,gi);
  INSERT INTO codnbots.subjects(workspace_id,id,grade_id,position,name,description)
    SELECT p_workspace,s->>'id',g->>'id',si-1,s->>'name',s->>'description'
    FROM jsonb_array_elements(p_curriculum->'grades') g
    CROSS JOIN LATERAL jsonb_array_elements(g->'subjects') WITH ORDINALITY AS ss(s,si);
  INSERT INTO codnbots.lectures(workspace_id,id,subject_id,position,title,updated_at)
    SELECT p_workspace,l->>'id',s->>'id',li-1,l->>'title',l->>'updatedAt'
    FROM jsonb_array_elements(p_curriculum->'grades') g
    CROSS JOIN LATERAL jsonb_array_elements(g->'subjects') s
    CROSS JOIN LATERAL jsonb_array_elements(s->'lectures') WITH ORDINALITY AS ls(l,li);
  INSERT INTO codnbots.lecture_sections(workspace_id,id,lecture_id,position,title)
    SELECT p_workspace,sec->>'id',l->>'id',ti-1,sec->>'title'
    FROM jsonb_array_elements(p_curriculum->'grades') g
    CROSS JOIN LATERAL jsonb_array_elements(g->'subjects') s
    CROSS JOIN LATERAL jsonb_array_elements(s->'lectures') l
    CROSS JOIN LATERAL jsonb_array_elements(l->'sections') WITH ORDINALITY AS ts(sec,ti);
  INSERT INTO codnbots.content_blocks(workspace_id,id,section_id,position,kind,content,caption,media_hash)
    SELECT p_workspace,b->>'id',sec->>'id',bi-1,b->>'type',b->>'content',b->>'caption',
      CASE WHEN b->>'type' IN ('image','snippet') THEN encode(sha256(decode(substr(b->>'src',24),'base64')),'hex') ELSE NULL END
    FROM jsonb_array_elements(p_curriculum->'grades') g
    CROSS JOIN LATERAL jsonb_array_elements(g->'subjects') s
    CROSS JOIN LATERAL jsonb_array_elements(s->'lectures') l
    CROSS JOIN LATERAL jsonb_array_elements(l->'sections') sec
    CROSS JOIN LATERAL jsonb_array_elements(sec->'blocks') WITH ORDINALITY AS bs(b,bi);
  INSERT INTO codnbots.curriculum_versions(workspace_id,revision) VALUES(p_workspace,current_revision+1)
  ON CONFLICT(workspace_id) DO UPDATE SET revision=current_revision+1;
  RETURN QUERY SELECT 'saved'::text,current_revision+1;
END
$$;
REVOKE ALL ON FUNCTION codnbots.read_curriculum(uuid,uuid) FROM PUBLIC;
REVOKE ALL ON FUNCTION codnbots.write_curriculum(uuid,uuid,integer,jsonb) FROM PUBLIC;
COMMIT;
