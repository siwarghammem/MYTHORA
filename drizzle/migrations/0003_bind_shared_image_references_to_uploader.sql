ALTER POLICY reader_images_read ON storage.objects TO anon, authenticated USING (
  bucket_id = 'reader-images'
  AND (
    owner_id = (select auth.uid())::text
    OR EXISTS (SELECT 1 FROM public.profiles p WHERE p.id::text = objects.owner_id AND p.avatar_url = objects.name)
    OR EXISTS (SELECT 1 FROM public.posts p WHERE p.user_id::text = objects.owner_id AND p.image_url = objects.name)
    OR EXISTS (SELECT 1 FROM public.listings l WHERE l.user_id::text = objects.owner_id AND l.image_url = objects.name)
  )
);