import { Link } from 'react-router-dom';
import { ArrowRight, ArrowUpRight, Mail } from 'lucide-react';
import { Picture } from '../components/Picture';
import { ProjectGrid } from '../components/ProjectGrid';
import { Heading, LitText } from '../components/Reveal';
import { Title } from '../components/Title';
import { availability, certificates, summary } from '../data/profile';
import { featuredProjects } from '../data/projects';
import { assetPath } from '../utils/assetPath';

const current = [
  {
    title: 'Graduate student',
    text: 'M.S. in Management Information Systems, Business Intelligence & Analytics, at the Eller College of Management. Graduating December 2027.',
    to: '/resume',
    link: 'See my resume',
  },
  {
    title: 'Valley Fever research',
    text: 'As a graduate research assistant, I turn de-identified clinical notes into data that can be used to compare Valley Fever with pneumonia.',
    to: '/experience',
    link: 'See my experience',
  },
  {
    title: 'Eller Academic & Research Technologies',
    text: 'As a graduate research assistant, I help run the servers and virtual machines behind instructional computing at Eller.',
    to: '/experience',
    link: 'See my experience',
  },
];

export function HomePage() {
  return (
    <>
      <section className="hero wrap relative flex min-h-svh flex-col items-center justify-center pb-28 pt-24 text-center" data-shot>
        <Title className="hero-name" stacked>
          Apurbo Barua
        </Title>
        <div className="hush mt-6 max-w-[35rem] md:mt-8">
          <p className="text-lg font-medium md:text-[1.375rem]">Software Engineer and Graduate Researcher</p>
          <p className="mt-3 leading-relaxed [text-wrap:balance] md:text-lg md:leading-relaxed">I build web applications and data pipelines, and I research Valley Fever using clinical notes.</p>
          <div className="mt-7 flex justify-center gap-3 sm:gap-4">
            <Link to="/portfolio" className="button max-sm:flex-1 max-sm:gap-2 max-sm:px-2 max-sm:text-[0.9688rem]">
              View My Work
              <ArrowRight size={18} aria-hidden="true" />
            </Link>
            <Link to="/contact" className="button-quiet max-sm:flex-1 max-sm:gap-2 max-sm:px-2 max-sm:text-[0.9688rem]">
              <Mail size={18} aria-hidden="true" />
              Get In Touch
            </Link>
          </div>
        </div>
        <p className="hint" aria-hidden="true">
          Scroll to build
          <i />
        </p>
      </section>

      <section className="wrap part" data-shot>
        <div className="grid items-center gap-8 md:grid-cols-[230px_1fr] md:gap-12 lg:grid-cols-[290px_1fr] lg:gap-16">
          <Picture src={assetPath('apurbo.webp')} alt="Apurbo Barua" width={1060} height={1325} frame="portrait aspect-[4/5] w-[190px] rounded-xl md:w-full" className="object-cover" />
          <div>
            <LitText className="summary">{summary}</LitText>
            <p className="mt-6 text-lg text-dim">
              {availability.headline}. {availability.detail}
            </p>
          </div>
        </div>
      </section>

      <section className="wrap part" data-shot>
        <Heading>What I'm Doing Now</Heading>
        <ul className="mt-8 grid gap-5 lg:grid-cols-3 lg:gap-6">
          {current.map((item) => (
            <li key={item.title} className="panel flex flex-col">
              <h3 className="subheading">{item.title}</h3>
              <p className="mb-5 mt-3 text-dim">{item.text}</p>
              <Link to={item.to} className="link mt-auto self-start">
                {item.link}
              </Link>
            </li>
          ))}
        </ul>
      </section>

      <section className="wrap part" data-shot>
        <div className="mb-8 flex flex-wrap items-end justify-between gap-6">
          <Heading>Featured Projects</Heading>
          <Link to="/portfolio" className="button-quiet">
            See More Projects
            <ArrowRight size={18} aria-hidden="true" />
          </Link>
        </div>
        <ProjectGrid projects={featuredProjects} big />
      </section>

      <section className="wrap part" data-shot>
        <Heading>Professional Certificates</Heading>
        <p className="mt-3 text-lg text-dim">Courses and specializations completed on Coursera</p>
        <ul className="mt-8 grid gap-5 lg:grid-cols-3 lg:gap-6">
          {certificates.map((cert) => (
            <li key={cert.credentialId} className="panel flex flex-col">
              <h3 className="subheading">{cert.title}</h3>
              <p className="mt-3">{cert.issuer}</p>
              <p className="text-dim">
                {cert.kind}, {cert.date}
              </p>
              <p className="mb-5 text-dim">Credential ID: {cert.credentialId}</p>
              <a href={cert.link} target="_blank" rel="noopener noreferrer" className="link mt-auto self-start" aria-label={`Verify on Coursera, ${cert.title}`}>
                Verify on Coursera
                <ArrowUpRight size={16} aria-hidden="true" />
              </a>
            </li>
          ))}
        </ul>
      </section>
    </>
  );
}
