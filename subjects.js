// Edit this file to add subjects. Then run:  node build.js
// The branch has semesters 1 to 8. Add a subject inside the [ ] of its semester, like this:
//   { name: "Machine Learning", folder: "machine-learning", youtube: [], suggestions: [] },
//
//   name        = what students see (change it whenever you like)
//   folder      = where its files live: materials/<branch code>/sem-N/<folder>/
//   youtube     = playlists or single videos, like { title: "Full course", url: "https://www.youtube.com/playlist?list=..." }
//   suggestions = tips from seniors, like { text: "Start with the PYQs.", by: "Name, batch of 2025" }
//                 ("by" is optional; separate several entries with commas)
//   Playlists and suggestions can also have  unit: 1  to show under "Unit 1" on the subject's page,
//   and playlists can have  note: "Videos 1-6"  to show below the title.
//
// locked = semesters to keep closed even if they have material. Remove a number to open that semester.
//   Semesters with no material are always locked.
const SITE = {
  title: "Dumpster",
  tagline: "Syllabus, notes, PYQs, assignments and books for DTU Software Engineering. No login, no ads.",
  // Storage for the "Drop material" page. Leave empty to keep uploads closed.
  // The key must be the PUBLISHABLE one. Never put a secret or service_role key here.
  upload: { url: "", key: "" },
  branches: [
    { code: "SE", name: "Software Engineering", locked: [1, 3, 5, 6, 7, 8], semesters: {
      1: [
        { name: "Mathematics-I", folder: "mathematics-1",
          youtube: [
            { unit: 1, title: "Infinite Series (Gajendra Purohit)", url: "https://www.youtube.com/playlist?list=PLU6SqdYcYsfJx0FZBQHO3oc3h9-pPh4k1" },
            { unit: 2, title: "Taylor and Maclaurin Series, Curvature", url: "https://www.youtube.com/playlist?list=PL5pYaVl20yghKUK3iMA7hYDiTNSb4_aav", note: "First choice" },
            { unit: 2, title: "Taylor and Maclaurin Series, Curvature", url: "https://www.youtube.com/playlist?list=PLjjrY8n-S3wLz38VY-xZBJ1LUBpEbn0Wc", note: "Second choice" },
            { unit: 3, title: "Partial Differentiation (Bhagwan Singh Vishwakarma)", url: "https://www.youtube.com/playlist?list=PL9udLi5o19oYaMEkfeWYa6kjjP0gc0jSr" },
            { unit: 3, title: "Partial Differentiation (Gajendra Purohit)", url: "https://www.youtube.com/playlist?list=PL5pYaVl20ygi5F8HQsn58OH54tsuMYs67" },
            { unit: 4, title: "Integral Calculus (Bhagwan Singh Vishwakarma)", url: "https://www.youtube.com/playlist?list=PLdM-WZokR4tZQVUheTF7RANlK3c5gmkmW", note: "Videos 9-15" },
            { unit: 4, title: "Integral Calculus (Gajendra Purohit)", url: "https://www.youtube.com/playlist?list=PLU6SqdYcYsfLoKyzF_dwxAQf8lIi6VC54", note: "Videos 1-4 and 7-9" },
            { unit: 5, title: "Vector Calculus (Gajendra Purohit)", url: "https://www.youtube.com/playlist?list=PLjjrY8n-S3wLHRKgHF8vGn2UUyHQKak5p" },
            { unit: 5, title: "Vector Calculus (Bhagwan Singh Vishwakarma)", url: "https://www.youtube.com/playlist?list=PLdM-WZokR4tYbuN9Q7l3HN5PyRKoN7sH_" },
          ],
          suggestions: [
            { unit: 2, text: "Skip the videos on volume. Only arc length and surface area are in the syllabus." },
            { text: "Prefer Gajendra Purohit's playlists where you can. They cover a good number of problems." },
          ] },
        { name: "Physics", folder: "physics",
          youtube: [
            { unit: 1, title: "Special Relativity (Technical Physics)", url: "https://www.youtube.com/playlist?list=PL5zwY2E7i60WL0K8rDYjWwCKRqkAO_cXF" },
            { unit: 1, title: "Special Relativity (H C Verma)", url: "https://www.youtube.com/playlist?list=PLvyl1YgaAepJQ4rqZpRzJS4gD7muINmNM" },
            { unit: 2, title: "Interference (Technical Physics)", url: "https://www.youtube.com/playlist?list=PL5zwY2E7i60X095MhnHZ31LAjo2rqUhNr" },
            { unit: 2, title: "Interference (Pankaj Physics Gulati)", url: "https://www.youtube.com/playlist?list=PLAPKGqvQGg6pxrIrehPuRJSIghrMGd6JJ" },
            { unit: 2, title: "Diffraction (Technical Physics)", url: "https://www.youtube.com/playlist?list=PL5zwY2E7i60VG_bypt3WNydwkrGlHxFSd" },
            { unit: 2, title: "Diffraction (Pankaj Physics Gulati)", url: "https://www.youtube.com/playlist?list=PLAPKGqvQGg6rw0wCvdDlY5hHWVTb4mqOU" },
            { unit: 2, title: "Polarization (Pankaj Physics Gulati)", url: "https://www.youtube.com/playlist?list=PLAPKGqvQGg6rKWLDXQ3i3O0P5DVA5uxs8" },
            { unit: 3, title: "Lasers (Technical Physics)", url: "https://www.youtube.com/playlist?list=PL5zwY2E7i60XzRPOrKzvSzjvxnyK6jQB3" },
            { unit: 3, title: "Optical Fibres (Pankaj Physics Gulati)", url: "https://www.youtube.com/playlist?list=PLAPKGqvQGg6o8SJVVeZ3zdqaj37vdwR9j", note: "Videos 1-6 and 9" },
            { unit: 4, title: "Quantum Mechanics (Sanju Physics)", url: "https://www.youtube.com/playlist?list=PL74Pz7AXMAnOrUGJ5MqTOUoa1gczsxI91" },
            { unit: 4, title: "Quantum Physics (mixed teachers)", url: "https://www.youtube.com/playlist?list=PLM2ceNzYHbqXqMiUqMQQKZmjMzMieCQ9T" },
            { unit: 5, title: "Energy Bands and Semiconductors (Engineering Funda)", url: "https://www.youtube.com/playlist?list=PLgwJf8NK-2e4nSMQLntZgTF2pVhGNPoi-" },
            { unit: 5, title: "Semiconductor Physics (Engineering Physics by Sanjiv)", url: "https://www.youtube.com/playlist?list=PLQzUXa8lZVq9AshdaO1K3LPSy5MQo3oiF" },
          ],
          suggestions: [
            { unit: 2, text: "This unit is long: it covers interference, diffraction and polarization, so plan your time. For the last two, the notes on Free Sources are very good." },
            { unit: 5, text: "Your JEE material is enough, since this was in the JEE syllabus. Use the playlists if you want a refresher." },
            { text: "PYQs matter a lot here because questions repeat. Both sets of playlists are good, so pick the teacher you follow better." },
          ] },
        { name: "Basic Electronics and Communication Engineering", folder: "basic-electronics-and-communication-engineering",
          youtube: [
            { unit: 1, title: "Analog Electronics (Neso Academy)", url: "https://www.youtube.com/playlist?list=PLBlnK6fEyqRiw-GZRqfnlVIBz9dxrqHJS", note: "Lectures 1 to 63. First choice" },
            { unit: 1, title: "Fundamentals of Electronics (Dr. Vaibhav Jain)", url: "https://www.youtube.com/playlist?list=PL0c0N7xv8s06iL0pUc8VXGH_v-vbGOSv4", note: "Videos marked U1" },
            { unit: 2, title: "Analog Electronics (Neso Academy)", url: "https://www.youtube.com/playlist?list=PLBlnK6fEyqRiw-GZRqfnlVIBz9dxrqHJS", note: "Lectures 64 to 158. First choice" },
            { unit: 2, title: "Fundamentals of Electronics (Dr. Vaibhav Jain)", url: "https://www.youtube.com/playlist?list=PL0c0N7xv8s06iL0pUc8VXGH_v-vbGOSv4", note: "Videos marked U2 and U3" },
            { unit: 3, title: "Digital Electronics (Neso Academy)", url: "https://www.youtube.com/playlist?list=PLBlnK6fEyqRjMH3mWf6kwqiTbT798eAOm", note: "Videos 7-28, 72-91, 101-103, 105, 106, 118-131 and 144-160" },
            { unit: 3, title: "Digital Electronics (All About Electronics)", url: "https://www.youtube.com/playlist?list=PLwjK_iyK4LLBC_so3odA64E2MLgIRKafl", note: "Videos 30-32, 34-41, 49-78 and 81-111" },
            { unit: 4, title: "Analog Communication (Engineering Funda)", url: "https://www.youtube.com/playlist?list=PLgwJf8NK-2e7uyUYrpgUUQowmRuKxRdwp" },
            { unit: 4, title: "Digital Communication, newer series (Engineering Funda)", url: "https://www.youtube.com/playlist?list=PLgwJf8NK-2e5wv2yFt1ZiOI_uvkJW2vY6", note: "For extra topics" },
            { unit: 5, title: "Digital Communication (Engineering Funda)", url: "https://www.youtube.com/playlist?list=PLgwJf8NK-2e5PngHbdEadEun5XPvnn00N" },
            { unit: 5, title: "Digital Communication, newer series (Engineering Funda)", url: "https://www.youtube.com/playlist?list=PLgwJf8NK-2e5wv2yFt1ZiOI_uvkJW2vY6", note: "For extra topics" },
          ],
          suggestions: [
            { unit: 4, text: "Match the videos with the syllabus and watch only those topics. ChatGPT or Gemini also explain this unit well." },
            { unit: 5, text: "Match the videos with the syllabus and watch only those topics. ChatGPT or Gemini also explain this unit well." },
            { text: "For Units 1 and 2, try to complete the Neso Academy playlist. If you're short on time, use Dr. Vaibhav Jain's." },
          ] },
        { name: "Basic Electrical Engineering", folder: "basic-electrical-engineering",
          youtube: [
            { unit: 1, title: "Network Theory (Neso Academy)", url: "https://www.youtube.com/playlist?list=PLBlnK6fEyqRgLR-hMp7wem-bdVN1iEhsh", note: "For practice questions" },
            { unit: 1, title: "Basic Electrical Engineering (Ranjan Sir)", url: "https://www.youtube.com/playlist?list=PL9RcWoqXmzaLTYUdnzKhF4bYug3GjGcEc", note: "Module 1, for theory" },
            { unit: 2, title: "Sinusoidal Steady-State Analysis (Neso Academy)", url: "https://www.youtube.com/playlist?list=PLBlnK6fEyqRi_23q92nQcAnVSM4IzkS9u", note: "First choice" },
            { unit: 2, title: "Basic Electrical Engineering (Ranjan Sir)", url: "https://www.youtube.com/playlist?list=PL9RcWoqXmzaLTYUdnzKhF4bYug3GjGcEc", note: "Module 2, complete" },
            { unit: 3, title: "Three Phase Circuits (Ekeeda)", url: "https://www.youtube.com/playlist?list=PL4K9r9dYCOooO5s49HTN7Tavmg5q_Ufqn" },
            { unit: 3, title: "Basic Electrical Engineering (Ranjan Sir)", url: "https://www.youtube.com/playlist?list=PL9RcWoqXmzaLTYUdnzKhF4bYug3GjGcEc", note: "Module 3" },
            { unit: 4, title: "Basic Electrical Engineering (Ranjan Sir)", url: "https://www.youtube.com/playlist?list=PL9RcWoqXmzaLTYUdnzKhF4bYug3GjGcEc", note: "Module 4" },
            { unit: 4, title: "Magnetic Circuits (Ekeeda)", url: "https://www.youtube.com/playlist?list=PLvbKJaHKFw3aksmLD402xTyl2CV4J06og", note: "Not the full unit, but good for the topics it covers" },
            { unit: 5, title: "Part 1: Measuring Instruments (MKS Tutorials)", url: "https://www.youtube.com/playlist?list=PLhSp9OSVmeyKvw2DTpzlCdl226DJ-QjTx", note: "Optional" },
            { unit: 5, title: "Part 2: Dynamometer and Digital Instruments (mixed teachers)", url: "https://www.youtube.com/playlist?list=PLgyXPqSrfUEZfSUvOs50k6QAs-7XPyLys", note: "Optional" },
          ],
          suggestions: [
            { unit: 1, text: "The full Neso playlist is very long. Learn the theory from Ranjan Sir's playlist, then practise all the Unit 1 questions from Neso." },
            { unit: 5, text: "You can study all the devices with ChatGPT, so the videos are optional." },
            { text: "You can learn the concepts from anyone, but do solve the Neso Academy questions. They are very important." },
          ] },
      ],
      2: [
        { name: "Programming Fundamentals", folder: "programming-fundamentals", youtube: [], suggestions: [] },
        { name: "Fundamentals of Software Engineering", folder: "fundamentals-of-software-engineering", youtube: [], suggestions: [] },
        { name: "Computer Workshop", folder: "computer-workshop", youtube: [], suggestions: [] },
      ],
      3: [
        { name: "Digital System Design", folder: "digital-system-design",
          youtube: [
            { unit: 1, title: "Digital Electronics (Neso Academy)", url: "https://www.youtube.com/playlist?list=PLBlnK6fEyqRjMH3mWf6kwqiTbT798eAOm", note: "Videos 5-138 for basics to combinational circuits, 139-172 for sequential circuits and flip-flops" },
            { unit: 1, title: "Flip-Flops (Ankit Goyal)", url: "https://www.youtube.com/playlist?list=PLR7krO3VHssS2rKksstCXwB5B13CXcQqd", note: "Videos 24-28. Best if you have time to understand flip-flops properly" },
            { unit: 1, title: "Finite State Machines, Mealy and Moore (mixed teachers)", url: "https://www.youtube.com/playlist?list=PLZFli2MG9W3o" },
            { unit: 2, title: "Shift Registers (Ankit Goyal)", url: "https://www.youtube.com/watch?v=dzCVxwY7cMY", note: "Single video" },
            { unit: 2, title: "Counters (Engineering Funda)", url: "https://www.youtube.com/playlist?list=PLgwJf8NK-2e6lcDg0NxW-_yO6Bl5dPBp8", note: "Videos 1-12" },
            { unit: 2, title: "Ring Counter (Neso Academy)", url: "https://www.youtube.com/watch?v=yOW-JsJL1Ks", note: "Single video. Study this one separately" },
            { unit: 3, title: "Digital Electronics (Neso Academy)", url: "https://www.youtube.com/playlist?list=PLBlnK6fEyqRjMH3mWf6kwqiTbT798eAOm", note: "Videos 173-178" },
            { unit: 4, title: "ADC and DAC (All About Electronics)", url: "https://www.youtube.com/playlist?list=PLwjK_iyK4LLCnW-df-_53d-6yYrGb9zZc", note: "Videos 1-4" },
            { unit: 4, title: "Memories, PLA, PAL, DAC and ADC (Engineering Funda)", url: "https://www.youtube.com/playlist?list=PLgwJf8NK-2e7nYSG31YWEUfwgAp2uIOBY", note: "Videos 196-217" },
            { unit: 5, title: "VHDL (Education 4u)", url: "https://www.youtube.com/playlist?list=PLrjkTql3jnm_N3QYj2mvjdAKECKVKUHQh", note: "Videos 1-34, up to subprograms. Not very important" },
            { unit: 6, title: "Logic Families (Engineering Funda)", url: "https://www.youtube.com/playlist?list=PLgwJf8NK-2e645xqSqUBHJCgkrtkCa5AN", note: "Videos 1-5 for the basics, 8-12 for TTL" },
            { unit: 6, title: "Emitter Coupled Logic, ECL (Shivam Kumar)", url: "https://www.youtube.com/watch?v=RpmIsO61SiY", note: "Single video" },
            { unit: 6, title: "CMOS (Engineering Funda)", url: "https://www.youtube.com/playlist?list=PLgwJf8NK-2e5v-nZbNaoHEU7jV_LmpB1J", note: "CMOS is in videos 1-17" },
            { unit: 6, title: "Integrated Injection Logic, I2L (Vivek Mankotia)", url: "https://www.youtube.com/watch?v=-RBlQNwk7mo", note: "Single video" },
            { unit: 6, title: "Bistable Multivibrator (GATE Achievers)", url: "https://www.youtube.com/watch?v=kN2qA9W7W-A", note: "Single video" },
            { unit: 6, title: "Monostable Multivibrator (GATE Achievers)", url: "https://www.youtube.com/watch?v=x0BZeUACpK0", note: "Single video" },
            { unit: 6, title: "Astable Multivibrator (GATE Achievers)", url: "https://www.youtube.com/watch?v=wN6g_q3KPtw", note: "Single video" },
            { unit: 6, title: "Schmitt Trigger (Engineering Funda)", url: "https://www.youtube.com/watch?v=NqPhuzQ6dCA", note: "Single video. Watch this or the next one" },
            { unit: 6, title: "Schmitt Trigger (R K Classes)", url: "https://www.youtube.com/watch?v=6eT56Oi5WlY", note: "Single video" },
          ],
          suggestions: [
            { unit: 1, text: "Flip-flops are used everywhere in this subject, so learn them well here." },
            { unit: 2, text: "Flip-flops are also part of this unit. They are covered in Unit 1." },
            { unit: 5, text: "Only basic programs can come, so you don't need to go deep. Studying the PPT with any AI is enough." },
          ] },
      ],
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
