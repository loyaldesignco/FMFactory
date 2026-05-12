-- Reference images attached to pins, and the factory sample-approval workflow.

-- Reference images: designers attach example photos showing intended finish
-- (embroidery, puff print, woven label, etc.) to a specific pin.
create table public.pin_references (
  id uuid primary key default gen_random_uuid(),
  pin_id uuid not null references public.mockup_pins(id) on delete cascade,
  storage_path text not null,
  caption text,
  technique text, -- 'embroidery', 'woven_label', 'puff_print', 'screen_print', ...
  uploaded_by uuid references public.profiles(id) on delete set null,
  created_at timestamptz not null default now()
);

create index pin_references_pin_idx on public.pin_references(pin_id);

-- Samples: factory submits product photos for designer approval.
create table public.samples (
  id uuid primary key default gen_random_uuid(),
  product_id uuid not null references public.products(id) on delete cascade,
  submitted_by uuid not null references public.profiles(id) on delete restrict,
  status text not null default 'pending'
    check (status in ('pending', 'revision_requested', 'rejected', 'approved')),
  factory_notes text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index samples_product_idx on public.samples(product_id);
create index samples_status_idx on public.samples(status);

create table public.sample_images (
  id uuid primary key default gen_random_uuid(),
  sample_id uuid not null references public.samples(id) on delete cascade,
  storage_path text not null,
  caption text,
  created_at timestamptz not null default now()
);

create index sample_images_sample_idx on public.sample_images(sample_id);

create table public.sample_reviews (
  id uuid primary key default gen_random_uuid(),
  sample_id uuid not null references public.samples(id) on delete cascade,
  reviewer_id uuid not null references public.profiles(id) on delete restrict,
  decision text not null
    check (decision in ('approved', 'revision_requested', 'rejected', 'comment')),
  comment text,
  created_at timestamptz not null default now()
);

create index sample_reviews_sample_idx on public.sample_reviews(sample_id);

create trigger samples_set_updated before update on public.samples
  for each row execute function public.set_updated_at();

-- ===== RLS =====
alter table public.pin_references enable row level security;
alter table public.samples enable row level security;
alter table public.sample_images enable row level security;
alter table public.sample_reviews enable row level security;

-- Helper: resolve project_id from a pin.
create or replace function public.project_for_pin(p_pin uuid)
returns uuid
language sql stable security definer set search_path = public as $$
  select pr.project_id
  from public.mockup_pins mp
  join public.mockups m on m.id = mp.mockup_id
  join public.products pr on pr.id = m.product_id
  where mp.id = p_pin
$$;

create or replace function public.project_for_sample(p_sample uuid)
returns uuid
language sql stable security definer set search_path = public as $$
  select pr.project_id
  from public.samples s
  join public.products pr on pr.id = s.product_id
  where s.id = p_sample
$$;

-- pin_references: members read; editors/owners write.
create policy pin_refs_read on public.pin_references
  for select using (public.is_project_member(public.project_for_pin(pin_id)));

create policy pin_refs_write on public.pin_references
  for all using (
    public.has_project_role(public.project_for_pin(pin_id), array['owner', 'editor'])
  ) with check (
    public.has_project_role(public.project_for_pin(pin_id), array['owner', 'editor'])
  );

-- samples: any project member can read.
create policy samples_read on public.samples
  for select using (
    exists (
      select 1 from public.products pr
      where pr.id = product_id and public.is_project_member(pr.project_id)
    )
  );

-- Any project member (including factory viewers) can submit a sample,
-- but only as themselves.
create policy samples_insert on public.samples
  for insert with check (
    submitted_by = auth.uid()
    and exists (
      select 1 from public.products pr
      where pr.id = product_id and public.is_project_member(pr.project_id)
    )
  );

-- The submitter may update their own sample's factory_notes; editors/owners
-- may update the status. (We don't split per-column at the policy layer;
-- server actions enforce which fields each role can change.)
create policy samples_update on public.samples
  for update using (
    submitted_by = auth.uid()
    or exists (
      select 1 from public.products pr
      where pr.id = product_id
        and public.has_project_role(pr.project_id, array['owner', 'editor'])
    )
  ) with check (
    submitted_by = auth.uid()
    or exists (
      select 1 from public.products pr
      where pr.id = product_id
        and public.has_project_role(pr.project_id, array['owner', 'editor'])
    )
  );

create policy samples_delete on public.samples
  for delete using (
    submitted_by = auth.uid()
    or exists (
      select 1 from public.products pr
      where pr.id = product_id
        and public.has_project_role(pr.project_id, array['owner'])
    )
  );

-- sample_images
create policy sample_images_read on public.sample_images
  for select using (public.is_project_member(public.project_for_sample(sample_id)));

create policy sample_images_insert on public.sample_images
  for insert with check (
    exists (
      select 1 from public.samples s
      where s.id = sample_id
        and (
          s.submitted_by = auth.uid()
          or public.has_project_role(public.project_for_sample(sample_id), array['owner', 'editor'])
        )
    )
  );

create policy sample_images_delete on public.sample_images
  for delete using (
    exists (
      select 1 from public.samples s
      where s.id = sample_id
        and (
          s.submitted_by = auth.uid()
          or public.has_project_role(public.project_for_sample(sample_id), array['owner', 'editor'])
        )
    )
  );

-- sample_reviews: members read; only editors/owners post reviews.
create policy sample_reviews_read on public.sample_reviews
  for select using (public.is_project_member(public.project_for_sample(sample_id)));

create policy sample_reviews_insert on public.sample_reviews
  for insert with check (
    reviewer_id = auth.uid()
    and public.has_project_role(public.project_for_sample(sample_id), array['owner', 'editor'])
  );

-- ===== Storage =====
insert into storage.buckets (id, name, public)
values ('references', 'references', false)
on conflict (id) do nothing;

insert into storage.buckets (id, name, public)
values ('samples', 'samples', false)
on conflict (id) do nothing;

-- Path convention: <project_id>/<product_id>/<file>
create policy "references read for members"
  on storage.objects for select
  using (
    bucket_id = 'references'
    and public.is_project_member((storage.foldername(name))[1]::uuid)
  );

create policy "references write for editors"
  on storage.objects for insert
  with check (
    bucket_id = 'references'
    and public.has_project_role((storage.foldername(name))[1]::uuid, array['owner', 'editor'])
  );

create policy "references delete for editors"
  on storage.objects for delete
  using (
    bucket_id = 'references'
    and public.has_project_role((storage.foldername(name))[1]::uuid, array['owner', 'editor'])
  );

-- Samples: any project member may upload (factories included). Delete: own or editor.
create policy "samples read for members"
  on storage.objects for select
  using (
    bucket_id = 'samples'
    and public.is_project_member((storage.foldername(name))[1]::uuid)
  );

create policy "samples write for members"
  on storage.objects for insert
  with check (
    bucket_id = 'samples'
    and public.is_project_member((storage.foldername(name))[1]::uuid)
  );

create policy "samples delete for owner or editor"
  on storage.objects for delete
  using (
    bucket_id = 'samples'
    and (
      owner = auth.uid()
      or public.has_project_role((storage.foldername(name))[1]::uuid, array['owner', 'editor'])
    )
  );
