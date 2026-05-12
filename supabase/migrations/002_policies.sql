-- RLS: only project members can see project data; only owners/editors can write.

alter table public.profiles enable row level security;
alter table public.projects enable row level security;
alter table public.project_members enable row level security;
alter table public.project_invites enable row level security;
alter table public.products enable row level security;
alter table public.artwork_files enable row level security;
alter table public.mockups enable row level security;
alter table public.mockup_pins enable row level security;

-- Helper: does the current user have a given role on a project?
create or replace function public.has_project_role(p_project uuid, p_roles text[])
returns boolean
language sql stable security definer set search_path = public as $$
  select exists (
    select 1 from public.project_members
    where project_id = p_project
      and user_id = auth.uid()
      and role = any(p_roles)
  );
$$;

create or replace function public.is_project_member(p_project uuid)
returns boolean
language sql stable security definer set search_path = public as $$
  select exists (
    select 1 from public.project_members
    where project_id = p_project and user_id = auth.uid()
  );
$$;

-- profiles: users can read their own row; designers can read any (needed for member lists)
create policy profiles_self_read on public.profiles
  for select using (
    auth.uid() = id
    or exists (
      select 1 from public.profiles p
      where p.id = auth.uid() and p.role in ('designer', 'admin')
    )
  );

create policy profiles_self_update on public.profiles
  for update using (auth.uid() = id) with check (auth.uid() = id);

-- projects: members can read; only designers/admins can insert; owners/editors update; owners delete
create policy projects_read on public.projects
  for select using (public.is_project_member(id));

create policy projects_insert on public.projects
  for insert with check (
    created_by = auth.uid()
    and exists (
      select 1 from public.profiles p
      where p.id = auth.uid() and p.role in ('designer', 'admin')
    )
  );

create policy projects_update on public.projects
  for update using (public.has_project_role(id, array['owner', 'editor']))
  with check (public.has_project_role(id, array['owner', 'editor']));

create policy projects_delete on public.projects
  for delete using (public.has_project_role(id, array['owner']));

-- project_members: visible to other members; owners manage
create policy members_read on public.project_members
  for select using (public.is_project_member(project_id));

create policy members_insert on public.project_members
  for insert with check (
    public.has_project_role(project_id, array['owner'])
    or (
      -- self-add via invite acceptance (handled in server action under service role anyway)
      user_id = auth.uid()
    )
  );

create policy members_delete on public.project_members
  for delete using (public.has_project_role(project_id, array['owner']));

-- project_invites: visible to owners; writable by owners
create policy invites_read on public.project_invites
  for select using (public.has_project_role(project_id, array['owner', 'editor']));

create policy invites_write on public.project_invites
  for all using (public.has_project_role(project_id, array['owner']))
  with check (public.has_project_role(project_id, array['owner']));

-- products
create policy products_read on public.products
  for select using (public.is_project_member(project_id));
create policy products_write on public.products
  for all using (public.has_project_role(project_id, array['owner', 'editor']))
  with check (public.has_project_role(project_id, array['owner', 'editor']));

-- artwork_files (joined to products->project)
create policy artwork_read on public.artwork_files
  for select using (
    exists (
      select 1 from public.products pr
      where pr.id = product_id and public.is_project_member(pr.project_id)
    )
  );
create policy artwork_write on public.artwork_files
  for all using (
    exists (
      select 1 from public.products pr
      where pr.id = product_id and public.has_project_role(pr.project_id, array['owner', 'editor'])
    )
  ) with check (
    exists (
      select 1 from public.products pr
      where pr.id = product_id and public.has_project_role(pr.project_id, array['owner', 'editor'])
    )
  );

-- mockups
create policy mockups_read on public.mockups
  for select using (
    exists (
      select 1 from public.products pr
      where pr.id = product_id and public.is_project_member(pr.project_id)
    )
  );
create policy mockups_write on public.mockups
  for all using (
    exists (
      select 1 from public.products pr
      where pr.id = product_id and public.has_project_role(pr.project_id, array['owner', 'editor'])
    )
  ) with check (
    exists (
      select 1 from public.products pr
      where pr.id = product_id and public.has_project_role(pr.project_id, array['owner', 'editor'])
    )
  );

-- pins
create policy pins_read on public.mockup_pins
  for select using (
    exists (
      select 1 from public.mockups m
      join public.products pr on pr.id = m.product_id
      where m.id = mockup_id and public.is_project_member(pr.project_id)
    )
  );
create policy pins_write on public.mockup_pins
  for all using (
    exists (
      select 1 from public.mockups m
      join public.products pr on pr.id = m.product_id
      where m.id = mockup_id and public.has_project_role(pr.project_id, array['owner', 'editor'])
    )
  ) with check (
    exists (
      select 1 from public.mockups m
      join public.products pr on pr.id = m.product_id
      where m.id = mockup_id and public.has_project_role(pr.project_id, array['owner', 'editor'])
    )
  );
