import { Link } from 'react-router-dom';
import { ArrowRight, ArrowUpRight, Mail } from 'lucide-react';
import { Picture } from '../components/Picture';
import { ProjectStack } from '../components/ProjectStack';
import { Heading, LitText, Rise, Rule } from '../components/Reveal';
import { Title } from '../components/Title';
import { availability, certificates, summary } from '../data/profile';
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

      <section className="side" data-shot>
        <div className="wrap flex min-h-svh pt-24 lg:items-center lg:py-28">
          <div className="grid items-center gap-8 md:grid-cols-[230px_1fr] md:gap-12 lg:max-w-[760px]">
            <Rise>
              <Picture src={assetPath('apurbo.webp')} alt="Apurbo Barua" width={1060} height={1325} frame="portrait aspect-[4/5] w-[190px] rounded-xl md:w-full" className="object-cover" />
            </Rise>
            <div>
              <LitText className="summary">{summary}</LitText>
              <Rise className="mt-5">
                <p className="text-lg text-dim">
                  {availability.headline}. {availability.detail}
                </p>
              </Rise>
            </div>
          </div>
        </div>
      </section>

      <section className="side" data-shot>
        <div className="wrap flex min-h-svh pt-24 lg:items-center lg:py-28">
          <div className="w-full lg:max-w-[620px]">
            <Heading>What I'm Doing Now</Heading>
            <ul className="mt-9">
              {current.map((item, i) => (
                <li key={item.title}>
                  <Rule wait={i * 0.12} />
                  <Rise className="py-6" wait={i * 0.08}>
                    <h3 className="subheading">{item.title}</h3>
                    <p className="mt-2 max-w-[34rem] text-dim">{item.text}</p>
                    <Link to={item.to} className="link mt-3">
                      {item.link}
                    </Link>
                  </Rise>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </section>

      <section className="relative" data-shot>
        <div className="wrap py-28 md:py-36">
          <div className="mb-10 flex flex-wrap items-end justify-between gap-6">
            <Heading>Featured Projects</Heading>
            <Link to="/portfolio" className="button button-quiet">
              See More Projects
              <ArrowRight size={18} aria-hidden="true" />
            </Link>
          </div>
          <ProjectStack />
        </div>
      </section>

      <section className="side" data-shot>
        <div className="wrap flex min-h-svh pt-24 lg:items-center lg:py-28">
          <div className="w-full lg:max-w-[620px]">
            <Heading>Professional Certificates</Heading>
            <p className="lead mt-4 text-dim">Courses and specializations completed on Coursera</p>
            <ul className="mt-9">
              {certificates.map((cert, i) => (
                <li key={cert.credentialId}>
                  <Rule wait={i * 0.12} />
                  <Rise className="flex flex-wrap items-end justify-between gap-x-8 gap-y-3 py-6" wait={i * 0.08}>
                    <div>
                      <h3 className="subheading">{cert.title}</h3>
                      <p className="mt-1.5">{cert.issuer}</p>
                      <p className="text-dim">
                        {cert.kind}, {cert.date}
                      </p>
                      <p className="text-dim">Credential ID: {cert.credentialId}</p>
                    </div>
                    <a href={cert.link} target="_blank" rel="noopener noreferrer" className="link">
                      Verify on Coursera
                      <ArrowUpRight size={16} aria-hidden="true" />
                    </a>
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
