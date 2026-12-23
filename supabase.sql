-- Private inbox for the "Drop material" page.
-- Visitors can only add files. They can't list, read, replace or delete them.
insert into storage.buckets (id, name, public, file_size_limit)
values ('drops', 'drops', false, 52428800);

create policy "Anyone can drop study material"
on storage.objects for insert to anon
with check (
  bucket_id = 'drops'
  and name ~ '^[a-z]+/sem-[0-9]+/[^/]+/(syllabus|notes|pyqs/endsems|pyqs/midsems|assignments|books)/[^/]+$'
  and lower(storage.extension(name)) in ('pdf','doc','docx','ppt','pptx','xls','xlsx','txt','jpg','jpeg','png','zip')
);
