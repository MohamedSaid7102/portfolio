// Single source of truth. Every fact here comes from `Shelf Resume.md`,
// https://shelfcontacts.vercel.app/ or https://mohamedshelf.vercel.app/.

export const profile = {
  firstName: 'Mohamed',
  lastName: 'Shelf',
  role: 'Front-end Developer',
  headline: 'Software Engineer · Front-end Developer',
  location: 'Egypt',
  email: 'mohamedshelfwork@gmail.com',
  objective:
    'Front-end developer skilled in HTML, CSS, JavaScript and React, turning a vision into a functional web experience that is accessible to everyone.',
  now: 'CS Instructor @ iSchool',
};

export const skills = [
  'HTML5', 'CSS3', 'SASS', 'JavaScript (ES6+)', 'TypeScript', 'React',
  'Redux', 'Redux Toolkit', 'Jest', 'Tailwind', 'Material UI', 'Bootstrap',
  'Axios / Ajax', 'Git & GitHub', 'Linux', 'Agile', 'Unit Testing',
];

export interface Job {
  role: string;
  org: string;
  url: string;
  period: string;
  points: string[];
}

export const experience: Job[] = [
  {
    role: 'CS Instructor',
    org: 'iSchool',
    url: 'https://www.ischooltech.com/',
    period: '10/2023 — Present',
    points: [
      'Delivering sessions in front-end & back-end, mobile development, AI, VR and game development.',
    ],
  },
  {
    role: 'Front-end Engineer · Full time',
    org: 'DrCode',
    url: 'https://doctor-code.net/en',
    period: '09/2023 — 10/2024',
    points: [
      'Built interconnected dashboards and dynamic websites.',
      'Turned ideas into immersive online experiences.',
    ],
  },
  {
    role: 'Front-end Intern',
    org: 'Orange Digital Center · Orange Egypt',
    url: 'https://www.orangedigitalcenters.com/',
    period: '11/2022 — 02/2023',
    points: [
      'Optimized responsiveness and resolved layout issues for CoCon.',
      'Implemented new components and pages on CoCon with React.ts, Material UI and Redux Toolkit.',
      'Developed Lavie from scratch with React.ts, Tailwind, Redux Toolkit and React Router.',
      'Reviewed and refactored team code to improve performance and maintainability.',
      'Worked closely with the back-end and UI/UX teams to build and maintain ODC products.',
    ],
  },
  {
    role: 'Front-end Trainee',
    org: 'Information Technology Institute · ITI Menofia',
    url: 'https://www.iti.gov.eg/iti/home',
    period: '07/2021 — 09/2021',
    points: [
      'Trained on clean, high-performance, responsive and accessible pages with HTML5, CSS3, Bootstrap, jQuery, ES6 and React.',
      'Tasks and graduation project were selected as best of the best.',
    ],
  },
];

export const education = [
  { title: "Bachelor's in Computer Science", org: 'Menofia University', period: '09/2019 — 07/2023', url: '' },
  { title: 'Front-end Nanodegree', org: 'Udacity', period: '01/2020 — 08/2021', url: 'https://graduation.udacity.com/confirm/QWLKZGND' },
];

export interface Project {
  title: string;
  blurb: string;
  tags: string[];
  demo: string;
  code?: string;
  hue: number; // drives the generated card art
}

export const featured: Project[] = [
  {
    title: 'CoCon',
    blurb: 'ODC learning platform — new pages, components and responsive fixes',
    tags: ['React.ts', 'Material UI', 'Redux Toolkit'],
    demo: 'https://odc-lms.vercel.app/',
    hue: 160,
  },
  {
    title: 'Lavie',
    blurb: 'Built from scratch during the Orange Digital Center internship',
    tags: ['React.ts', 'Tailwind', 'Redux Toolkit', 'React Router'],
    demo: 'https://odc-lavie.vercel.app/',
    hue: 95,
  },
  {
    title: 'Browser Welcoming Page',
    blurb: "Personal start page — your name and today's task saved to localStorage",
    tags: ['HTML', 'CSS', 'JS'],
    demo: 'https://website-browser-welcomming-page.vercel.app/',
    code: 'https://github.com/MohamedSaid7102/website--browser-welcomming-page',
    hue: 200,
  },
  {
    title: 'Before & After',
    blurb: 'Image comparison slider with mobile swipe support',
    tags: ['HTML', 'CSS', 'JS'],
    demo: 'https://codepen.io/mohamedsaid7102/full/abGVLpO',
    code: 'https://codepen.io/mohamedsaid7102/pen/abGVLpO',
    hue: 30,
  },
];

export const playground: Project[] = [
  {
    title: 'Rotation Text',
    blurb: 'Text rotating around an image',
    tags: ['HTML', 'CSS', 'JS'],
    demo: 'https://codepen.io/mohamedsaid7102/full/abKrevV',
    code: 'https://codepen.io/mohamedsaid7102/pen/abKrevV',
    hue: 260,
  },
  {
    title: 'Fancy Cursor Hover',
    blurb: 'Fancy hover effect with a CSS-only image slider',
    tags: ['HTML', 'CSS', 'JS'],
    demo: 'https://codepen.io/mohamedsaid7102/full/gOKNOpo',
    code: 'https://codepen.io/mohamedsaid7102/pen/gOKNOpo',
    hue: 330,
  },
  {
    title: 'Theme Switcher',
    blurb: 'Google-style dark & light theme switch',
    tags: ['HTML', 'CSS', 'JS'],
    demo: 'https://codepen.io/mohamedsaid7102/full/jOxxXZO',
    code: 'https://codepen.io/mohamedsaid7102/pen/jOxxXZO',
    hue: 50,
  },
  {
    title: 'Mind Game',
    blurb: 'Card-matching memory game',
    tags: ['HTML', 'CSS', 'JS', 'Game'],
    demo: 'https://codepen.io/mohamedsaid7102/full/xxPJqOz',
    code: 'https://codepen.io/mohamedsaid7102/pen/xxPJqOz',
    hue: 180,
  },
  {
    title: 'Old Web Resume',
    blurb: 'An earlier web version of my resume',
    tags: ['HTML', 'CSS'],
    demo: 'https://website-old-resume.vercel.app/',
    code: 'https://github.com/MohamedSaid7102/website--old--resume',
    hue: 120,
  },
];

export const links = [
  { label: 'Email', href: 'mailto:mohamedshelfwork@gmail.com', icon: 'mail' },
  { label: 'LinkedIn', href: 'https://www.linkedin.com/in/mohamed-shelf/', icon: 'linkedin' },
  { label: 'GitHub', href: 'https://github.com/MohamedSaid7102', icon: 'github' },
  { label: 'CodePen', href: 'https://codepen.io/mohamedsaid7102', icon: 'codepen' },
  { label: 'Stack Overflow', href: 'https://stackoverflow.com/users/12854478/mohamed-s-shelf', icon: 'stack' },
  { label: 'Telegram', href: 'https://telegram.me/Mohamed_S_Shelf', icon: 'send' },
  { label: 'WhatsApp', href: 'https://wa.me/+201096787085', icon: 'chat' },
  { label: 'Instagram', href: 'https://www.instagram.com/mohamed__shelf/', icon: 'camera' },
  { label: 'Resume', href: 'https://drive.google.com/drive/folders/16KJfIvlQ5ZGnAYbW5Kn9RqeL_H3q16GR?usp=share_link', icon: 'file' },
] as const;
