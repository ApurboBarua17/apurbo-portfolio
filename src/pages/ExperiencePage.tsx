import { useEffect } from 'react';
import { Ground } from '../components/Ground';
import { Title } from '../components/Title';
import { earlierRoles, roles } from '../data/profile';
import { useSteps } from '../hooks/useSteps';
import { world } from '../world/world';

export function ExperiencePage() {
  const [ref, step] = useSteps<HTMLDivElement>();
  // The newest role comes first on the page and has the top floors of the tower.
  useEffect(() => world.focus(step === null ? null : roles.length - 1 - step, true), [step]);

  return (
    <>
      <section className="wrap flex min-h-svh flex-col pb-[46svh] pt-32 lg:justify-center lg:pb-24">
        <div className="veil">
          <Title className="title-long">Experience</Title>
          <p className="lead mt-6 max-w-md">Research, software engineering and systems work, most recent first.</p>
        </div>
      </section>

      <div ref={ref} className="wrap">
        {roles.map((role, i) => (
          <article key={role.organization} data-step={i} className="flex min-h-svh items-center pb-[60svh] lg:min-h-[92svh] lg:pb-16">
            <div className="panel w-full lg:max-w-[580px]" data-solid>
              <p className={`tabular-nums ${role.current ? 'font-semibold text-volt' : 'text-dim'}`}>{role.dates}</p>
              <h2 className="mt-3 font-display text-3xl font-semibold leading-[1.08] tracking-tight">{role.title}</h2>
              <p className="mt-3">
                {role.organization}
                <br />
                <span className="text-dim">{role.location}</span>
              </p>
              <p className="mt-5 border-t border-line pt-5">{role.summary}</p>
              <ul className="mt-4 list-disc space-y-2.5 pl-5 text-dim marker:text-volt">
                {role.highlights.map((h) => (
                  <li key={h}>{h}</li>
                ))}
              </ul>
            </div>
          </article>
        ))}
      </div>

      <Ground className="pb-24 pt-16 md:pb-32 md:pt-20">
        <h2 className="heading">Earlier Roles</h2>
        <ul className="mt-10 border-t border-line">
          {earlierRoles.map((role) => (
            <li key={role.title} className="grid gap-x-10 gap-y-2 border-b border-line py-7 md:grid-cols-[1fr_1.2fr_11rem]">
              <div>
                <h3 className="subheading">{role.title}</h3>
                <p className="mt-1.5 text-dim">{role.organization}</p>
              </div>
              <p className="text-dim">{role.summary}</p>
              <p className="whitespace-nowrap tabular-nums md:text-right">{role.dates}</p>
            </li>
          ))}
        </ul>
      </Ground>
    </>
  );
}
