# Branch Resources

A static website for sharing study material. No login, ads, tracking or server.

## Add material

1. Put files in the matching folder, for example `materials/se/sem-4/machine-learning/notes/`.
   Each subject has `syllabus`, `notes`, `pyqs`, `assignments` and `books`. Past papers go in `pyqs/endsems` or `pyqs/midsems`, and you can add year folders inside those, like `pyqs/endsems/2025`. Any other folder you add becomes its own section.
2. Run `node build.js`.
3. Open `index.html` to check, then publish (see below).

The file name is what students see, so use clear ones like `Unit 1 - Introduction.pdf`.

## Playlists and suggestions from seniors

Add them to the subject's `youtube` and `suggestions` lists in `subjects.js`. The top of that file shows the format.

## Drop material page

Uploads go to a private Supabase storage bucket called `drops`. Visitors can add files but can't see or delete them.
To open it, run `supabase.sql` in a Supabase project, then fill in `upload` in `subjects.js` with the project URL and publishable key.
Review dropped files in the Supabase dashboard, copy good ones into `materials/`, and run `node build.js`.

## Add subjects

In `subjects.js`, find the branch and semester and add a line like the example at the top of the file.
Then run `node build.js`, which creates the subject's folders in `materials/`.

## Rename subjects

Edit `name` in `subjects.js`. If you also change `folder`, rename the folder in `materials/` to match, then run `node build.js`.

## Publish

The site is served by GitHub Pages from the `main` branch. After `node build.js`:

    git add -A
    git commit -m "Add material"
    git push

The live site updates a minute or two later. Files must be under 100 MB each.
