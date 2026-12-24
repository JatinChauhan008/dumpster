<div align="center">
<img src="public/logo.png" alt="" width="120">
<h1>Dumpster</h1>

<p>Study material for Software Engineering at DTU</p>

<a href="https://jatinchauhan008.github.io/dumpster/"><img alt="Open the site" src="https://img.shields.io/badge/Site-Open-4a92ff"></a>
<a href="https://jatinchauhan008.github.io/dumpster/drop/"><img alt="Drop material" src="https://img.shields.io/badge/Drop-Material-orange"></a>
<a href="https://dumpster.goatcounter.com"><img alt="Visitor counts" src="https://img.shields.io/badge/Visits-GoatCounter-198754"></a>
<a href="https://nextjs.org"><img alt="Built with Next.js 16" src="https://img.shields.io/badge/Next.js-16-black?logo=nextdotjs"></a>

</div>
<div align="center">
<picture>
<source media="(prefers-color-scheme: dark)" srcset="docs/screenshots/home-dark.png">
<img src="docs/screenshots/home-light.png" alt="The home page, with a card for each semester">
</picture>
</div>

## Features

- **Everything by subject**: syllabus, notes, PYQs, assignments, books and lab files, grouped by semester
- **PYQs by year**: a table with endsem and midsem papers side by side
- **Built-in Reader**: PDFs and PowerPoints open on the site, with zoom, full screen and the subject's other files alongside. It reopens each file at the page you left
- **Search**: find any subject or file from any page
- **Suggested Playlists**: YouTube playlists picked for each unit, with advice on which videos to watch and tips from seniors
- **Drop Material**: anyone can send in files without an account. They are checked before they appear on the site
- **Stats**: visits, the most visited subjects and how many people are studying now
- **Light and Dark**: follows your device, or switch it yourself
- **No login, no ads**

Semester 4 is open now. The other semesters are locked while material is gathered.

## Screenshots

<div align="center">
<img src="docs/screenshots/reader.png" alt="Reading notes on the site" width="49%">
<img src="docs/screenshots/papers.png" alt="Past papers by year" width="49%">
<img src="docs/screenshots/playlists.png" alt="Suggested playlists for a subject" width="49%">
<img src="docs/screenshots/drop.png" alt="The Drop material page" width="49%">
</div>

## Run it locally

### Dependencies

- Node.js 22 or newer
- Windows with PowerPoint, only for making readable copies of PowerPoint files

### Install

```
git clone https://github.com/JatinChauhan008/dumpster.git
cd dumpster
npm install
```

### Run

```
npm run dev
```

Then open http://localhost:3000/dumpster/.

| Command | What it does |
| --- | --- |
| `npm run dev` | Runs the site on your computer |
| `npm run scan` | Updates `data/files.json`, the list of files the site shows, and looks up playlist pictures |
| `npm run previews` | Makes PDF copies of PowerPoint files in `public/previews/`, so they can be read on the site |
| `npm run build` | Builds the site as plain files in `out/` |

## Add material

