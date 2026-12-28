import { useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { Download, Eye } from 'lucide-react';
import { Title } from '../components/Title';
import { links } from '../data/profile';
import { assetPath } from '../utils/assetPath';
import { world } from '../world/world';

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

const versions: { mode: ResumeMode; label: string }[] = [
	{ mode: 'swe', label: 'Software Engineering' },
	{ mode: 'mis', label: 'Data & MIS' },
];

function Section({ title, children }: { title: string; children: React.ReactNode }) {
	return (
		<section className="grid gap-x-10 gap-y-5 border-t border-[#cfc3ea] py-8 lg:grid-cols-[210px_1fr]">
			<h3 className="font-display text-xl font-semibold leading-tight tracking-tight">{title}</h3>
			<div className="space-y-7">{children}</div>
		</section>
	);
}

function Bullets({ items }: { items: string[] }) {
	return (
		<ul className="mt-2.5 list-disc space-y-1.5 pl-5 marker:text-[#8f77cf]">
			{items.map((item) => (
				<li key={item}>{item}</li>
			))}
		</ul>
	);
}

export function ResumePage() {
	const [mode, setMode] = useState<ResumeMode>('swe');
	const config = resumeConfig[mode];
	const short = mode.toUpperCase();

	useEffect(() => world.show(`resume-${mode}`), [mode]);

	return (
		<>
			<section className="wrap flex min-h-svh flex-col justify-start pb-[48svh] pt-28 lg:justify-center lg:pb-32">
				<Title>Resume</Title>
				<p className="lead mt-6 max-w-md">Two versions. Pick one, then download it or read it below.</p>
				<div className="mt-8 flex flex-wrap gap-2" role="group" aria-label="Resume version">
					{versions.map((v) => (
						<button key={v.mode} type="button" className="pill bg-night/60" aria-pressed={mode === v.mode} onClick={() => setMode(v.mode)}>
							{v.label}
						</button>
					))}
				</div>
				<div className="mt-6 flex flex-wrap gap-4">
					<a href={config.pdfPath} download={config.downloadName} className="button">
						<Download size={18} aria-hidden="true" />
						Download {short} PDF
					</a>
					<a href={config.pdfPath} target="_blank" rel="noopener noreferrer" className="button-dark">
						<Eye size={18} aria-hidden="true" />
						View {short} PDF
					</a>
				</div>
			</section>

			<div className="wrap max-w-[1080px] pb-24" data-solid>
				<AnimatePresence mode="wait" initial={false}>
					<motion.article
						key={mode}
						initial={{ opacity: 0, y: 60, rotate: 1 }}
						animate={{ opacity: 1, y: 0, rotate: 0 }}
						exit={{ opacity: 0, y: -40, rotate: -1 }}
						transition={{ duration: 0.4, ease: [0.22, 1, 0.36, 1] }}
						className="rounded-2xl bg-[#f3eefe] p-6 text-[#2a1d47] shadow-2xl shadow-black/50 sm:p-10 lg:p-14"
					>
						<header className="pb-9">
							<h2 className="font-display text-4xl font-semibold tracking-tight text-[#160b2b] sm:text-5xl">Apurbo Barua</h2>
							<p className="mt-2 text-lg font-medium text-[#5b3fa3]">{config.subtitle}</p>
							<ul className="mt-5 flex flex-wrap gap-x-7 gap-y-1.5">
								<li>Tucson, AZ | Open to Remote & Relocation</li>
								<li>
									<a className="underline decoration-[#b9a4e6] underline-offset-4 hover:decoration-[#5b3fa3]" href={`mailto:${links.email}`}>
										{links.email}
									</a>
								</li>
								<li>
									<a className="underline decoration-[#b9a4e6] underline-offset-4 hover:decoration-[#5b3fa3]" href={links.linkedin} target="_blank" rel="noopener noreferrer">
										linkedin.com/in/apurbo-barua17
									</a>
								</li>
								<li>
									<a className="underline decoration-[#b9a4e6] underline-offset-4 hover:decoration-[#5b3fa3]" href={links.github} target="_blank" rel="noopener noreferrer">
										github.com/ApurboBarua17
									</a>
								</li>
							</ul>
						</header>

						<Section title="Education">
							{education.map((item) => (
								<div key={item.degree} className="flex flex-col justify-between gap-x-6 sm:flex-row">
									<div>
										<h4 className="font-semibold text-[#160b2b]">{item.degree}</h4>
										<p>{item.school}</p>
									</div>
									<span className="shrink-0 tabular-nums">{item.dates}</span>
								</div>
							))}
						</Section>

						{config.experience.map((group) => (
							<Section key={group.heading} title={group.heading}>
								{group.entries.map((entry) => (
									<div key={entry.organization}>
										<div className="flex flex-col justify-between gap-x-6 sm:flex-row">
											<div>
												<h4 className="font-semibold text-[#160b2b]">{entry.title}</h4>
												<p>
													{entry.organization}, {entry.location}
												</p>
											</div>
											<span className="shrink-0 tabular-nums">{entry.dates}</span>
										</div>
										<Bullets items={entry.bullets} />
									</div>
								))}
							</Section>
						))}

						<Section title="Projects">
							{config.projects.map((project) => (
								<div key={project.title}>
									<div className="flex flex-wrap items-baseline justify-between gap-x-6">
										<h4 className="font-semibold text-[#160b2b]">{project.title}</h4>
										{project.href ? (
											<a href={project.href} target="_blank" rel="noopener noreferrer" className="break-all underline decoration-[#b9a4e6] underline-offset-4 hover:decoration-[#5b3fa3]">
												{project.link}
											</a>
										) : (
											<span className="break-all">{project.link}</span>
										)}
									</div>
									<Bullets items={project.bullets} />
								</div>
							))}
						</Section>

						<Section title="Technical Skills">
							<dl className="space-y-3">
								{config.skills.map((group) => (
									<div key={group.category}>
										<dt className="font-semibold text-[#160b2b]">{group.category}</dt>
										<dd>{group.items.join(', ')}</dd>
									</div>
								))}
							</dl>
						</Section>

						<Section title="Certifications">
							<ul className="space-y-1.5">
								<li>IBM Generative AI Engineering (Coursera, 2025)</li>
								<li>AWS Fundamentals (Coursera, 2025)</li>
							</ul>
						</Section>
					</motion.article>
				</AnimatePresence>
			</div>
		</>
	);
}
