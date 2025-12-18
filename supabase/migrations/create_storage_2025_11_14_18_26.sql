-- Create storage bucket for art files
INSERT INTO storage.buckets (id, name, public) 
VALUES ('art-files', 'art-files', true);

-- Create storage policies
CREATE POLICY "Users can upload art files" ON storage.objects
  FOR INSERT WITH CHECK (
    bucket_id = 'art-files' AND 
    auth.uid()::text = (storage.foldername(name))[1]
  );

CREATE POLICY "Users can view art files" ON storage.objects
  FOR SELECT USING (
    bucket_id = 'art-files' AND 
    auth.uid()::text = (storage.foldername(name))[1]
  );

CREATE POLICY "Users can delete own art files" ON storage.objects
  FOR DELETE USING (
    bucket_id = 'art-files' AND 
    auth.uid()::text = (storage.foldername(name))[1]
  );