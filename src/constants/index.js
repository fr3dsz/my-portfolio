// Fallback content, shown until (or if) the Sanity "siteSettings" / "about"
// singletons are filled in. Shapes match the normalized output of src/lib/content.js.
export const defaultSettings = {
  name: "Luis Conda",
  role: "Junior R&D Engineer",
  location: "Manila, PH",
  timeZone: "Asia/Manila",
  availableForWork: true,
  availabilityLabel: "Open to work · remote worldwide",
  email: "luisfrederickconda@gmail.com",
  resumeUrl: "",
  socials: [
    { name: "GitHub", url: "https://github.com/fr3dsz" },
    { name: "LinkedIn", url: "https://www.linkedin.com/in/luis-frederick-conda-33a836336" },
    { name: "Instagram", url: "https://www.instagram.com/fr3dsz/" },
  ],
};

const localIcon = (file) => `/assets/logos/${file}.svg`;

export const defaultAbout = {
  heading: "",
  bio: [
    "I work as a Junior R&D Engineer, and my goal is to become an AI Engineer. I'm getting there by building tools around AI coding agents and checking what they produce.",
    "My biggest personal project is IDRIS, my workflow for AI coding agents. I also build full-stack apps on my own, from the data model to the interface, such as a live booking site for a nail studio.",
  ],
  photo: null,
  currently: [],
  education: [],
  techGroups: [
    {
      label: "Languages",
      items: [
        { name: "TypeScript", iconUrl: localIcon("typescript") },
        { name: "JavaScript", iconUrl: localIcon("javascript") },
        { name: "Python", iconUrl: localIcon("python") },
        { name: "Java", iconUrl: localIcon("java") },
        { name: "C#", iconUrl: localIcon("csharp") },
        { name: "C++", iconUrl: localIcon("cplusplus") },
        { name: "Bash", iconUrl: localIcon("bash") },
      ],
    },
    {
      label: "Frontend",
      items: [
        { name: "React", iconUrl: localIcon("react") },
        { name: "Next.js", iconUrl: localIcon("nextjs") },
        { name: "Angular", iconUrl: localIcon("angular") },
        { name: "HTML", iconUrl: localIcon("html5") },
        { name: "CSS", iconUrl: localIcon("css3") },
        { name: "Tailwind CSS", iconUrl: localIcon("tailwindcss") },
      ],
    },
    {
      label: "Backend & data",
      items: [
        { name: "Spring Boot", iconUrl: localIcon("springboot") },
        { name: "PostgreSQL", iconUrl: localIcon("postgresql") },
        { name: "Sanity", iconUrl: localIcon("sanity") },
      ],
    },
    {
      label: "AI & tooling",
      items: [
        { name: "Claude Code", iconUrl: localIcon("claudecode") },
        { name: "Google Apps Script", iconUrl: localIcon("googleappsscript") },
        { name: "Git", iconUrl: localIcon("git") },
        { name: "GitHub", iconUrl: localIcon("github") },
        { name: "Vite", iconUrl: localIcon("vitejs") },
        { name: "Vercel", iconUrl: localIcon("vercel") },
      ],
    },
  ],
};

// Page layout used when the Sanity "homePage" singleton is missing or empty.
// Also supplies per-type defaults (title, anchor, …) for blank CMS fields.
export const defaultSections = [
  {
    _key: "hero",
    _type: "heroSection",
    navLabel: "Home",
    anchor: "home",
    standfirst:
      "I'm a Junior R&D Engineer, aiming to be an *AI Engineer*. My biggest project is IDRIS, a workflow that makes AI coding agents prove their work, and I build full-stack apps on my own.",
    goal: "AI Engineer",
  },
  { _key: "about", _type: "aboutSection", title: "About Me", navLabel: "About", anchor: "about" },
  { _key: "projects", _type: "projectsSection", title: "Personal Projects", navLabel: "Projects", anchor: "projects" },
  { _key: "experience", _type: "experienceSection", title: "Experience", navLabel: "Experience", anchor: "experience" },
  {
    _key: "contact",
    _type: "contactSection",
    title: "Contact",
    navLabel: "Contact",
    anchor: "contact",
    intro: "Have a role, a project, or just a question? My inbox is open.",
  },
];

export const reviews = [
  {
    name: "Jack",
    username: "@jack",
    body: "I've never seen anything like this before. It's amazing. I love it.",
    img: "https://robohash.org/jack",
  },
  {
    name: "Jill",
    username: "@jill",
    body: "I don't know what to say. I'm speechless. This is amazing.",
    img: "https://robohash.org/jill",
  },
  {
    name: "John",
    username: "@john",
    body: "I'm at a loss for words. This is amazing. I love it.",
    img: "https://robohash.org/john",
  },
  {
    name: "Alice",
    username: "@alice",
    body: "This is hands down the best thing I've experienced. Highly recommend!",
    img: "https://robohash.org/alice",
  },
  {
    name: "Bob",
    username: "@bob",
    body: "Incredible work! The attention to detail is phenomenal.",
    img: "https://robohash.org/bob",
  },
  {
    name: "Charlie",
    username: "@charlie",
    body: "This exceeded all my expectations. Absolutely stunning!",
    img: "https://robohash.org/charlie",
  },
  {
    name: "Dave",
    username: "@dave",
    body: "Simply breathtaking. The best decision I've made in a while.",
    img: "https://robohash.org/dave",
  },
  {
    name: "Eve",
    username: "@eve",
    body: "So glad I found this. It has changed the game for me.",
    img: "https://robohash.org/eve",
  },
];
