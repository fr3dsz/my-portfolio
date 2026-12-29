// The frontend cannot be imported from here: keep its defaults in src/constants/index.js in step.
export const role = 'Junior R&D Engineer'

export const bio = [
  "I work as a Junior R&D Engineer, and my goal is to become an AI Engineer. I'm getting there by building tools around AI coding agents and checking what they produce.",
  'My biggest personal project is IDRIS, my workflow for AI coding agents. I also build full-stack apps on my own, from the data model to the interface, such as a live booking site for a nail studio.',
]

export const hero = {
  standfirst:
    "I'm a Junior R&D Engineer, aiming to be an *AI Engineer*. My biggest project is IDRIS, a workflow that makes AI coding agents prove their work, and I build full-stack apps on my own.",
  goal: 'AI Engineer',
}

export const projectsNav = {navLabel: 'Projects', anchor: 'projects'}

export const workSection = {
  _key: 'work-projects',
  _type: 'textSection',
  enabled: true,
  title: 'Work Projects',
  navLabel: 'Work',
  anchor: 'work-projects',
  body: [
    'Some of my work at my current job, described in general terms: no names, data or screenshots.',
    'Mobile app for dispatchers. I built a mobile app for dispatchers.',
    'Voice agent callback (prototype). I built an AI voice agent that makes follow-up calls to clients. It is a prototype, not a live service.',
    "Training needs survey (in progress). With a senior colleague, I'm working on a Google Apps Script survey for an HR team. It helps show which skills and training employees need.",
  ],
}

export const idrisProject = {
  id: 'project-done-means-proven',
  fields: {
    title: 'IDRIS',
    description:
      'My workflow for AI coding agents, built on Claude Code. It plans a feature with me, has a team of agents build and check it, and merges only what passed.',
    subDescription: [
      'I built it because AI agents were fast but guessed, duplicated code and called work done before it was proven. Now nothing is built before I approve the plan, and each job runs in its own git worktree.',
      "Fifteen agents each have one job, such as planning, building, testing or security review. The checks fit the size and risk of the change, and a final gate reruns the project's tests, build and lint on the exact commit before a merge.",
      'The source is private. The live link opens a public showcase of how it works.',
    ],
    href: 'https://fr3dsz-portfolio.vercel.app/idris/',
    status: 'live',
  },
  tags: ['Claude Code', 'Python', 'Bash'],
  photoAlt:
    'Illustration of the IDRIS office: robot agents at desks in four rooms around a lead robot in the center',
}

export const bedazzledProject = {
  id: '416ba1a5-af14-436f-85c5-2fd27241352f',
  fields: {
    description:
      'A live booking site for a nail studio in the Philippines. Customers browse past sets, book a time slot and request custom press-on sets, without an account.',
    subDescription: [
      'Booking shows the time slots that are still free. After a booking or a press-on order, the customer gets a private link to follow or cancel it.',
      'The owner runs everything from a custom admin panel: bookings, orders, the gallery, opening hours, blocked times and the booking policy.',
      'I built it as a solo full-stack project with Next.js, TypeScript, Tailwind CSS and Sanity.',
    ],
  },
  tags: ['Next.js', 'TypeScript', 'Tailwind CSS', 'Sanity', 'Vercel'],
}
