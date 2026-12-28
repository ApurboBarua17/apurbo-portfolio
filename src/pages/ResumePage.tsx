import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Download, Eye, Mail, MapPin, Linkedin, Github } from 'lucide-react';
import { Button } from '../components/ui/button';
import { Card } from '../components/ui/card';
import { Badge } from '../components/ui/badge';
import { links } from '../data/profile';
import { assetPath } from '../utils/assetPath';

type ResumeMode = 'swe' | 'mis';

interface ResumeEntry {
	organization: string;
	dates: string;
	title: string;
	location: string;
	bullets: string[];
}

interface ResumeVersion {
	pdfPath: string;
	downloadName: string;
	subtitle: string;
	experience: { heading: string; entries: ResumeEntry[] }[];
	projects: { title: string; link: string; href?: string; bullets: string[] }[];
	skills: { category: string; items: string[] }[];
}

const education = [
	{
		school: 'University of Arizona, Eller College of Management',
		dates: 'Aug 2026 – Dec 2027',
		degree: 'M.S. in Management Information Systems (Business Intelligence & Analytics)',
	},
	{
		school: 'University of Arizona',
		dates: 'Aug 2022 – May 2026',
		degree: 'B.S. in Computer Science; Minor in Business Administration',
	},
];

// Text copied from the PDFs in /public. Update both together.
const resumeConfig: Record<ResumeMode, ResumeVersion> = {
	swe: {
		pdfPath: assetPath('RESUME_APURBO_SWE_GRAD.pdf'),
		downloadName: 'Apurbo_Barua_SWE_Resume.pdf',
		subtitle: 'Software Engineer | MIS Graduate Student',
		experience: [
			{
				heading: 'Software Engineering Experience',
				entries: [
					{
						organization: 'University of Arizona, Eller Partnerships Office',
						dates: 'Jan 2026 – May 2026',
						title: 'Software Engineer, Immersion Learning Program (Client: PwC)',
						location: 'Tucson, AZ',
						bullets: [
							'Built a Python XGBoost model and REST API to flag engagements at risk of missing delivery dates, with SHAP explanations showing planners which factors drove each flag.',
							'Built a React and TypeScript workforce dashboard with Node.js and PostgreSQL, giving managers one view of staffing data from five enterprise systems.',
							'Integrated AWS Bedrock and Claude 3 Haiku to translate plain-English questions into live SQL, letting managers query staffing data through the dashboard.',
						],
					},
					{
						organization: 'My Behavior Bridge (Quanticore LLC)',
						dates: 'Aug 2025 – Dec 2025',
						title: 'Software Engineer Intern',
						location: 'Remote',
						bullets: [
							'Implemented GraphQL schemas, resolvers, and MongoDB services in a TypeScript mobile backend with Clerk access control, enabling admin workflows for users and content.',
							"Fixed ESLint and Linux build failures in GitHub Actions, restoring automated testing and deployment during the team's Agile sprint cycle.",
						],
					},
				],
			},
			{
				heading: 'Additional Experience',
				entries: [
					{
						organization: 'University of Arizona, Valley Fever Project',
						dates: 'Aug 2026 – Present',
						title: 'Graduate Research Assistant, Management Information Systems',
						location: 'Tucson, AZ',
						bullets: [
							'Built a Python and NumPy pipeline to turn 714,000 de-identified EHR notes (12.1 million sentences) into record-level symptom features with negation handling.',
							'Implemented latent class analysis from scratch and benchmarked clustering methods with scikit-learn, bootstrap resampling, and matched null controls, identifying documentation volume as a confounder.',
						],
					},
					{
						organization: 'University of Arizona, Eller Academic & Research Technologies Group',
						dates: 'Aug 2026 – Present',
						title: 'Graduate Research Assistant',
						location: 'Tucson, AZ',
						bullets: [
							'Provisioned Proxmox VMs and compared disk configurations with CrystalDiskMark, selecting a four-core EPYC VM with a single SCSI controller for migration testing.',
							'Built Elastic dashboards to track machine health and user distribution, helping the team spot inactive systems and where more capacity might be needed.',
							'Maintained lab servers and troubleshot SAL, Oracle, and remote desktop issues through Znuny, helping users regain access to instructional systems.',
						],
					},
				],
			},
		],
		projects: [
			{
				title: 'Pinkerton Family Dentistry Website',
				link: 'pinkertondds.com',
				href: 'https://pinkertondds.com',
				bullets: [
					'Shipped a 13-page practice website with React and TypeScript, HTML, CSS, Vite, and Tailwind CSS, replacing a locked template the practice could not maintain.',
					"Recovered the site's domain after a DNS outage, diagnosing with whois and dig and completing an EPP registrar transfer to Vercel.",
				],
			},
			{
				title: 'Delta Chi Alumni Portal',
				link: 'iamkimball.com',
				href: 'https://iamkimball.com',
				bullets: [
					'Launched an alumni networking platform with Django, PostgreSQL, and JavaScript, deployed to production on PythonAnywhere with role-based login over a directory of 1,000+ alumni records.',
					'Built admin workflows and a newsletter feature for member updates, designed the login page, and added Django tests before deployment.',
				],
			},
		],
		skills: [
			{ category: 'Programming Languages', items: ['Python', 'TypeScript', 'JavaScript', 'Java', 'SQL', 'HTML/CSS', 'PowerShell'] },
			{ category: 'Frameworks & Libraries', items: ['React', 'Node.js', 'FastAPI', 'Django', 'Bootstrap', 'Tailwind CSS', 'pandas', 'scikit-learn'] },
			{ category: 'Data & Storage', items: ['PostgreSQL', 'MongoDB', 'DynamoDB', 'Redis', 'NumPy', 'data pipelines'] },
			{ category: 'Cloud & DevOps', items: ['AWS (Lambda, API Gateway, Bedrock, SAM)', 'Docker', 'Kubernetes', 'Git', 'Linux', 'Vercel'] },
			{ category: 'Testing & Design', items: ['GitHub Actions', 'Django tests', 'REST APIs', 'GraphQL', 'role-based access', 'Agile/Scrum'] },
		],
	},
	mis: {
		pdfPath: assetPath('RESUME_APURBO_MIS_GRAD.pdf'),
		downloadName: 'Apurbo_Barua_MIS_Resume.pdf',
		subtitle: 'Data & Business Intelligence | MIS Graduate Student',
		experience: [
			{
				heading: 'Experience',
				entries: [
					{
						organization: 'University of Arizona, Valley Fever Project',
						dates: 'Aug 2026 – Present',
						title: 'Graduate Research Assistant, Management Information Systems',
						location: 'Tucson, AZ',
						bullets: [
							'Cleaned, segmented, and tagged 714,000 de-identified EHR notes (12.1 million sentences) in Python, creating record-level symptom datasets with negation handling.',
							'Tested six clustering methods against bootstrap samples and matched nulls, showing that documentation volume drove apparent symptom groups and shifting the analysis toward symptom timing.',
							'Compared symptom timelines for cocci and pneumonia, identifying a rise in night sweats, weight loss, and chest pain before cocci diagnosis and reporting the pattern to faculty.',
						],
					},
					{
						organization: 'University of Arizona, Zuckerman College of Public Health',
						dates: 'Jun 2026 – Aug 2026',
						title: 'Student Web Developer, Epidemiology & Biostatistics',
						location: 'Tucson, AZ',
						bullets: [
							'Reconciled metrics across five institutional reports in Excel and audited outcomes for 216 graduates, catching two figures that conflicted with source documents.',
							'Redesigned and published a department page with Drupal, Bootstrap, custom HTML/JavaScript, and a news section. The team reported 10% more views after launch.',
						],
					},
					{
						organization: 'University of Arizona, Eller Partnerships Office',
						dates: 'Jan 2026 – May 2026',
						title: 'Software Engineer, Immersion Learning Program (Client: PwC)',
						location: 'Tucson, AZ',
						bullets: [
							'Built a PostgreSQL-backed React/TypeScript dashboard with time-series capacity charts and gap heatmaps, giving planners one view of five enterprise systems.',
							'Built a Claude 3 Haiku assistant on AWS Bedrock to translate plain-English questions into live SQL, letting managers query workforce data directly.',
							'Trained an XGBoost model, explained its outputs with SHAP, and compared capacity scenarios with demand, surfacing engagement risk factors and staffing gaps.',
						],
					},
				],
			},
		],
		projects: [
			{
				title: 'Coupon Campaign Analysis',
				// No href: the repository is private, so a link would 404.
				link: 'github.com/ApurboBarua17/coupon-campaign-roi',
				bullets: [
					'Built a 30-campaign PostgreSQL scorecard from 2.6M transaction lines, tracking revenue, redemption, and targeting so promotions could be compared beyond raw sales.',
					"Used SQL and Power BI to show that $37 of Campaign 18's $38.87 weekly revenue gap existed before the promotion, leaving an observational $1.87 per targeted household per week.",
					'Audited targeting across 30 campaigns, finding top-quartile prior spenders overrepresented in every target pool and recommending a randomized holdout before budget changes.',
				],
			},
			{
				title: 'AgriSense',
				link: 'github.com/ApurboBarua17/agrisense',
				href: 'https://github.com/ApurboBarua17/agrisense',
				bullets: [
					'Integrated Prophet with the USDA NASS API to forecast crop prices three weeks ahead, providing sell-timing guidance alongside disease results.',
					'Routed jobs through Redis and stored outputs in PostgreSQL across five FastAPI services, bringing image analysis and market results into one workflow.',
				],
			},
			{
				title: 'ResellIQ',
				link: 'github.com/ApurboBarua17/resell-iq',
				href: 'https://github.com/ApurboBarua17/resell-iq',
				bullets: [
					'Combined eBay/Discogs comparables, median/quartile statistics, and an LLM to produce condition-adjusted asking-price recommendations with confidence labels.',
					'Built a React and FastAPI workflow with Redis caching, worker queues, and PostgreSQL history, letting users revisit prior price estimates.',
				],
			},
		],
		skills: [
			{ category: 'Programming Languages', items: ['Python', 'SQL', 'TypeScript', 'JavaScript'] },
			{ category: 'Data & Analysis', items: ['Excel', 'pandas', 'NumPy', 'SciPy', 'scikit-learn', 'difference-in-differences', 'clustering'] },
			{ category: 'Databases & Reporting', items: ['PostgreSQL', 'Power BI', 'Power Query', 'DAX', 'Redis'] },
			{ category: 'ML & AI', items: ['XGBoost', 'SHAP', 'Prophet', 'latent class analysis', 'k-means', 'DBSCAN', 'AWS Bedrock'] },
			{ category: 'Systems & Tools', items: ['Git', 'React', 'FastAPI', 'Django', 'GitHub Models'] },
		],
	},
};

