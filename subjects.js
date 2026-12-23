// Edit this file to add subjects. Then run:  node build.js
// The branch has semesters 1 to 8. Add a subject inside the [ ] of its semester, like this:
//   { name: "Machine Learning", folder: "machine-learning", youtube: [], suggestions: [] },
//
//   name        = what students see (change it whenever you like)
//   folder      = where its files live: materials/<branch code>/sem-N/<folder>/
//   youtube     = playlists, like { title: "Full course", url: "https://www.youtube.com/playlist?list=..." }
//   suggestions = tips from seniors, like { text: "Start with the PYQs.", by: "Name, batch of 2025" }
//                 ("by" is optional; separate several entries with commas)
const SITE = {
  title: "Dumpster",
  tagline: "Syllabus, notes, PYQs, assignments and books for DTU Software Engineering. No login, no ads.",
  // Storage for the "Drop material" page. Leave empty to keep uploads closed.
  // The key must be the PUBLISHABLE one. Never put a secret or service_role key here.
  upload: { url: "", key: "" },
  branches: [
    { code: "SE", name: "Software Engineering", semesters: {
      1: [],
      2: [],
      3: [],
      4: [
        { name: "Object Oriented Software Engineering", folder: "object-oriented-software-engineering",
          youtube: [],
          suggestions: [] },
        { name: "Machine Learning", folder: "machine-learning",
          youtube: [],
          suggestions: [] },
        { name: "Computer System and Architecture", folder: "computer-system-and-architecture",
          youtube: [],
          suggestions: [] },
        { name: "Database Management Systems", folder: "database-management-systems",
          youtube: [],
          suggestions: [] },
        { name: "Algorithm Design and Analysis", folder: "algorithm-design-and-analysis",
          youtube: [],
          suggestions: [] },
      ],
      5: [],
      6: [],
      7: [],
      8: [],
    }},
  ],
};
