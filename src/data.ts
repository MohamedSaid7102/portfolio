// Single source of truth. Every fact here comes from `Shelf Resume.md`,
// https://shelfcontacts.vercel.app/ or https://mohamedshelf.vercel.app/.
// Each visible string is { en, ar } (Egyptian Arabic — friendly, modest).
import type { L, Text } from './i18n';

export const profile = {
  firstName: { en: 'Mohamed', ar: 'محمد' } as L,
  lastName: { en: 'Shelf', ar: 'شلف' } as L,
  role: { en: 'Front-end Developer', ar: 'مطوّر فرونت إند' } as L,
  headline: { en: 'Software Engineer · Front-end Developer', ar: 'مهندس برمجيات · مطوّر فرونت إند' } as L,
  location: { en: 'Egypt', ar: 'مصر' } as L,
  email: 'mohamedshelfwork@gmail.com',
  objective: {
    en: 'Front-end developer skilled in HTML, CSS, JavaScript and React, turning a vision into a functional web experience that is accessible to everyone.',
    ar: 'مطوّر فرونت إند شاطر في HTML وCSS وJavaScript وReact، باخد أي فكرة وأحوّلها لموقع شغّال ومريح، يقدر أي حد يستخدمه بسهولة.',
  } as L,
  now: { en: 'CS Instructor @ iSchool', ar: 'مدرّس CS في iSchool' } as L,
};

// Tech names stay in English in both languages.
export const skills = [
  'HTML5', 'CSS3', 'SASS', 'JavaScript (ES6+)', 'TypeScript', 'React',
  'Redux', 'Redux Toolkit', 'Jest', 'Tailwind', 'Material UI', 'Bootstrap',
  'Axios / Ajax', 'Git & GitHub', 'Linux', 'Agile', 'Unit Testing',
];

export interface Job {
  role: L;
  org: Text;
  url: string;
  period: Text;
  points: L[];
}

const present = { en: '10/2023 — Present', ar: '10/2023 — لحد دلوقتي' };

export const experience: Job[] = [
  {
    role: { en: 'CS Instructor', ar: 'مدرّس علوم كمبيوتر' },
    org: 'iSchool',
    url: 'https://www.ischooltech.com/',
    period: present,
    points: [
      {
        en: 'Delivering sessions in front-end & back-end, mobile development, AI, VR and game development.',
        ar: 'بقدّم حصص في الفرونت إند والباك إند، وتطوير الموبايل، والذكاء الاصطناعي، والـVR، وتطوير الألعاب.',
      },
    ],
  },
  {
    role: { en: 'Front-end Engineer · Full time', ar: 'مهندس فرونت إند · دوام كامل' },
    org: 'DrCode',
    url: 'https://doctor-code.net/en',
    period: '09/2023 — 10/2024',
    points: [
      { en: 'Built interconnected dashboards and dynamic websites.', ar: 'عملت داشبوردات مربوطة ببعض ومواقع ديناميكية.' },
      { en: 'Turned ideas into immersive online experiences.', ar: 'حوّلت أفكار لتجارب أونلاين ممتعة.' },
    ],
  },
  {
    role: { en: 'Front-end Intern', ar: 'متدرّب فرونت إند' },
    org: { en: 'Orange Digital Center · Orange Egypt', ar: 'Orange Digital Center · أورنج مصر' },
    url: 'https://www.orangedigitalcenters.com/',
    period: '11/2022 — 02/2023',
    points: [
      { en: 'Optimized responsiveness and resolved layout issues for CoCon.', ar: 'ظبطت الريسبونسيف وحلّيت مشاكل اللاي آوت في CoCon.' },
      {
        en: 'Implemented new components and pages on CoCon with React.ts, Material UI and Redux Toolkit.',
        ar: 'عملت كومبوننتس وصفحات جديدة في CoCon بـ React.ts وMaterial UI وRedux Toolkit.',
      },
      {
        en: 'Developed Lavie from scratch with React.ts, Tailwind, Redux Toolkit and React Router.',
        ar: 'بنيت Lavie من الصفر بـ React.ts وTailwind وRedux Toolkit وReact Router.',
      },
      {
        en: 'Reviewed and refactored team code to improve performance and maintainability.',
        ar: 'راجعت كود الفريق وعملتله ريفاكتور عشان يبقى أسرع وأسهل في الصيانة.',
      },
      {
        en: 'Worked closely with the back-end and UI/UX teams to build and maintain ODC products.',
        ar: 'اشتغلت إيد بإيد مع فريق الباك إند وفريق الـUI/UX عشان نبني ونطوّر منتجات ODC.',
      },
    ],
  },
  {
    role: { en: 'Front-end Trainee', ar: 'متدرّب في برنامج الفرونت إند' },
    org: { en: 'Information Technology Institute · ITI Menofia', ar: 'معهد تكنولوجيا المعلومات · ITI المنوفية' },
    url: 'https://www.iti.gov.eg/iti/home',
    period: '07/2021 — 09/2021',
    points: [
      {
        en: 'Trained on clean, high-performance, responsive and accessible pages with HTML5, CSS3, Bootstrap, jQuery, ES6 and React.',
        ar: 'اتدرّبت أكتب كود نضيف لصفحات سريعة وريسبونسيف وسهلة على الكل، بـ HTML5 وCSS3 وBootstrap وjQuery وES6 وReact.',
      },
      {
        en: 'Tasks and graduation project were selected as best of the best.',
        ar: 'مهامي ومشروع التخرّج بتاعي اتختاروا من أحسن الأحسن.',
      },
    ],
  },
];

