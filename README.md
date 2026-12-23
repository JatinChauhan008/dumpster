# Dumpster

A static website for sharing study material for DTU's Software Engineering branch. No login, ads, tracking or server.

## Add material

1. Put files in the matching folder, for example `materials/se/sem-4/machine-learning/notes/`.
   Each subject has `syllabus`, `notes`, `pyqs`, `assignments` and `books`. Past papers go in `pyqs/endsems` or `pyqs/midsems`, and you can add year folders inside those, like `pyqs/endsems/2025`. Any other folder you add becomes its own section.
2. Run `node build.js`.
   For PowerPoint files, first run `powershell -ExecutionPolicy Bypass -File previews.ps1`. It uses PowerPoint to make PDF copies in `previews/`, so they can be read on the site.
3. Open `index.html` to check, then publish (see below).

The file name is what students see, so use clear ones like `Unit 1 - Introduction.pdf`.

## Reader

PDFs open inside the site with PDF.js, which is stored in `vendor/`. The code is in `reader.js`.
Browsers block it when `index.html` is opened straight from a folder, so files open in a new tab there. To try the reader on your computer, run `python -m http.server 8000 --bind 127.0.0.1` and open http://127.0.0.1:8000/.

## Playlists and suggestions from seniors

Add them to the subject's `youtube` and `suggestions` lists in `subjects.js`. They show on the subject's "Suggested playlists" tab, each with YouTube's preview picture and its `note` as advice. The top of that file shows the format. Then run `node build.js`, so visitors get the new version.

## Drop material page

Uploads go to a private Supabase storage bucket called `drops`. Visitors can add files but can't see or delete them.
To open it, run `supabase.sql` in a Supabase project, then fill in `upload` in `subjects.js` with the project URL and publishable key.
Review dropped files in the Supabase dashboard, copy good ones into `materials/`, and run `node build.js`.

## Add subjects

In `subjects.js`, find the semester and add a line like the example at the top of the file.
Then run `node build.js`, which creates the subject's folders in `materials/`.

To cover another branch, add it to `branches` in `subjects.js`. With more than one, the home page lists the branches again. Commit `9afb81d` has the 2025 scheme subjects for CSE, CSDA, MCE, EE, CE, CHE, BT and EP.

## Rename subjects

Edit `name` in `subjects.js`. If you also change `folder`, rename the folder in `materials/` to match, then run `node build.js`.

## Publish

The site is served by GitHub Pages from the `main` branch. After `node build.js`:

    git add -A
    git commit -m "Add material"
    git push

The live site updates a minute or two later. Files must be under 100 MB each.

## Visitor counts

See them at https://dumpster.goatcounter.com. Each page, download and playlist click is counted separately. Your local copy isn't counted. To leave out your own visits, open the live site once with `#toggle-goatcounter` at the end of the address, in each browser you use.
