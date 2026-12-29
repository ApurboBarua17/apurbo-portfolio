import { PageHead } from '../components/PageHead';
import { Timeline } from '../components/Timeline';
import { earlierRoles, roles } from '../data/profile';

export function ExperiencePage() {
  return (
    <>
      <PageHead title="Experience" long centered lead="Research, software engineering and systems work, most recent first. Every role adds a section to the tower." />

      <div className="wrap veil tower-side">
        <Timeline
          stops={[
            ...roles.map((role) => ({
              key: role.organization,
              when: (
                <>
                  <p className={`font-semibold tabular-nums ${role.current ? 'text-glow' : ''}`}>{role.dates}</p>
                  <p className="text-dim">{role.location}</p>
                </>
              ),
              card: (
                <article className="panel" data-solid>
                  <h2 className="panel-title">{role.title}</h2>
                  <p className="mt-2 text-glow">{role.organization}</p>
                  <p className="mt-4">{role.summary}</p>
                  <ul className="mt-3 list-disc space-y-2 pl-5 text-dim marker:text-volt">
                    {role.highlights.map((h) => (
                      <li key={h}>{h}</li>
                    ))}
                  </ul>
                </article>
              ),
            })),
            {
              key: 'earlier',
              when: <p className="font-semibold tabular-nums">2023 – 2026</p>,
              card: (
                <section className="panel" data-solid>
                  <h2 className="panel-title">Earlier Roles</h2>
                  <ul className="mt-6 grid gap-x-8 gap-y-7 sm:grid-cols-2">
                    {earlierRoles.map((role) => (
                      <li key={role.title}>
                        <h3 className="font-semibold">{role.title}</h3>
                        <p className="text-glow">{role.organization}</p>
                        <p className="tabular-nums text-dim">{role.dates}</p>
                        <p className="mt-2 text-dim">{role.summary}</p>
                      </li>
                    ))}
                  </ul>
                </section>
              ),
            },
          ]}
        />
      </div>
    </>
  );
}
