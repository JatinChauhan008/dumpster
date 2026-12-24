# Dumpster

A static website for sharing study material for DTU's Software Engineering branch. No login, ads, tracking or server.
Built with Next.js and exported as plain files. Needs Node.js 22 or later. Run `npm install` once after cloning.

## Add material

1. Put files in the matching folder, for example `public/materials/se/sem-4/machine-learning/notes/`.
   Each subject has `syllabus`, `notes`, `pyqs`, `assignments` and `books`. Past papers go in `pyqs/endsems` or `pyqs/midsems`, and you can add year folders inside those, like `pyqs/endsems/2025`. Any other folder you add becomes its own section.
2. Run `npm run scan`. It updates `data/files.json`, the list of files the site shows.
   For PowerPoint files, first run `npm run previews`. It uses PowerPoint to make PDF copies in `public/previews/`, so they can be read on the site.
3. Run `npm run dev` and open http://localhost:3000/dumpster/ to check, then publish (see below).

The file name is what students see, so use clear ones like `Unit 1 - Introduction.pdf`.

## Reader

PDFs open inside the site with PDF.js, which is stored in `public/vendor/`. The code is in `components/Reader.js` (controls) and `lib/pdf-viewer.js` (drawing the pages).

## Playlists and suggestions from seniors

Add them to the subject's `youtube` and `suggestions` lists in `subjects.js`. They show on the subject's "Suggested playlists" tab, each with YouTube's preview picture and its `note` as advice. The top of that file shows the format. Then run `npm run scan`, which looks up the pictures.

## Drop material page

Uploads go to a private Supabase storage bucket called `drops`. Visitors can add files but can't see or delete them.
To open it, run `supabase.sql` in a Supabase project, then fill in `upload` in `subjects.js` with the project URL and publishable key. Never use the secret key there.

To see what came in, with descriptions, run this in the Supabase SQL editor:

    select created_at, name as path, user_metadata->>'name' as file, user_metadata->>'description' as description
    from storage.objects where bucket_id = 'drops' order by created_at desc;

Download files from Storage > drops. Treat them as untrusted: scan them before opening, especially Office and ZIP files. Copy good ones into `public/materials/`, run `npm run scan`, then delete them from `drops` to free up space.
Uploads stop at about 900 MB waiting for review, or 200 files in an hour. Free Supabase projects can also be paused after a week without activity, which closes uploads until you restore the project in the dashboard.

## Add subjects

In `subjects.js`, find the semester and add a line like the example at the top of the file.
Then run `npm run scan`, which creates the subject's folders in `public/materials/`.

To cover another branch, add it to `branches` in `subjects.js`. With more than one, the home page lists the branches again. Commit `9afb81d` has the 2025 scheme subjects for CSE, CSDA, MCE, EE, CE, CHE, BT and EP.

## Rename subjects

Edit `name` in `subjects.js`. If you also change `folder`, rename the folder in `public/materials/` to match, then run `npm run scan`.

## Publish

The site is served by GitHub Pages. Every push to `main` builds and publishes it (`.github/workflows/deploy.yml`).
This needs Settings > Pages > Source set to "GitHub Actions" once. After `npm run scan`:

    git add -A
    git commit -m "Add material"
    git push

The live site updates a minute or two later. Files must be under 100 MB each.

The `/dumpster` part of the address is set in `next.config.js`. Change it there if the site moves.
Links from before the move to Next.js, with `#/` in them, still work.

## Visitor counts

See them at https://dumpster.goatcounter.com. Each page, download and playlist click is counted separately. Your local copy isn't counted. To leave out your own visits, open the live site once with `#toggle-goatcounter` at the end of the address, in each browser you use.

The Stats section at the end of the home page shows these numbers once "Allow adding visitor counts on your website" is turned on in GoatCounter's settings. They can be up to four hours old.

## Live count

The footer and the Stats section show how many people have the site open. Run `supabase-live.sql` once in the SQL editor of the Supabase project to turn it on. Until then the count is left out.
Each visible tab sends a random id once a minute, and ids older than two minutes are deleted on the next request. The footer only shows the count from 5 people up (`LIVE_FROM` in `lib/live.js`). Your local copy shows the count but isn't counted.
