// Edit this file to add subjects. Then run:  node build.js
// Each branch has semesters 1 to 4. Add a subject inside the [ ] of its semester, like this:
//   { name: "Machine Learning", folder: "machine-learning", youtube: [], suggestions: [] },
//
//   name        = what students see (change it whenever you like)
//   folder      = where its files live: materials/<branch code>/sem-N/<folder>/
//   youtube     = playlists, like { title: "Full course", url: "https://www.youtube.com/playlist?list=..." }
//   suggestions = tips from seniors, like { text: "Start with the PYQs.", by: "Name, batch of 2025" }
//                 ("by" is optional; separate several entries with commas)
const SITE = {
  title: "Branch Resources",
  tagline: "Syllabus, notes, PYQs, assignments and books for every branch. No login, no ads.",
  // Storage for the "Drop material" page. Leave empty to keep uploads closed.
  // The key must be the PUBLISHABLE one. Never put a secret or service_role key here.
  upload: { url: "", key: "" },
  branches: [
    { code: "CSE", name: "Computer Science and Engineering", semesters: {
      1: [],
      2: [],
      3: [],
      4: [],
    }},
    { code: "IT", name: "Information Technology", semesters: {
      1: [],
      2: [],
      3: [],
      4: [],
    }},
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
    }},
    { code: "MCE", name: "Mathematics and Computing", semesters: {
      1: [],
      2: [],
      3: [],
      4: [],
    }},
    { code: "ECE", name: "Electronics and Communication Engineering", semesters: {
      1: [],
      2: [],
      3: [],
      4: [],
    }},
    { code: "EE", name: "Electrical Engineering", semesters: {
      1: [],
      2: [],
      3: [],
      4: [],
    }},
    { code: "ME", name: "Mechanical Engineering", semesters: {
      1: [],
      2: [],
      3: [],
      4: [],
    }},
    { code: "MAE", name: "Mechanical and Automation Engineering", semesters: {
      1: [],
      2: [],
      3: [],
      4: [],
    }},
    { code: "MAM", name: "Mechanical Engineering (Automotive)", semesters: {
      1: [],
      2: [],
      3: [],
      4: [],
    }},
    { code: "CE", name: "Civil Engineering", semesters: {
      1: [],
      2: [],
      3: [],
      4: [],
    }},
    { code: "ENE", name: "Environmental Engineering", semesters: {
      1: [],
      2: [],
      3: [],
      4: [],
    }},
    { code: "CHE", name: "Chemical Engineering", semesters: {
      1: [],
      2: [],
      3: [],
      4: [],
    }},
    { code: "BT", name: "Biotechnology", semesters: {
      1: [],
      2: [],
      3: [],
      4: [],
    }},
    { code: "PIE", name: "Production and Industrial Engineering", semesters: {
      1: [],
      2: [],
      3: [],
      4: [],
    }},
    { code: "EP", name: "Engineering Physics", semesters: {
      1: [],
      2: [],
      3: [],
      4: [],
    }},
    { code: "EVDT", name: "Electronics Engineering (VLSI Design and Technology)", semesters: {
      1: [],
      2: [],
      3: [],
      4: [],
    }},
    { code: "CSDA", name: "Computer Science and Engineering (Data Science and Analytics)", semesters: {
      1: [],
      2: [],
      3: [],
      4: [],
    }},
  ],
};
