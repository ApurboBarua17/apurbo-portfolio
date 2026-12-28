import { projectImages } from '../utils/projectImages';

export interface Project {
  id: number;
  title: string;
  description: string;
  /** Shown on featured cards, in order. */
  details?: { label: string; text: string }[];
  tech: string[];
  category: string;
  /** Leave out when there is no public repository or live site. */
  githubUrl?: string;
  liveUrl?: string;
  featured?: boolean;
  image: string;
  imageAlt: string;
}

export const categories = [
  'All',
  'Data & Analytics',
  'AI/ML',
  'Full-Stack',
  'Web Development',
  'Education',
  'Game Development',
  'Social Impact',
];

export const projects: Project[] = [
  {
    id: 17,
    title: 'Coupon Campaign Analysis',
    description:
      'Compared 30 retail coupon campaigns in PostgreSQL and Power BI to separate what a campaign added from what its customers already spent.',
    details: [
      {
        label: 'Problem',
        text: 'Households sent Campaign 18 coupons spent $38.87 more a week than households that were not. That looks like a successful campaign.',
      },
      {
        label: 'What I did',
        text: 'Loaded 2.6 million transaction rows into PostgreSQL, compared spending before and during each campaign (difference-in-differences), and reported the results in Power BI.',
      },
      {
        label: 'Result',
        text: '$37.00 of that gap existed before the campaign, leaving an estimated $1.87 per targeted household per week. Every campaign targeted more top spenders than a random mailing would have.',
      },
      {
        label: 'Limits',
        text: 'The estimate is observational and not tested for statistical significance. Exact ROI is unavailable because the data does not identify campaign discount costs.',
      },
    ],
    tech: ['PostgreSQL', 'SQL', 'Power BI', 'DAX', 'Python'],
    category: 'Data & Analytics',
    featured: true,
    image: projectImages.couponCampaign,
    imageAlt: 'Power BI report showing weekly revenue per household for Campaign 18, targeted and control groups',
  },
  {
    id: 18,
    title: 'Pinkerton Family Dentistry Website',
    description:
      'Rebuilt a dental practice website in React and TypeScript, and recovered its domain after a DNS outage. Client project through Lima Marketing LLC.',
    details: [
      {
        label: 'Problem',
        text: 'The practice was on a locked website template that it could not maintain.',
      },
      {
        label: 'What I did',
        text: 'Built a 13-page replacement in React and TypeScript and deployed it on Vercel with strict security headers. When a DNS outage took the domain down, I diagnosed it with whois and dig and transferred the domain to Vercel.',
      },
      {
        label: 'Key decision',
        text: 'No health information is submitted through the site. The old form asked for a name, phone number and reason for visit, which together count as protected health information, so I removed that request instead of trying to secure it.',
      },
      {
        label: 'Client',
        text: 'Pinkerton Family Dentistry, through Lima Marketing LLC.',
      },
    ],
    tech: ['React', 'TypeScript', 'Vite', 'Tailwind CSS', 'Vercel', 'DNS'],
    category: 'Web Development',
    liveUrl: 'https://pinkertondds.com',
    featured: true,
    image: projectImages.pinkerton,
    imageAlt: 'Procedures page of the Pinkerton Family Dentistry website',
  },
  {
    id: 16,
    title: 'AgriSense: Crop Disease & Market Intelligence',
    description:
      'Identifies a crop disease from a photo, retrieves USDA-based treatment guidance and forecasts the crop price three weeks ahead.',
    details: [
      {
        label: 'Problem',
        text: 'A farmer with a sick crop needs to know what the disease is, how to treat it, and whether to sell now or wait.',
      },
      {
        label: 'What I did',
        text: 'Connected five containerized services through a Redis queue: a photo goes to a Hugging Face disease model, then to Azure AI Foundry for treatment guidance with citations, then to a Prophet forecast built on USDA price data.',
      },
      {
        label: 'Key decision',
        text: 'KEDA scales the disease detector from zero to ten workers based on the queue, so none run when it is empty. The trade-off is a wait while the first worker starts.',
      },
      {
        label: 'Context',
        text: 'Built for the Agents League 2026 hackathon, Reasoning Agents track.',
      },
    ],
    tech: ['Python', 'FastAPI', 'Redis', 'Kubernetes', 'KEDA', 'Hugging Face', 'Azure AI Foundry', 'Prophet', 'PostgreSQL', 'Streamlit'],
    category: 'AI/ML',
    githubUrl: 'https://github.com/ApurboBarua17/agrisense',
    featured: true,
    image: projectImages.agrisense,
    imageAlt: 'Illustration of the AgriSense crop diagnosis and price forecast',
  },
  {
    id: 1,
    title: 'Delta Chi Alumni Portal',
    description:
      'Alumni networking portal for the Delta Chi chapter at Arizona, with role-based login over a directory of 1,000+ alumni records.',
    details: [
      {
        label: 'Problem',
        text: 'The chapter kept up with its alumni through scattered Facebook groups.',
      },
      {
        label: 'What I did',
        text: 'Built the portal with Django, PostgreSQL and JavaScript, including role-based login, admin workflows and a newsletter for member updates.',
      },
      {
        label: 'Result',
        text: 'Running in production on PythonAnywhere with a directory of 1,000+ alumni records. I added Django tests before deployment.',
      },
    ],
    tech: ['Django', 'Python', 'PostgreSQL', 'JavaScript', 'PythonAnywhere'],
    category: 'Full-Stack',
    liveUrl: 'https://iamkimball.com/',
    featured: true,
    image: projectImages.DeltaChiWebsite,
    imageAlt: 'Illustration of the Delta Chi alumni portal',
  },
  {
    id: 15,
    title: 'ResellIQ: Resale Price Intelligence',
    description:
      'Prices secondhand items from comparable eBay and Discogs listings. It adjusts for condition, labels low-confidence estimates and drafts the listing. Repeat searches come from a Redis cache.',
    tech: ['React', 'FastAPI', 'Redis', 'PostgreSQL', 'Docker', 'Kubernetes', 'eBay API', 'GPT-4o-mini'],
    category: 'Full-Stack',
    githubUrl: 'https://github.com/ApurboBarua17/resell-iq',
    image: projectImages.reselliq,
    imageAlt: 'Illustration of the ResellIQ price estimate screen',
  },
  {
    id: 19,
    title: 'Valley Fever Patient Grouping Demo',
    description:
      'Groups 1,200 synthetic patients by symptoms and social factors, using published Arizona statistics. It contains no real patients, and its patterns are not clinical findings.',
    tech: ['Python', 'scikit-learn', 'K-means', 'PCA', 'pandas'],
    category: 'Data & Analytics',
    githubUrl: 'https://github.com/ApurboBarua17/valley-fever-patient-grouping',
    image: projectImages.valleyFeverDemo,
    imageAlt: 'Scatter plots of synthetic Valley Fever patients colored by cluster',
  },
  {
    id: 13,
    title: 'UA CS Degree Planner',
    description:
      'Answers degree-planning questions for University of Arizona CS students from official catalog documents, and shows which documents each answer came from.',
    tech: ['Python', 'FastAPI', 'Chroma', 'Llama 3.3 70B (Groq)', 'LangChain', 'React'],
    category: 'AI/ML',
    githubUrl: 'https://github.com/ApurboBarua17/RAG_chatbot',
    image: projectImages.ragChatbot,
    imageAlt: 'Illustration of the UA CS Degree Planner chatbot',
  },
  {
    id: 3,
    title: 'Website Status Checker',
    description:
      'Tells you whether a site is down and why, by checking DNS, the HTTP response and the server port at the same time. Can run the same check from several AWS regions.',
    tech: ['Python', 'AWS Lambda', 'API Gateway', 'DynamoDB', 'AWS SAM', 'JavaScript'],
    category: 'Web Development',
    githubUrl: 'https://github.com/ApurboBarua17/Website-status-checker',
    image: projectImages.websiteChecker,
    imageAlt: 'Illustration of the website status dashboard',
  },
  {
    id: 20,
    title: 'NYC Taxi Fare Prediction',
    description:
      'Team project for MIS 545 that predicts yellow taxi fares from 4 million trips. I built the linear and logistic regression models; teammates built the tree and boosting models.',
    tech: ['Python', 'scikit-learn', 'XGBoost', 'Streamlit', 'pandas'],
    category: 'Data & Analytics',
    githubUrl: 'https://github.com/ApurboBarua17/NYCTaxi-App',
    image: projectImages.nycTaxi,
    imageAlt: 'Fare estimator app for New York City yellow taxi trips',
  },
  {
    id: 14,
    title: 'Tucson Crime Analysis',
    description:
      'Analyzed 170,000+ Tucson arrest records by time of day and severity, using chi-square tests and two scikit-learn classifiers.',
    tech: ['Python', 'scikit-learn', 'pandas', 'SciPy', 'Matplotlib', 'Jupyter'],
    category: 'Data & Analytics',
    githubUrl:
      'https://github.com/ApurboBarua17/Socioeconomic-Impact-on-Arrest-Patterns-A-Machine_Learning_Analysis',
    image: projectImages.socioeconimic_project,
    imageAlt: 'Illustration of the Tucson crime analysis charts',
  },
  {
    id: 5,
    title: 'Socioeconomic Impact Analysis',
    description:
      'Joined Tucson arrest records with neighborhood income data to compare arrest patterns between lower-income and higher-income neighborhoods.',
    tech: ['Python', 'Jupyter', 'scikit-learn', 'pandas', 'Matplotlib', 'Seaborn'],
    category: 'Data & Analytics',
    githubUrl:
      'https://github.com/ApurboBarua17/Socioeconomic-Impact-on-Arrest-Patterns-A-Machine_Learning_Analysis',
    image: projectImages.socioeconimic_project,
    imageAlt: 'Illustration of the socioeconomic analysis charts',
  },
  {
    id: 2,
    title: 'Sort Visualizer',
    description:
      'Animates eight sorting algorithms step by step, and recommends one based on the type and size of your data.',
    tech: ['React', 'Tailwind CSS', 'Python', 'Flask'],
    category: 'Education',
    githubUrl: 'https://github.com/ApurboBarua17/Sort_visualizer',
    liveUrl: 'https://algovizualization.vercel.app/',
    image: projectImages.algovizSortingAlgo,
    imageAlt: 'Illustration of the sorting visualizer',
  },
  {
    id: 6,
    title: 'Food Rescue Campus Connect',
    description:
      'Lets cafeteria staff list surplus food and students claim it for pickup. Listings update live as food becomes available.',
    tech: ['React', 'TypeScript', 'Supabase', 'PostgreSQL', 'Tailwind CSS'],
    category: 'Social Impact',
    githubUrl: 'https://github.com/ApurboBarua17/food-rescue-campus-connect-85d23610',
    image: projectImages.campusFood,
    imageAlt: 'Illustration of the food rescue platform',
  },
  {
    id: 11,
    title: 'Huffman Encoding Messenger',
    description:
      'JavaFX messaging app that compresses each message with Huffman coding before sending it and decodes it on arrival.',
    tech: ['Java', 'JavaFX', 'Huffman Coding', 'Observer Pattern', 'JUnit'],
    category: 'Education',
    githubUrl: 'https://github.com/ApurboBarua17/Huffman_encoding',
    image: projectImages.huffmanEncoding,
    imageAlt: 'Illustration of the Huffman messaging app',
  },
  {
    id: 4,
    title: 'RecipeHub',
    description:
      'Recipe-sharing site where registered users post recipes and anyone can browse them.',
    tech: ['Node.js', 'Express', 'JavaScript', 'HTML/CSS'],
    category: 'Full-Stack',
    githubUrl: 'https://github.com/ApurboBarua17/RecipeHub',
    image: projectImages.recipeSharing_Hub,
    imageAlt: 'Illustration of the RecipeHub site',
  },
  {
    id: 10,
    title: 'BookVlog',
    description:
      'Site for sharing book reviews and stories, with accounts and a Node.js server written without a web framework.',
    tech: ['Node.js', 'JavaScript', 'HTML/CSS'],
    category: 'Full-Stack',
    githubUrl: 'https://github.com/ApurboBarua17/Book_review_website',
    image: projectImages.bookReview,
    imageAlt: 'BookVlog home page with community posts',
  },
  {
    id: 7,
    title: '2048 Game',
    description:
      'Java version of 2048 with separate game logic and interface, playable in a window or the console, and tested with JUnit.',
    tech: ['Java', 'Swing', 'JUnit', 'MVC'],
    category: 'Game Development',
    image: projectImages.game2048,
    imageAlt: 'Illustration of the 2048 game board',
  },
  {
    id: 8,
    title: 'Pomodoro Timer',
    description:
      'Pixel-art study timer with adjustable work and break lengths and lofi music.',
    tech: ['React', 'JavaScript', 'CSS'],
    category: 'Web Development',
    githubUrl: 'https://github.com/ApurboBarua17/Pomodoro_timer_react',
    image: projectImages.pixelPomodoro,
    imageAlt: 'Illustration of the pixel-art Pomodoro timer',
  },
  {
    id: 9,
    title: 'Digital Whiteboard',
    description: 'Browser whiteboard with freehand drawing, shapes, a color picker, an eraser and a dark theme.',
    tech: ['React', 'TypeScript', 'Vite', 'Canvas API'],
    category: 'Web Development',
    githubUrl: 'https://github.com/ApurboBarua17/digi_whiteboard',
    image: projectImages.digiWhiteboard,
    imageAlt: 'Illustration of the digital whiteboard',
  },
  {
    id: 12,
    title: 'Personal Portfolio Website',
    description: 'This site, built with React, TypeScript, Tailwind CSS and Framer Motion.',
    tech: ['React', 'TypeScript', 'Tailwind CSS', 'Framer Motion', 'Vite'],
    category: 'Web Development',
    githubUrl: 'https://github.com/ApurboBarua17/apurbo-portfolio',
    liveUrl: 'https://apurbo-17.vercel.app/',
    image: projectImages.portfolioWebsite,
    imageAlt: 'Home page of this portfolio',
  },
];

export const featuredProjects = projects.filter((project) => project.featured);