export const education: { title: L; org: Text; period: string; url: string }[] = [
  {
    title: { en: "Bachelor's in Computer Science", ar: 'بكالوريوس علوم الحاسب' },
    org: { en: 'Menofia University', ar: 'جامعة المنوفية' },
    period: '09/2019 — 07/2023',
    url: '',
  },
  {
    title: { en: 'Front-end Nanodegree', ar: 'نانو ديجري فرونت إند' },
    org: 'Udacity',
    period: '01/2020 — 08/2021',
    url: 'https://graduation.udacity.com/confirm/QWLKZGND',
  },
];

export interface Project {
  title: string; // project names stay as-is
  blurb: L;
  tags: string[];
  demo: string;
  code?: string;
  hue: number; // drives the generated card art
}

export const featured: Project[] = [
  {
    title: 'CoCon',
    blurb: { en: 'ODC learning platform — new pages, components and responsive fixes', ar: 'منصّة تعليم ODC — صفحات وكومبوننتس جديدة وتظبيط الريسبونسيف' },
    tags: ['React.ts', 'Material UI', 'Redux Toolkit'],
    demo: 'https://odc-lms.vercel.app/',
    hue: 160,
  },
  {
    title: 'Lavie',
    blurb: { en: 'Built from scratch during the Orange Digital Center internship', ar: 'اتبنى من الصفر في تدريب Orange Digital Center' },
    tags: ['React.ts', 'Tailwind', 'Redux Toolkit', 'React Router'],
    demo: 'https://odc-lavie.vercel.app/',
    hue: 95,
  },
  {
    title: 'Browser Welcoming Page',
    blurb: { en: "Personal start page — your name and today's task saved to localStorage", ar: 'صفحة بداية شخصية — اسمك ومهمّة النهارده بيتحفظوا في localStorage' },
    tags: ['HTML', 'CSS', 'JS'],
    demo: 'https://website-browser-welcomming-page.vercel.app/',
    code: 'https://github.com/MohamedSaid7102/website--browser-welcomming-page',
    hue: 200,
  },
  {
    title: 'Before & After',
    blurb: { en: 'Image comparison slider with mobile swipe support', ar: 'سلايدر تقارن بيه بين صورتين، وبيشتغل بالسحب على الموبايل' },
    tags: ['HTML', 'CSS', 'JS'],
    demo: 'https://codepen.io/mohamedsaid7102/full/abGVLpO',
    code: 'https://codepen.io/mohamedsaid7102/pen/abGVLpO',
    hue: 30,
  },
];

