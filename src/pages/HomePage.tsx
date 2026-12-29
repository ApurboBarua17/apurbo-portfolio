import { Link } from 'react-router-dom';
import { ArrowRight, ArrowUpRight, Mail } from 'lucide-react';
import { Ground } from '../components/Ground';
import { Picture } from '../components/Picture';
import { ProjectCard } from '../components/ProjectCard';
import { availability, certificates } from '../data/profile';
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

/** The name. The letters rise into place once. */
function Name() {
  let n = 0;
  return (
    <h1 className="title hero-name" aria-label="Apurbo Barua">
      {['Apurbo', 'Barua'].map((word) => (
        <span key={word} aria-hidden="true" className="block whitespace-nowrap">
          {[...word].map((letter, i) => (
            <span key={i} className="letter" style={{ animationDelay: `${80 + n++ * 34}ms` }}>
              {letter}
            </span>
          ))}
        </span>
      ))}
    </h1>
  );
}

export function HomePage() {
  return (
    <>
      <section className="hero wrap flex min-h-svh flex-col pb-[50svh] pt-24 lg:justify-center lg:pb-24 lg:pt-32">
        <div className="veil [--fade:7rem] [--tail:1.5rem]">
          <Name />
          <p className="mt-5 max-w-xl font-display text-xl font-semibold leading-snug md:text-2xl lg:mt-7 lg:max-w-[24rem] xl:max-w-xl">Software Engineer and Graduate Researcher</p>
          <p className="mt-3 max-w-[31rem] text-base leading-normal md:text-lg md:leading-relaxed">
            I build web applications and data pipelines, and I research Valley Fever using clinical notes. I have a computer science
            degree and am now studying business intelligence and analytics.
          </p>
          <p className="mt-4 flex items-baseline gap-3 font-semibold leading-normal lg:mt-5">
            <i aria-hidden="true" className="h-2.5 w-2.5 shrink-0 rounded-[2px] bg-volt shadow-[0_0_14px_2px_rgb(255_203_102_/_0.8)]" />
            <span>
              {availability.headline}.<span className="block">{availability.detail}</span>
            </span>
          </p>
          <div className="mt-5 flex flex-wrap gap-3 sm:gap-4 lg:mt-7">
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
      </section>

      <Ground className="pb-24 pt-16 md:pb-32 md:pt-24">
        <div className="grid items-center gap-10 md:grid-cols-[minmax(0,400px)_1fr] md:gap-16">
          <Picture
            src={assetPath('apurbo.webp')}
            alt="Apurbo Barua"
            width={1060}
            height={1325}
            frame="aspect-[4/5] w-full max-w-[400px] rounded-[24px] ring-1 ring-white/40 shadow-[0_8px_0_#4d0ad4]"
            className="object-cover"
          />
          <div>
            <h2 className="heading">Roles I'm seeking</h2>
            <ul className="mt-7 grid gap-x-10 border-t border-line sm:grid-cols-2">
              {availability.roles.map((role) => (
                <li key={role} className="border-b border-line py-4 text-lg font-medium md:text-xl">
                  {role}
                </li>
              ))}
            </ul>
          </div>
        </div>

        <div className="mt-24 md:mt-32">
          <h2 className="heading">What I'm Doing Now</h2>
          <ul className="mt-10 border-t border-line">
            {current.map((item) => (
              <li key={item.title} className="grid gap-x-10 gap-y-3 border-b border-line py-7 md:grid-cols-[1fr_1.35fr_10rem] md:items-baseline">
                <h3 className="subheading">{item.title}</h3>
                <p className="max-w-[34rem] text-dim">{item.text}</p>
                <Link to={item.to} className="link justify-self-start md:justify-self-end">
                  {item.link}
                </Link>
              </li>
            ))}
          </ul>
        </div>

        <div className="mt-24 md:mt-32">
          <div className="flex flex-wrap items-end justify-between gap-6">
            <h2 className="heading">Featured Projects</h2>
            <Link to="/portfolio" className="link">
              See More Projects
              <ArrowRight size={18} aria-hidden="true" />
            </Link>
          </div>
          <ul className="mt-10 grid gap-x-7 gap-y-9 md:grid-cols-2">
            {featuredProjects.map((project) => (
              <li key={project.id}>
                <ProjectCard project={project} large />
              </li>
            ))}
          </ul>
        </div>

        <div className="mt-24 md:mt-32">
          <h2 className="heading">Professional Certificates</h2>
          <p className="lead mt-4 text-dim">Courses and specializations completed on Coursera</p>
          <ul className="mt-10 border-t border-line">
            {certificates.map((cert) => (
              <li key={cert.credentialId} className="grid gap-x-10 gap-y-1 border-b border-line py-6 md:grid-cols-[1.4fr_1fr_auto] md:items-baseline">
                <div>
                  <h3 className="subheading">{cert.title}</h3>
                  <p className="mt-1 text-dim">{cert.issuer}</p>
                </div>
                <p className="text-dim">
                  {cert.kind}, {cert.date}
                  <br />
                  Credential ID: {cert.credentialId}
                </p>
                <a href={cert.link} target="_blank" rel="noopener noreferrer" className="link mt-2 justify-self-start">
                  Verify on Coursera
                  <ArrowUpRight size={16} aria-hidden="true" />
                </a>
              </li>
            ))}
          </ul>
        </div>
      </Ground>
    </>
  );
}
