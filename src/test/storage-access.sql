-- Live regression test: evaluate the installed storage read policy, not a copy.
-- Run through the database read-query tool. Every result must have passed=true.
WITH policy AS (
  SELECT qual
  FROM pg_policies
  WHERE schemaname = 'storage'
    AND tablename = 'objects'
    AND policyname = 'reader_images_read'
), cases(label, viewer_id, bucket, object_owner, share_kind, share_owner, expected) AS (
  VALUES
    ('owner can read unpublished image', '11111111-1111-4111-8111-111111111111', 'reader-images', '11111111-1111-4111-8111-111111111111', NULL, NULL, true),
    ('other reader cannot read unpublished image', '22222222-2222-4222-8222-222222222222', 'reader-images', '11111111-1111-4111-8111-111111111111', NULL, NULL, false),
    ('visitor cannot read unpublished image', '', 'reader-images', '11111111-1111-4111-8111-111111111111', NULL, NULL, false),
    ('owner cannot use this policy for another bucket', '11111111-1111-4111-8111-111111111111', 'other-bucket', '11111111-1111-4111-8111-111111111111', NULL, NULL, false),
    ('reader cannot read an ownerless unpublished image', '11111111-1111-4111-8111-111111111111', 'reader-images', NULL, NULL, NULL, false),
    ('visitor can read owner-shared avatar', '', 'reader-images', '11111111-1111-4111-8111-111111111111', 'profile', '11111111-1111-4111-8111-111111111111', true),
    ('visitor can read owner-shared post image', '', 'reader-images', '11111111-1111-4111-8111-111111111111', 'post', '11111111-1111-4111-8111-111111111111', true),
    ('visitor can read owner-shared listing image', '', 'reader-images', '11111111-1111-4111-8111-111111111111', 'listing', '11111111-1111-4111-8111-111111111111', true),
    ('another reader cannot expose an image through their avatar', '', 'reader-images', '11111111-1111-4111-8111-111111111111', 'profile', '22222222-2222-4222-8222-222222222222', false),
    ('another reader cannot expose an image through their post', '', 'reader-images', '11111111-1111-4111-8111-111111111111', 'post', '22222222-2222-4222-8222-222222222222', false),
    ('another reader cannot expose an image through their listing', '', 'reader-images', '11111111-1111-4111-8111-111111111111', 'listing', '22222222-2222-4222-8222-222222222222', false)
), evaluated AS MATERIALIZED (
  SELECT label, expected,
    (xpath('/table/row/allowed/text()', query_to_xml(
      format(
        -- Fixture relations shadow the deparsed unqualified table references.
        -- Only the test's rows are synthetic; the predicate is the installed rule.
        'WITH identity AS MATERIALIZED (SELECT set_config(''request.jwt.claim.sub'', %L, true), set_config(''request.jwt.claims'', %L, true)), shared AS (SELECT %L::uuid AS user_id, %L::text AS kind, %L::text AS image_path), profiles AS (SELECT user_id AS id, image_path AS avatar_url FROM shared WHERE kind = ''profile''), posts AS (SELECT user_id, image_path AS image_url FROM shared WHERE kind = ''post''), listings AS (SELECT user_id, image_path AS image_url FROM shared WHERE kind = ''listing'') SELECT coalesce((%s), false) AS allowed FROM (VALUES (%L::text, %L::text, %L::text)) AS objects(bucket_id, name, owner_id) CROSS JOIN identity',
        viewer_id,
        json_build_object('sub', nullif(viewer_id, ''), 'role', CASE WHEN viewer_id = '' THEN 'anon' ELSE 'authenticated' END)::text,
        share_owner,
        share_kind,
        '__mythora_security_regression__/unpublished-4274ad20e5bbb7d8.webp',
        qual,
        bucket,
        '__mythora_security_regression__/unpublished-4274ad20e5bbb7d8.webp',
        object_owner
      ), false, false, ''
    )))[1]::text::boolean AS allowed
  FROM cases CROSS JOIN policy
)
SELECT label, allowed, expected, allowed = expected AS passed
FROM evaluated;