1. Put the files in the subject's folder, for example `public/materials/se/sem-4/machine-learning/notes/`.
2. If any are PowerPoint files, run `npm run previews`.
3. Run `npm run scan`.
4. Check the result with `npm run dev`, then [publish](#publish).

| Material | Folder inside the subject |
| --- | --- |
| Syllabus | `syllabus` |
| Notes | `notes` |
| Endsem papers | `pyqs/endsems/2025`, with a folder for each year |
| Midsem papers | `pyqs/midsems/2025`, with a folder for each year |
| Assignments | `assignments` |
| Books | `books` |
| Anything else | Any other folder, such as `Lab files`, becomes its own section |

Students see the file name, so use clear ones like `Unit 1 - Introduction.pdf`. Each file must be under 100 MB.

### Subjects, playlists and tips

These are all in `subjects.js`, and the top of that file shows the format. Run `npm run scan` after changing it.

- **Add a subject**: add a line to its semester. The scan creates its folders.
- **Rename a subject**: edit `name`. If you also change `folder`, rename the folder in `public/materials/` to match.
- **Add playlists and tips**: use the subject's `youtube` and `suggestions` lists. They show on its "Suggested playlists" tab.
- **Open or lock a semester**: remove its number from `locked`, or add it.
- **Add a branch**: add it to `branches`. With more than one, the home page lists the branches. Commit `9afb81d` has the 2025 scheme subjects for CSE, CSDA, MCE, EE, CE, CHE, BT and EP.

## Publish

GitHub Pages serves the site. Every push to `main` builds and publishes it, which takes a minute or two:

```
git add -A
git commit -m "Add material"
git push
```

In a new copy of the repository, first set Settings → Pages → Source to **GitHub Actions**. The `/dumpster` part of the address is set in `next.config.js`.

## Services

The site itself is only static files. Uploads and counts use two outside services.

### Drop material (Supabase)

Uploads go to a private storage bucket called `drops`. Visitors can add files but can't see or delete them.

To set it up, run `supabase.sql` in the SQL editor of a new Supabase project, then fill in `upload` in `subjects.js` with the project URL and **publishable** key. Never put the secret key there.

To see what came in, run this in the SQL editor:

```sql
select created_at, name as path, user_metadata->>'name' as file, user_metadata->>'description' as description
from storage.objects where bucket_id = 'drops' order by created_at desc;
```

1. Download the files from Storage → drops. Treat them as untrusted and scan them before opening, especially Office and ZIP files.
2. Copy the good ones into `public/materials/` and [add them](#add-material) as usual.
3. Delete them from `drops` to free up space.

### Live count (Supabase)

Run `supabase-live.sql` once in the same project. Each visible tab then sends a random id about once a minute, and drops out of the count after two minutes of silence. The number shows from 5 up, which is `LIVE_FROM` in `lib/live.js`.

### Visitor counts (GoatCounter)

Pages, downloads and playlist clicks are counted at https://dumpster.goatcounter.com. The Stats section needs "Allow adding visitor counts on your website" turned on in GoatCounter's settings.

To leave out your own visits, open the live site once with `#toggle-goatcounter` at the end of the address, in each browser you use. Your local copy is never included in either count.

## Troubleshooting

- **A new file doesn't show**: run `npm run scan`, then commit `data/files.json` along with the file.
- **A PowerPoint file only downloads**: run `npm run previews`, then `npm run scan`.
- **A semester stays locked**: check that its number isn't in `locked` in `subjects.js`, and that it has at least one file, playlist or tip.
- **Uploads are refused**: each file can be up to 50 MB. Uploads also stop at about 900 MB waiting for review or 200 files in an hour. Free Supabase projects can be paused after a week without activity, so restore the project in the dashboard if needed.
- **Visit counts are missing or old**: an ad blocker can hide them, and they can be up to four hours old.

## Privacy

Dumpster has no accounts and no ads.

- **Visits** are counted with [GoatCounter](https://www.goatcounter.com/): the pages opened, files downloaded and playlists clicked. Searches are never sent.
- **The live count** sends [Supabase](https://supabase.com/) a random id for each open tab. The id is forgotten when the tab closes.
- **Dropped files** are sent to Supabase with their name and description. Only the site's owner can see them.
- **Playlist pictures** are loaded from YouTube.
- **Your theme and the page you reached in each file** stay in your browser.

## Contribution

Have notes, papers or anything else useful? Send them through the [Drop material](https://jatinchauhan008.github.io/dumpster/drop/) page. No account needed.

## Credits

- Thanks to everyone who shared their notes and papers, and to the seniors who suggested playlists.
- [PDF.js](https://mozilla.github.io/pdf.js/) by Mozilla draws the pages in the reader. It is under the [Apache License 2.0](public/vendor/pdfjs-6.5.438/LICENSE).
- [Plus Jakarta Sans](https://github.com/tokotype/PlusJakartaSans) by Tokotype is the site's font. It is under the [SIL Open Font License 1.1](app/fonts/LICENSE.txt).

Made by Jatin Chauhan.
