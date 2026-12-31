const DEFAULT_PRIMARY_SITE_URL = "https://qubix.afsalt.in";

export const SITE = {
  siteUrl: (
    process.env.NEXT_PUBLIC_SITE_URL || DEFAULT_PRIMARY_SITE_URL
  )
    .trim()
    .replace(/\/+$/, ""),
  secondaryUrls: ["https://qubixin.vercel.app"],
  brand: "QUBIX",
  brandLabel: "[ QUBIX — DIGITAL STUDIO ]",
  category: "Software Development & Digital Design",
  tagline: "Building modern websites and meaningful digital experiences.",
  metaTitle: "QUBIX — Software Development & UI/UX Design Portfolio",
  metaDescription:
    "QUBIX is a software development and digital design brand focused on website development, UI/UX design, responsive websites, web applications, and digital experiences.",
  keywords: [
    "QUBIX",
    "Web Developer",
    "Website Development",
    "UI/UX Design",
    "Software Development",
    "Responsive Websites",
    "Web Applications",
    "Digital Experiences",
  ],
  heroHeadingLines: ["WE BUILD", "DIGITAL", "EXPERIENCES", "THAT MATTER."],
  heroDescription:
    "We design and develop modern websites and digital experiences that help businesses build their online presence, connect with customers, and grow.",
  heroSupporting: "[ WEB DEVELOPMENT / UI UX DESIGN ]",
  heroPrimaryCta: {
    label: "[ VIEW PROJECTS ]",
    href: "/projects",
  },
  heroSecondaryCta: {
    label: "[ START A PROJECT ]",
    href: "/#contact",
  },
  projectsHeading: "[ SELECTED PROJECTS ]",
  projectsSupporting:
    "A collection of digital experiences, websites, and interfaces designed and developed to solve real-world business problems.",
  servicesHeading: "[ SERVICES ]",
  servicesSupporting:
    "End-to-end website development and interface design shaped around usability, clarity, and business goals.",
  contactHeading: "[ LET'S BUILD SOMETHING ]",
  contactSupporting:
    "Have an idea, a business, or a project that needs a digital presence? Let's discuss how we can turn it into a modern digital experience.",
  contact: {
    email: "",
    availabilityNote: "Open for website development & UI/UX design inquiries.",
  },
  socials: [
    { label: "Instagram", url: "" },
    { label: "LinkedIn", url: "" },
    { label: "GitHub", url: "" },
  ],
  copyright: "© 2026 QUBIX. All rights reserved.",
};

export const NAV_ITEMS = [
  { label: "HOME", href: "/" },
  { label: "PROJECTS", href: "/projects" },
  { label: "SERVICES", href: "/#services" },
  { label: "ABOUT", href: "/about" },
  { label: "CONTACT", href: "/#contact" },
];

export const PROJECT_CATEGORIES = [
  "Website Development",
  "E-commerce",
  "UI/UX Design",
  "Web Application",
  "Business Website",
  "Landing Page",
];

export const INQUIRY_STATUSES = [
  "New",
  "Read",
  "In Progress",
  "Contacted",
  "Completed",
  "Archived",
];

export const INQUIRY_PROJECT_TYPES = [
  "Business Website",
  "E-commerce Website",
  "UI/UX Design",
  "Web Application",
  "Landing Page",
  "Website Redesign",
  "Other",
];

export const BUDGET_RANGES = [
  "Not decided yet",
  "Starter Website",
  "Standard Business / E-commerce",
  "Custom Web Application",
  "Design & UI/UX Scope",
];

export const SERVICES = [
  {
    index: "01",
    title: "Website Development",
    description:
      "Modern, responsive, and professional websites built around business goals and user needs.",
  },
  {
    index: "02",
    title: "UI/UX Design",
    description:
      "Clean and intuitive user interfaces designed to improve usability, engagement, and user experience.",
  },
  {
    index: "03",
    title: "Business Websites",
    description:
      "Professional websites that help businesses establish their online presence and communicate their services.",
  },
  {
    index: "04",
    title: "E-commerce Development",
    description:
      "Online shopping experiences with product displays, responsive layouts, and user-friendly shopping flows.",
  },
  {
    index: "05",
    title: "Web Applications",
    description:
      "Interactive web applications designed to support specific business requirements and digital workflows.",
  },
  {
    index: "06",
    title: "Responsive Development",
    description:
      "Websites designed to work smoothly across desktops, laptops, tablets, and mobile devices.",
  },
];

export const ABOUT = {
  heading: "[ ABOUT QUBIX ]",
  intro:
    "QUBIX is a software development and digital design brand focused on building modern websites and meaningful digital experiences. We combine creative design thinking with development expertise to create websites that are visually engaging, functional, responsive, and built around business needs.",
  whatWeDoTitle: "What We Do",
  whatWeDo:
    "We help businesses and brands establish a strong digital presence through modern website design, UI/UX, and web development.",
  approachTitle: "Our Approach",
  approach: [
    "Understand the business and its goals.",
    "Plan the structure and user experience.",
    "Design clean, modern interfaces.",
    "Develop responsive and functional websites.",
    "Optimize performance and usability.",
    "Deliver a professional digital experience.",
  ],
  focusTitle: "Our Focus",
  focus: [
    "Website Development",
    "UI/UX Design",
    "Responsive Interfaces",
    "Business Websites",
    "E-commerce Experiences",
    "Modern Web Technologies",
  ],
  goalTitle: "Our Goal",
  goal: "To help businesses turn ideas into meaningful digital experiences that look professional, work smoothly, and support business growth.",
};
