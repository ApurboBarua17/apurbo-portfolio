import { useEffect, useState } from 'react';
import { Heading, Rise, Rule } from '../components/Reveal';
import { Title } from '../components/Title';
import { world } from '../world/world';

// In the same order as the floors of the tower behind the page, top first.
const skillCategories = [
  {
    title: 'Programming Languages',
    skills: ['Python', 'Java', 'TypeScript', 'JavaScript', 'SQL', 'PowerShell', 'C', 'R', 'MATLAB']
  },
  {
    title: 'Backend & APIs',
    skills: ['Node.js', 'Express.js', 'FastAPI', 'Django', 'REST APIs', 'GraphQL', 'Microservices']
  },
  {
    title: 'Frontend',
    skills: ['React', 'React Native', 'Streamlit', 'Vite', 'Expo', 'HTML', 'CSS', 'Tailwind CSS', 'Bootstrap']
  },
  {
    title: 'Data & Analytics',
    skills: ['Power BI', 'Power Query', 'DAX', 'Excel', 'pandas', 'NumPy', 'SciPy', 'Difference-in-Differences', 'Clustering', 'Data Pipelines', 'Jupyter']
  },
  {
    title: 'Machine Learning & AI',
    skills: ['scikit-learn', 'XGBoost', 'SHAP', 'Prophet', 'Latent Class Analysis', 'PyTorch', 'TensorFlow', 'Hugging Face', 'LangChain', 'RAG', 'AWS Bedrock', 'GitHub Models']
  },
  {
    title: 'Databases & Cloud',
    skills: ['PostgreSQL', 'MongoDB', 'DynamoDB', 'Redis', 'AWS (Lambda, API Gateway, EC2, S3, SAM, IAM)', 'Azure', 'Firebase']
  },
  {
    title: 'DevOps & Systems',
    skills: ['Docker', 'Kubernetes', 'KEDA', 'Git', 'GitHub Actions (CI/CD)', 'Linux/Unix', 'Agile/Scrum', 'CloudWatch', 'Windows Server', 'Virtual Machines', 'Vercel']
  }
];

const awards = [
  {
    title: 'Global Wildcat Scholarship',
    description: 'Merit-based scholarship'
  },
  {
    title: "Dean's List (3x)",
    description: 'Three consecutive semesters'
  },
  {
    title: 'Academic Distinction',
    description: 'Awarded for a full academic year'
  },
  {
    title: 'Honorable Mention',
    description: 'University of Arizona academic honor'
  },
  {
    title: "Dean's List with Distinction",
    description: 'University of Arizona academic honor'
  }
];

export function SkillsPage() {
  const [open, setOpen] = useState(0);
  useEffect(() => world.focus(open), [open]);

  return (
    <>
      <section className="side side-top" data-shot>
        <div className="wrap flex min-h-svh flex-col pt-32 max-lg:!pb-20 lg:justify-center lg:pb-20 lg:pt-28">
          <Title className="title-long">Skills</Title>
          <p className="lead mt-4 max-w-lg">Languages, frameworks and tools I have used in jobs, research, coursework and projects.</p>
          <div className="panel mt-8 w-full !py-2 max-lg:mt-[52svh] lg:max-w-[min(590px,46vw)] lg:!px-6" data-solid>
            {skillCategories.map((group, i) => {
              const active = open === i;
              return (
                <div key={group.title} className="border-b border-line last:border-b-0">
                  <h2>
                    <button type="button" id={`skill-${i}`} aria-expanded={active} aria-controls={`skills-${i}`} className="skill-row" onClick={() => setOpen(i)}>
                      <i className="seam" aria-hidden="true" />
                      {group.title}
                    </button>
                  </h2>
                  <div id={`skills-${i}`} role="region" aria-labelledby={`skill-${i}`} className={`skill-body ${active ? 'is-open' : ''}`}>
                    <p className="overflow-hidden">
                      <span className="block pb-5 pl-[46px] leading-relaxed md:text-lg">{group.skills.join(', ')}</span>
                    </p>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      <section className="side" data-shot>
        <div className="wrap flex min-h-svh pt-24 lg:items-center lg:py-28">
          <div className="w-full lg:max-w-[620px]">
            <Heading>Academic Honors</Heading>
            <p className="lead mt-4 text-dim">Received during my undergraduate degree at the University of Arizona</p>
            <ul className="mt-9">
              {awards.map((award, i) => (
                <li key={award.title}>
                  <Rule wait={i * 0.1} />
                  <Rise className="py-5" wait={i * 0.06}>
                    <h3 className="subheading">{award.title}</h3>
                    <p className="mt-1 text-dim">{award.description}</p>
                  </Rise>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </section>
    </>
  );
}
