DROP POLICY IF EXISTS "Users can delete own word images" ON storage.objects;
CREATE POLICY "Users can delete own word images"
ON storage.objects
FOR DELETE
TO public
USING (
  bucket_id = 'word-images'
  AND auth.uid() IS NOT NULL
  AND owner_id = (SELECT auth.uid()::text)
);

DROP POLICY IF EXISTS "Authenticated users can upload word images" ON storage.objects;
CREATE POLICY "Authenticated users can upload word images"
ON storage.objects
FOR INSERT
TO public
WITH CHECK (
  bucket_id = 'word-images'
  AND auth.uid() IS NOT NULL
  AND owner_id = (SELECT auth.uid()::text)
);