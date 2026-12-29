// Facts that appear on more than one page. Change them here, not in the pages.
import { assetPath } from '../utils/assetPath';

export const links = {
  email: 'apurboctgs11@gmail.com',
  linkedin: 'https://www.linkedin.com/in/apurbo-barua17/',
  github: 'https://github.com/ApurboBarua17',
};

// The files are in /public.
export const resumes = {
  swe: { label: 'Software Engineering', file: assetPath('RESUME_APURBO_SWE_GRAD.pdf'), saveAs: 'Apurbo_Barua_SWE_Resume.pdf' },
  mis: { label: 'Data & MIS', file: assetPath('RESUME_APURBO_MIS_GRAD.pdf'), saveAs: 'Apurbo_Barua_MIS_Resume.pdf' },
};

export const availability = {
  headline: 'Open to Summer 2027 internships',
  detail: 'Available full-time from January 2028.',
};

export const summary =
  "I'm a computer science graduate of the University of Arizona, now studying for a master's in Management Information Systems at the Eller College of Management. I'm looking for software engineer, AI/ML engineer, data analyst, business intelligence and business analyst roles.";

export const education = [
  {
    degree: 'M.S. in Management Information Systems',
    focus: 'Business Intelligence & Analytics',
    school: 'University of Arizona, Eller College of Management',
    dates: 'Aug 2026 – Dec 2027',
  },
  {
    degree: 'B.S. in Computer Science',
    focus: 'Minor in Business Administration',
    school: 'University of Arizona',
    dates: 'Aug 2022 – May 2026',
  },
];

// Coursera completions, not proctored certification exams.
export const certificates = [
  {
    title: 'IBM Generative AI Engineering',
    issuer: 'IBM',
    kind: 'Coursera specialization',
    date: 'Jul 2025',
    credentialId: 'JFRCITYL2F8Y',
    link: 'https://www.coursera.org/account/accomplishments/specialization/JFRCITYL2F8Y',
  },
  {
    title: 'Architecting Solutions on AWS',
    issuer: 'Amazon Web Services',
    kind: 'Coursera course',
    date: 'Jun 2025',
    credentialId: 'RDY70QW0WKPI',
    link: 'https://www.coursera.org/account/accomplishments/verify/RDY70QW0WKPI',
  },
  {
    title: 'AWS Fundamentals',
    issuer: 'Amazon Web Services',
    kind: 'Coursera specialization',
    date: 'Jun 2025',
    credentialId: 'W00TNWDF4MA9',
    link: 'https://www.coursera.org/account/accomplishments/specialization/W00TNWDF4MA9',
  },
];

export interface Role {
  title: string;
  organization: string;
  location: string;
  dates: string;
  summary: string;
  highlights: string[];
  current?: boolean;
}

export const roles: Role[] = [
  {
    title: 'Graduate Research Assistant',
    organization: 'Valley Fever Project, Management Information Systems, University of Arizona',
    location: 'Tucson, AZ',
    dates: 'Aug 2026 – Present',
    summary:
      'I turn de-identified clinical notes into data that can be used to compare Valley Fever with pneumonia.',
    highlights: [
      'Built a Python and NumPy pipeline that turns clinical notes into symptom data, including negation, so "denies fever" is not counted as fever',
      'Extracted social determinants of health from the notes',
      'Implemented latent class analysis from scratch and tested six clustering methods against bootstrap samples and matched controls',
      'Working on models, including ModernBERT, that separate Valley Fever from pneumonia',
    ],
    current: true,
  },
  {
    title: 'Graduate Research Assistant',
    organization: 'Eller Academic & Research Technologies Group, University of Arizona',
    location: 'Tucson, AZ',
    dates: 'Aug 2026 – Present',
    summary: 'I help run the systems behind instructional computing at the Eller College of Management.',
    highlights: [
      'Administer Windows and Linux servers, and automate routine work with Python and PowerShell',
      'Set up and benchmark virtual machines, and manage database accounts and access',
      'Built dashboards that track system health and usage, and help users regain access to the systems they need for class',
    ],
    current: true,
  },
  {
    title: 'Student Web Developer',
    organization: 'Zuckerman College of Public Health, University of Arizona',
    location: 'Tucson, AZ',
    dates: 'Jun 2026 – Aug 2026',
    summary: 'I worked on the web pages and program data of the Epidemiology & Biostatistics department.',
    highlights: [
      'Redesigned and published a department page with Drupal, Bootstrap and custom HTML and JavaScript; the team reported 10% more views after launch',
      'Reconciled metrics across five reports and checked outcomes for 216 graduates against source documents',
    ],
  },
  {
    title: 'Software Engineer, Immersion Learning Program',
    organization: 'Eller Partnerships Office, University of Arizona (Client: PwC)',
    location: 'Tucson, AZ',
    dates: 'Jan 2026 – May 2026',
    summary: 'I built a workforce planning tool on a university-sponsored project with PwC as the client.',
    highlights: [
      'Built a React, TypeScript, Node.js and PostgreSQL dashboard that gives planners one view of staffing data from five enterprise systems',
      'Built an assistant with Claude 3 Haiku on AWS Bedrock that turns plain-English questions into live SQL',
      'Trained an XGBoost model to flag projects at risk of missing delivery dates, with SHAP explanations of what drove each flag',
    ],
  },
  {
    title: 'Software Engineer Intern',
    organization: 'My Behavior Bridge (Quanticore LLC)',
    location: 'Remote',
    dates: 'Aug 2025 – Dec 2025',
    summary: 'I worked on the TypeScript backend of a mobile app.',
    highlights: [
      'Built GraphQL schemas, resolvers and MongoDB services, with Clerk access control for admin workflows',
      'Fixed ESLint and Linux build failures in GitHub Actions, which restored automated testing and deployment',
    ],
  },
];

export const earlierRoles = [
  {
    title: 'Undergraduate Teaching Assistant, CS 110',
    organization: 'Department of Computer Science, University of Arizona',
    dates: 'Jan 2024 – May 2026',
    summary:
      'Taught programming, data structures and algorithms to 150+ students a semester, and wrote Python grading scripts that saved 10+ hours a week.',
  },
  {
    title: 'Resident Assistant',
    organization: 'University of Arizona',
    dates: 'Aug 2024 – May 2026',
    summary: 'Supported a residence hall community and ran a weekly late-night study session with 35+ attendees.',
  },
  {
    title: 'Scholarship Chair',
    organization: 'Delta Chi Fraternity',
    dates: 'Nov 2023 – Dec 2025',
    summary: 'Coordinated tutoring, study groups and academic tracking for members.',
  },
  {
    title: 'Undergraduate Teaching Assistant, Math 100',
    organization: 'University of Arizona',
    dates: 'Sep 2023 – Dec 2023',
    summary: 'Mentored 300+ students in introductory mathematics.',
  },
];
