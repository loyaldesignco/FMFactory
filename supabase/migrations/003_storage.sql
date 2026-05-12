-- Storage buckets and policies.
-- 'artwork' is private (originals like AI/PSD/PDF).
-- 'mockups' is private but served via signed URLs.
-- 'previews' is public (small JPG thumbnails for in-app rendering).

insert into storage.buckets (id, name, public)
values ('artwork', 'artwork', false)
on conflict (id) do nothing;

insert into storage.buckets (id, name, public)
values ('mockups', 'mockups', false)
on conflict (id) do nothing;

insert into storage.buckets (id, name, public)
values ('previews', 'previews', true)
on conflict (id) do nothing;

-- Path convention: <project_id>/<product_id>/<filename>
-- Read access: any project member can read artwork/mockups for their project.
-- Write access: owners/editors only.

create policy "artwork read for project members"
  on storage.objects for select
  using (
    bucket_id = 'artwork'
    and public.is_project_member((storage.foldername(name))[1]::uuid)
  );

create policy "artwork write for editors"
  on storage.objects for insert
  with check (
    bucket_id = 'artwork'
    and public.has_project_role((storage.foldername(name))[1]::uuid, array['owner', 'editor'])
  );

create policy "artwork delete for editors"
  on storage.objects for delete
  using (
    bucket_id = 'artwork'
    and public.has_project_role((storage.foldername(name))[1]::uuid, array['owner', 'editor'])
  );

create policy "mockups read for project members"
  on storage.objects for select
  using (
    bucket_id = 'mockups'
    and public.is_project_member((storage.foldername(name))[1]::uuid)
  );

create policy "mockups write for editors"
  on storage.objects for insert
  with check (
    bucket_id = 'mockups'
    and public.has_project_role((storage.foldername(name))[1]::uuid, array['owner', 'editor'])
  );

create policy "mockups delete for editors"
  on storage.objects for delete
  using (
    bucket_id = 'mockups'
    and public.has_project_role((storage.foldername(name))[1]::uuid, array['owner', 'editor'])
  );

create policy "previews public read"
  on storage.objects for select
  using (bucket_id = 'previews');

create policy "previews write for editors"
  on storage.objects for insert
  with check (
    bucket_id = 'previews'
    and public.has_project_role((storage.foldername(name))[1]::uuid, array['owner', 'editor'])
  );