export const playground: Project[] = [
  {
    title: 'Rotation Text',
    blurb: { en: 'Text rotating around an image', ar: 'كلام بيلفّ حوالين صورة' },
    tags: ['HTML', 'CSS', 'JS'],
    demo: 'https://codepen.io/mohamedsaid7102/full/abKrevV',
    code: 'https://codepen.io/mohamedsaid7102/pen/abKrevV',
    hue: 260,
  },
  {
    title: 'Fancy Cursor Hover',
    blurb: { en: 'Fancy hover effect with a CSS-only image slider', ar: 'إفكت هوفر شيك مع سلايدر صور بالـCSS بس' },
    tags: ['HTML', 'CSS', 'JS'],
    demo: 'https://codepen.io/mohamedsaid7102/full/gOKNOpo',
    code: 'https://codepen.io/mohamedsaid7102/pen/gOKNOpo',
    hue: 330,
  },
  {
    title: 'Theme Switcher',
    blurb: { en: 'Google-style dark & light theme switch', ar: 'زرار يقلب بين الدارك واللايت على طريقة جوجل' },
    tags: ['HTML', 'CSS', 'JS'],
    demo: 'https://codepen.io/mohamedsaid7102/full/jOxxXZO',
    code: 'https://codepen.io/mohamedsaid7102/pen/jOxxXZO',
    hue: 50,
  },
  {
    title: 'Mind Game',
    blurb: { en: 'Card-matching memory game', ar: 'لعبة ذاكرة بتطابق فيها الكروت' },
    tags: ['HTML', 'CSS', 'JS', 'Game'],
    demo: 'https://codepen.io/mohamedsaid7102/full/xxPJqOz',
    code: 'https://codepen.io/mohamedsaid7102/pen/xxPJqOz',
    hue: 180,
  },
  {
    title: 'Old Web Resume',
    blurb: { en: 'An earlier web version of my resume', ar: 'نسخة ويب قديمة من السي ڤي بتاعي' },
    tags: ['HTML', 'CSS'],
    demo: 'https://website-old-resume.vercel.app/',
    code: 'https://github.com/MohamedSaid7102/website--old--resume',
    hue: 120,
  },
];

export const links: { label: Text; href: string; icon: string }[] = [
  { label: { en: 'Email', ar: 'إيميل' }, href: 'mailto:mohamedshelfwork@gmail.com', icon: 'mail' },
  { label: 'LinkedIn', href: 'https://www.linkedin.com/in/mohamed-shelf/', icon: 'linkedin' },
  { label: 'GitHub', href: 'https://github.com/MohamedSaid7102', icon: 'github' },
  { label: 'CodePen', href: 'https://codepen.io/mohamedsaid7102', icon: 'codepen' },
  { label: 'Stack Overflow', href: 'https://stackoverflow.com/users/12854478/mohamed-s-shelf', icon: 'stack' },
  { label: { en: 'Telegram', ar: 'تليجرام' }, href: 'https://telegram.me/Mohamed_S_Shelf', icon: 'send' },
  { label: { en: 'WhatsApp', ar: 'واتساب' }, href: 'https://wa.me/+201096787085', icon: 'chat' },
  { label: { en: 'Instagram', ar: 'إنستجرام' }, href: 'https://www.instagram.com/mohamed__shelf/', icon: 'camera' },
  {
    label: { en: 'Resume', ar: 'السي ڤي' },
    href: 'https://drive.google.com/drive/folders/16KJfIvlQ5ZGnAYbW5Kn9RqeL_H3q16GR?usp=share_link',
    icon: 'file',
  },
];
