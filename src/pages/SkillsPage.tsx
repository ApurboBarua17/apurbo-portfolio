import { useEffect, useState } from 'react';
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
  // Pointing at a row slides its floor out of the tower.
  const [row, setRow] = useState(0);
  useEffect(() => world.focus(row), [row]);

  return (
    <>
      <section className="side" data-shot>
        <div className="wrap pt-28 lg:pt-32">
          <Title className="title-long">Skills</Title>
          <p className="lead mt-3 lg:max-w-[min(770px,58vw)]">Languages, frameworks and tools from jobs, research, coursework and projects.</p>
          <dl className="panel mt-7 !py-2 max-lg:mt-[34svh] lg:max-w-[min(770px,58vw)]" data-solid>
            {skillCategories.map((group, i) => (
              <div key={group.title} className={`skill ${row === i ? 'is-on' : ''}`} onPointerEnter={() => setRow(i)}>
                <dt>
                  <i className="seam" aria-hidden="true" />
                  {group.title}
                </dt>
                <dd>{group.skills.join(', ')}</dd>
              </div>
            ))}
          </dl>
        </div>
      </section>

      <section className="wrap part" data-shot>
        <div className="panel" data-solid>
          <h2 className="panel-title">Academic Honors</h2>
          <p className="mt-2 text-dim">Received during my undergraduate degree at the University of Arizona</p>
          <ul className="mt-7 grid gap-x-8 gap-y-6 sm:grid-cols-2 lg:grid-cols-5">
            {awards.map((award) => (
              <li key={award.title}>
                <h3 className="font-semibold">{award.title}</h3>
                <p className="mt-1 text-dim">{award.description}</p>
              </li>
            ))}
          </ul>
        </div>
      </section>
    </>
  );
}
