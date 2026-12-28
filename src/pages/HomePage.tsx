import { useEffect, useRef } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, ArrowUpRight, Mail } from 'lucide-react';
import { BlockImage } from '../components/BlockImage';
import { Ground } from '../components/Ground';
import { ProjectLinks } from '../components/ProjectLinks';
import { availability, certificates } from '../data/profile';
import { featuredProjects } from '../data/projects';
import { useCalm } from '../hooks/useCalm';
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

/** The name. Letters drop in, then stretch wider near the pointer. */
function Name() {
  const ref = useRef<HTMLHeadingElement>(null);
  const [calm] = useCalm();

  useEffect(() => {
    if (calm || !window.matchMedia('(hover: hover)').matches) return;
    const letters = [...ref.current!.querySelectorAll<HTMLElement>('.letter')];
    let frame = 0;
    const move = (e: PointerEvent) => {
      cancelAnimationFrame(frame);
      frame = requestAnimationFrame(() => {
        if (window.scrollY > window.innerHeight) return;
        const boxes = letters.map((l) => l.getBoundingClientRect());
        letters.forEach((l, i) => {
          const d = Math.hypot(e.clientX - boxes[i].left - boxes[i].width / 2, (e.clientY - boxes[i].top - boxes[i].height / 2) * 1.2);
          const near = Math.max(0, 1 - d / 260);
          l.style.fontStretch = `${Math.round(112 + near * near * 38)}%`;
          l.style.fontWeight = `${Math.round(500 + near * near * 200)}`;
        });
      });
    };
    window.addEventListener('pointermove', move, { passive: true });
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener('pointermove', move);
      letters.forEach((l) => l.removeAttribute('style'));
    };
  }, [calm]);

  let n = 0;
  return (
    <h1 ref={ref} className={`title hero-name ${calm ? '' : 'title-drop'}`} aria-label="Apurbo Barua">
      {['Apurbo', 'Barua'].map((word) => (
        <span key={word} aria-hidden="true" className="block whitespace-nowrap">
          {[...word].map((letter, i) => (
            <span key={i} className="letter" style={{ animationDelay: `${150 + n++ * 55}ms` }}>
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
      <section className="hero wrap flex min-h-svh flex-col pb-[42svh] pt-24 lg:justify-center lg:pb-32">
        <Name />
        <p className="mt-6 max-w-xl font-display text-xl font-medium leading-snug md:text-2xl">Software Engineer and Graduate Researcher</p>
        <p className="mt-3 max-w-[30rem] leading-relaxed md:text-lg">
          I build web applications and data pipelines, and I research Valley Fever using clinical notes. I have a computer science
          degree and am now studying business intelligence and analytics.
        </p>
        <p className="mt-5 flex items-baseline gap-3 font-medium">
          <i aria-hidden="true" className="h-2.5 w-2.5 shrink-0 bg-volt" />
          <span>
            {availability.headline}. {availability.detail}
          </span>
        </p>
        <div className="mt-7 flex flex-wrap gap-4">
          <Link to="/portfolio" className="button">
            View My Work
            <ArrowRight size={18} aria-hidden="true" />
          </Link>
          <Link to="/contact" className="button-dark">
            <Mail size={18} aria-hidden="true" />
            Get In Touch
          </Link>
        </div>
      </section>

      <Ground className="pb-24 pt-16 md:pb-32 md:pt-24">
        <div className="grid items-center gap-10 md:grid-cols-[minmax(0,340px)_1fr] md:gap-16">
          <BlockImage
            src={assetPath('apurbo.webp')}
            alt="Apurbo Barua"
            columns={8}
            rows={8}
            width={480}
            height={480}
            frame="aspect-square w-full max-w-[340px] rounded-2xl"
            className="h-full w-full object-cover"
          />
          <div>
            <h2 className="heading">Roles I'm seeking</h2>
            <ul className="mt-7 grid gap-x-10 border-t border-line sm:grid-cols-2">
              {availability.roles.map((role) => (
                <li key={role} className="border-b border-line py-3.5 text-lg md:text-xl">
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
              <li key={item.title} className="grid gap-x-10 gap-y-3 border-b border-line py-7 md:grid-cols-[1fr_1.35fr_auto] md:items-baseline">
                <h3 className="subheading">{item.title}</h3>
                <p className="max-w-[34rem] text-dim">{item.text}</p>
                <Link to={item.to} className="link justify-self-start">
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
          <ul className="mt-10 grid gap-x-8 gap-y-14 md:grid-cols-2">
            {featuredProjects.map((project) => (
              <li key={project.id}>
                <BlockImage
                  src={project.image}
                  alt={project.imageAlt}
                  loading="lazy"
                  frame="aspect-[16/10] rounded-2xl border border-line"
                  className="h-full w-full object-cover object-top"
                />
                <h3 className="subheading mt-5">{project.title}</h3>
                <p className="mt-2 text-dim">{project.description}</p>
                <p className="mt-3 text-[0.9375rem]">{project.tech.join(', ')}</p>
                <ProjectLinks project={project} />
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
