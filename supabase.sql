-- Private inbox for the "Drop material" page. Run once in a new Supabase project.
-- Visitors can only add files. They can't list, read, replace or delete them.
-- Each file's description and original name are stored with it, in user_metadata.
insert into storage.buckets (id, name, public, file_size_limit)
values ('drops', 'drops', false, 52428800);

-- Stops a flood of uploads from using up the free plan: at most 200 files an hour and about 900 MB waiting for review.
create schema if not exists private;
create function private.drops_have_room() returns boolean
language sql stable security definer set search_path = ''
as $$
  select coalesce(sum((metadata->>'size')::bigint), 0) < 900 * 1024 * 1024
     and count(*) filter (where created_at > now() - interval '1 hour') < 200
  from storage.objects where bucket_id = 'drops'
$$;
revoke all on function private.drops_have_room() from public;
grant usage on schema private to anon;
grant execute on function private.drops_have_room() to anon;

-- Keep the folders and file types in step with lib/upload.js.
create policy "Anyone can drop study material"
on storage.objects for insert to anon
with check (
  bucket_id = 'drops'
  and name ~ '^[a-z]+/sem-[1-8]/[a-z0-9-]+/(syllabus|notes|pyqs/endsems|pyqs/midsems|assignments|Lab files|books)/[^/]{1,150}$'
  and lower(storage.extension(name)) in ('pdf','doc','docx','ppt','pptx','xls','xlsx','txt','jpg','jpeg','png','zip')
  and (select private.drops_have_room())
);
