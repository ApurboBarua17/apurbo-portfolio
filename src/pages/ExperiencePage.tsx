import { Heading, Rise, Rule } from '../components/Reveal';
import { Title } from '../components/Title';
import { earlierRoles, roles } from '../data/profile';

export function ExperiencePage() {
  return (
    <>
      <section className="side" data-shot>
        <div className="wrap flex min-h-svh flex-col pt-32 lg:justify-center lg:pb-24">
          <Title className="title-long">Experience</Title>
          <p className="lead mt-6 max-w-md">Research, software engineering and systems work, most recent first. Every role adds a section to the tower.</p>
        </div>
      </section>

      {/* One section of the tower for each role. */}
      {roles.map((role) => (
        <article key={role.organization} className="wrap flex min-h-svh items-center py-24 max-lg:pb-[56svh]" data-shot>
          <div className="panel w-full lg:max-w-[580px]" data-solid>
            <p className={`tabular-nums ${role.current ? 'font-semibold text-glow' : 'text-dim'}`}>{role.dates}</p>
            <h2 className="panel-title mt-3">{role.title}</h2>
            <p className="mt-3">
              {role.organization}
              <br />
              <span className="text-dim">{role.location}</span>
            </p>
            <div className="mt-5">
              <Rule />
            </div>
            <p className="mt-5">{role.summary}</p>
            <ul className="mt-4 list-disc space-y-2.5 pl-5 text-dim marker:text-volt">
              {role.highlights.map((h) => (
                <li key={h}>{h}</li>
              ))}
            </ul>
          </div>
        </article>
      ))}

      <section className="side" data-shot>
        <div className="wrap flex min-h-svh pt-24 lg:items-center lg:py-28">
          <div className="w-full lg:max-w-[660px]">
            <Heading>Earlier Roles</Heading>
            <ul className="mt-9">
              {earlierRoles.map((role, i) => (
                <li key={role.title}>
                  <Rule wait={i * 0.1} />
                  <Rise className="py-6" wait={i * 0.06}>
                    <h3 className="subheading">{role.title}</h3>
                    <p className="mt-1.5">
                      {role.organization}
                      <br />
                      <span className="tabular-nums text-dim">{role.dates}</span>
                    </p>
                    <p className="mt-2 text-dim">{role.summary}</p>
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
