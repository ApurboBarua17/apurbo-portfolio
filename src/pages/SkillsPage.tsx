import { useEffect, useState } from 'react';
import { Ground } from '../components/Ground';
import { Title } from '../components/Title';
import { world } from '../world/world';

// In the same order as the layers of the block in the world, top first.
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
      <section className="hero wrap flex min-h-svh flex-col pb-16 pt-28 lg:justify-center lg:pb-32 lg:pt-20">
        <Title className="title-long">Skills</Title>
        <p className="lead mt-4 max-w-lg">Languages, frameworks and tools I have used in jobs, research, coursework and projects.</p>
        <div className="mt-[54svh] w-full rounded-2xl border border-line bg-night/85 px-5 lg:mt-6 lg:max-w-[min(600px,46vw)] lg:rounded-none lg:border-x-0 lg:border-b-0 lg:bg-transparent lg:px-0" data-solid>
          {skillCategories.map((group, i) => {
            const active = open === i;
            return (
              <div key={group.title} className="border-b border-line last:max-lg:border-b-0">
                <h2>
                  <button type="button" id={`skill-${i}`} aria-expanded={active} aria-controls={`skills-${i}`} className="skill-row" onClick={() => setOpen(i)}>
                    <i className="seam" aria-hidden="true" />
                    {group.title}
                  </button>
                </h2>
                <div id={`skills-${i}`} role="region" aria-labelledby={`skill-${i}`} className={`skill-body ${active ? 'is-open' : ''}`}>
                  <p className="overflow-hidden">
                    <span className="block pb-5 pl-10 text-lg leading-relaxed">{group.skills.join(', ')}</span>
                  </p>
                </div>
              </div>
            );
          })}
        </div>
      </section>

      <Ground className="pb-24 pt-16 md:pb-32 md:pt-20">
        <h2 className="heading">Academic Honors</h2>
        <p className="lead mt-4 text-dim">Received during my undergraduate degree at the University of Arizona</p>
        <ul className="mt-10 border-t border-line">
          {awards.map((award) => (
            <li key={award.title} className="grid gap-x-10 gap-y-1 border-b border-line py-6 md:grid-cols-2 md:items-baseline">
              <h3 className="subheading">{award.title}</h3>
              <p className="text-dim">{award.description}</p>
            </li>
          ))}
        </ul>
      </Ground>
    </>
  );
}
