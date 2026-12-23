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
      1: [
        { name: "Mathematics-I", folder: "mathematics-1",
          youtube: [
            { title: "Unit 1: Infinite Series (Gajendra Purohit)", url: "https://www.youtube.com/playlist?list=PLU6SqdYcYsfJx0FZBQHO3oc3h9-pPh4k1" },
            { title: "Unit 2: Taylor and Maclaurin Series, Curvature (first choice)", url: "https://www.youtube.com/playlist?list=PL5pYaVl20yghKUK3iMA7hYDiTNSb4_aav" },
            { title: "Unit 2: Taylor and Maclaurin Series, Curvature (second choice)", url: "https://www.youtube.com/playlist?list=PLjjrY8n-S3wLz38VY-xZBJ1LUBpEbn0Wc" },
            { title: "Unit 3: Partial Differentiation (Bhagwan Singh Vishwakarma)", url: "https://www.youtube.com/playlist?list=PL9udLi5o19oYaMEkfeWYa6kjjP0gc0jSr" },
            { title: "Unit 3: Partial Differentiation (Gajendra Purohit)", url: "https://www.youtube.com/playlist?list=PL5pYaVl20ygi5F8HQsn58OH54tsuMYs67" },
            { title: "Unit 4: Integral Calculus (Bhagwan Singh Vishwakarma)", url: "https://www.youtube.com/playlist?list=PLdM-WZokR4tZQVUheTF7RANlK3c5gmkmW" },
          ],
          suggestions: [
            { text: "Prefer Gajendra Purohit's playlists where you can. They cover a good number of problems." },
            { text: "In Unit 2, skip the volume videos. Only arc length and surface area are in the mid sem syllabus." },
          ] },
        { name: "Physics", folder: "physics",
          youtube: [
            { title: "Unit 1: Special Relativity (Technical Physics)", url: "https://www.youtube.com/playlist?list=PL5zwY2E7i60WL0K8rDYjWwCKRqkAO_cXF" },
            { title: "Unit 1: Special Relativity (H C Verma)", url: "https://www.youtube.com/playlist?list=PLvyl1YgaAepJQ4rqZpRzJS4gD7muINmNM" },
            { title: "Unit 2: Interference (Technical Physics)", url: "https://www.youtube.com/playlist?list=PL5zwY2E7i60X095MhnHZ31LAjo2rqUhNr" },
            { title: "Unit 2: Interference (Pankaj Physics Gulati)", url: "https://www.youtube.com/playlist?list=PLAPKGqvQGg6pxrIrehPuRJSIghrMGd6JJ" },
            { title: "Unit 2: Diffraction (Technical Physics)", url: "https://www.youtube.com/playlist?list=PL5zwY2E7i60VG_bypt3WNydwkrGlHxFSd" },
            { title: "Unit 2: Diffraction (Pankaj Physics Gulati)", url: "https://www.youtube.com/playlist?list=PLAPKGqvQGg6rw0wCvdDlY5hHWVTb4mqOU" },
            { title: "Unit 2: Polarization (Pankaj Physics Gulati)", url: "https://www.youtube.com/playlist?list=PLAPKGqvQGg6rKWLDXQ3i3O0P5DVA5uxs8" },
          ],
          suggestions: [
            { text: "PYQs matter a lot here because questions repeat. Both sets of playlists are good, so pick the teacher you follow better." },
            { text: "Unit 2 is long: it covers interference, diffraction and polarization. For the last two, the notes on Free Sources are very good." },
          ] },
        { name: "Basic Electronics and Communication Engineering", folder: "basic-electronics-and-communication-engineering",
          youtube: [
            { title: "Units 1 and 2: Analog Electronics (Neso Academy)", url: "https://www.youtube.com/playlist?list=PLBlnK6fEyqRiw-GZRqfnlVIBz9dxrqHJS" },
            { title: "Units 1 and 2: Fundamentals of Electronics (Dr. Vaibhav Jain)", url: "https://www.youtube.com/playlist?list=PL0c0N7xv8s06iL0pUc8VXGH_v-vbGOSv4" },
          ],
          suggestions: [
            { text: "Try to complete the Neso Academy playlist: lectures 1 to 63 for Unit 1, and 64 to 158 for Unit 2." },
            { text: "Short on time? Use Dr. Vaibhav Jain's playlist. The U1 videos cover Unit 1, and the U2 and U3 videos cover Unit 2." },
          ] },
        { name: "Basic Electrical Engineering", folder: "basic-electrical-engineering",
          youtube: [
            { title: "Unit 1: Network Theory (Neso Academy)", url: "https://www.youtube.com/playlist?list=PLBlnK6fEyqRgLR-hMp7wem-bdVN1iEhsh" },
            { title: "Unit 2: Sinusoidal Steady-State Analysis (Neso Academy)", url: "https://www.youtube.com/playlist?list=PLBlnK6fEyqRi_23q92nQcAnVSM4IzkS9u" },
          ],
          suggestions: [
            { text: "You can learn the concepts from anyone, but do solve the Neso Academy questions. They are very important." },
            { text: "The full Neso playlist is very long for Unit 1. Learn the theory from a shorter source, then practise all the Unit 1 questions from Neso." },
          ] },
      ],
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