export function ResumePage() {
	const [mode, setMode] = useState<ResumeMode>('swe');
	const config = resumeConfig[mode];

	return (
		<div className="min-h-screen pt-16">
			<section className="py-20 relative overflow-hidden">
				<div className="absolute inset-0 bg-gradient-to-br from-red-950/30 via-background to-red-900/20"></div>

				<div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
					<motion.div
						initial={{ opacity: 0, y: 30 }}
						animate={{ opacity: 1, y: 0 }}
						transition={{ duration: 0.8 }}
						className="text-center mb-16"
					>
						<h1 className="text-4xl sm:text-5xl lg:text-6xl font-bold mb-6">
							<span className="bg-gradient-to-r from-foreground via-red-400 to-red-600 bg-clip-text text-transparent">
								Resume
							</span>
						</h1>
						<p className="text-xl text-white max-w-3xl mx-auto leading-relaxed mb-8">
							Download my resume or read it below.
						</p>

						{/* Resume version toggle */}
						<div className="flex justify-center mb-8">
							<div className="inline-flex items-center glass-card border border-red-500/30 rounded-full p-1">
								<button
									onClick={() => setMode('swe')}
									className={`px-6 py-2.5 rounded-full text-sm font-semibold transition-all duration-300 ${
										mode === 'swe'
											? 'bg-gradient-to-r from-red-600 to-red-500 text-white shadow-lg shadow-red-500/25'
											: 'text-muted-foreground hover:text-white'
									}`}
								>
									Software Engineering
								</button>
								<button
									onClick={() => setMode('mis')}
									className={`px-6 py-2.5 rounded-full text-sm font-semibold transition-all duration-300 ${
										mode === 'mis'
											? 'bg-gradient-to-r from-red-600 to-red-500 text-white shadow-lg shadow-red-500/25'
											: 'text-muted-foreground hover:text-white'
									}`}
								>
									Data & MIS
								</button>
							</div>
						</div>

						<div className="flex flex-col sm:flex-row gap-4 justify-center">
							<Button
								asChild
								className="bg-gradient-to-r from-red-600 to-red-500 hover:from-red-700 hover:to-red-600 text-white px-8 py-3"
							>
								<a href={config.pdfPath} download={config.downloadName}>
									<Download className="mr-2 w-5 h-5" />
									Download {mode === 'swe' ? 'SWE' : 'MIS'} PDF
								</a>
							</Button>
							<Button
								asChild
								variant="outline"
								className="border-red-500 text-red-400 hover:bg-red-500/10 px-8 py-3"
							>
								<a href={config.pdfPath} target="_blank" rel="noopener noreferrer">
									<Eye className="mr-2 w-5 h-5" />
									View {mode === 'swe' ? 'SWE' : 'MIS'} PDF
								</a>
							</Button>
						</div>
					</motion.div>

					{/* Resume Content */}
					<AnimatePresence mode="wait">
						<motion.div
							key={mode}
							initial={{ opacity: 0, y: 30 }}
							animate={{ opacity: 1, y: 0 }}
							exit={{ opacity: 0, y: -20 }}
							transition={{ duration: 0.5 }}
							className="max-w-5xl mx-auto"
						>
							<Card className="glass-card border-red-500/20 p-10 sm:p-12 text-lg">
								{/* Header Section */}
								<div className="text-center mb-8">
									<h2 className="text-5xl font-bold mb-2 text-white">Apurbo Barua</h2>
									<p className="text-2xl text-red-400 font-medium mb-4">
										{config.subtitle}
									</p>

									<div className="flex flex-wrap justify-center gap-6 text-lg text-white">
										<div className="flex items-center gap-2">
											<Mail className="w-4 h-4" />
											<span>{links.email}</span>
										</div>
										<div className="flex items-center gap-2">
											<MapPin className="w-4 h-4" />
											<span>Tucson, AZ | Open to Remote & Relocation</span>
										</div>
										<div className="flex items-center gap-2">
											<Linkedin className="w-4 h-4" />
											<span>linkedin.com/in/apurbo-barua17</span>
										</div>
										<div className="flex items-center gap-2">
											<Github className="w-4 h-4" />
											<span>github.com/ApurboBarua17</span>
										</div>
									</div>
								</div>

								<div className="border-t border-red-500/20 pt-8">
									{/* Education */}
									<section className="mb-8">
										<h3 className="text-3xl font-bold text-red-400 mb-4">Education</h3>
										<div className="space-y-4">
											{education.map((item) => (
												<div key={item.degree} className="flex flex-col sm:flex-row sm:justify-between gap-1">
													<div>
														<h4 className="text-xl font-semibold text-white">{item.degree}</h4>
														<p className="text-lg text-white">{item.school}</p>
													</div>
													<span className="text-lg text-white whitespace-nowrap">{item.dates}</span>
												</div>
											))}
										</div>
									</section>

									{/* Experience */}
									{config.experience.map((group) => (
										<section key={group.heading} className="mb-8">
											<h3 className="text-3xl font-bold text-red-400 mb-4">{group.heading}</h3>
											<div className="space-y-6">
												{group.entries.map((entry) => (
													<div key={entry.organization}>
														<div className="flex flex-col sm:flex-row sm:justify-between gap-1 mb-2">
															<div>
																<h4 className="text-xl font-semibold text-white">{entry.title}</h4>
																<p className="text-lg text-red-300">{entry.organization} · {entry.location}</p>
															</div>
															<span className="text-lg text-white whitespace-nowrap">{entry.dates}</span>
														</div>
														<ul className="list-disc list-outside text-white text-lg space-y-1 ml-6">
															{entry.bullets.map((bullet) => (
																<li key={bullet}>{bullet}</li>
															))}
														</ul>
													</div>
												))}
											</div>
										</section>
									))}

									{/* Projects */}
									<section className="mb-8">
										<h3 className="text-3xl font-bold text-red-400 mb-4">Projects</h3>
										<div className="space-y-4">
											{config.projects.map((project) => (
												<div key={project.title}>
													<div className="flex flex-wrap items-baseline gap-x-3 mb-1">
														<h4 className="text-xl font-semibold text-white">{project.title}</h4>
														{project.href ? (
															<a href={project.href} target="_blank" rel="noopener noreferrer" className="text-sm text-red-300 hover:underline break-all">
																{project.link}
															</a>
														) : (
															<span className="text-sm text-red-300 break-all">{project.link}</span>
														)}
													</div>
													<ul className="list-disc list-outside text-white text-lg space-y-1 ml-6">
														{project.bullets.map((bullet, i) => (
															<li key={i}>{bullet}</li>
														))}
													</ul>
												</div>
											))}
										</div>
									</section>

									{/* Skills */}
									<section className="mb-8">
										<h3 className="text-3xl font-bold text-red-400 mb-4">Technical Skills</h3>
										<div className="space-y-4">
											{config.skills.map((skillGroup) => (
												<div key={skillGroup.category}>
													<h4 className="text-xl font-medium text-white mb-2">{skillGroup.category}</h4>
													<div className="flex flex-wrap gap-2">
														{skillGroup.items.map((skill) => (
															<Badge key={skill} variant="secondary" className="bg-red-500/10 text-red-400 border-red-500/30">
																{skill}
															</Badge>
														))}
													</div>
												</div>
											))}
										</div>
									</section>

									{/* Certifications */}
									<section>
										<h3 className="text-3xl font-bold text-red-400 mb-4">Certifications</h3>
										<ul className="list-disc list-outside text-white text-lg space-y-1 ml-6">
											<li>IBM Generative AI Engineering (Coursera, 2025)</li>
											<li>AWS Fundamentals (Coursera, 2025)</li>
										</ul>
									</section>
								</div>
							</Card>
						</motion.div>
					</AnimatePresence>
				</div>
			</section>
		</div>
	);
}