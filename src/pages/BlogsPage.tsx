import { useEffect, useMemo, useRef, useState } from 'react';
import { Modal } from '../components/Modal';
import { PageHead } from '../components/PageHead';
import { Picture } from '../components/Picture';
import { journal, type JournalEntry } from '../data/journal';

const day = (date: string) => {
  const [y, m, d] = date.split('-').map(Number);
  return new Date(y, m - 1, d).toLocaleDateString('en-US', { month: 'long', day: 'numeric', year: 'numeric' });
};

// Tags used on at least three photos, most used first.
const counts = new Map<string, number>();
journal.forEach((entry) => entry.tags.forEach((t) => counts.set(t, (counts.get(t) ?? 0) + 1)));
const tags = ['All', ...[...counts].filter(([, n]) => n >= 3).sort((a, b) => b[1] - a[1]).map(([t]) => t)];

/** Space between two photos. */
const GAP = 14;

/**
 * Splits the photos into rows that all fill the width and are about as tall as `goal`.
 * Of all ways to do that, it takes the one whose rows are closest to that height.
 */
function rowsOf(photos: JournalEntry[], width: number, goal: number) {
  const best = [{ cost: 0, from: 0 }];
  for (let to = 1; to <= photos.length; to++) {
    best[to] = { cost: Infinity, from: 0 };
    let long = 0;
    for (let from = to - 1; from >= 0; from--) {
      long += photos[from].width / photos[from].height;
      const high = (width - GAP * (to - from - 1)) / long;
      const cost = best[from].cost + Math.log(high / goal) ** 2;
      if (cost < best[to].cost) best[to] = { cost, from };
    }
  }
  const rows: number[][] = [];
  for (let to = photos.length; to > 0; to = best[to].from) rows.unshift(Array.from({ length: to - best[to].from }, (_, i) => best[to].from + i));
  return rows;
}

function Photos({ entries, onOpen }: { entries: JournalEntry[]; onOpen: (index: number) => void }) {
  const ref = useRef<HTMLDivElement>(null);
  const [width, setWidth] = useState(() => Math.min(1200, window.innerWidth - (window.innerWidth < 768 ? 40 : 80)));
  useEffect(() => {
    const observer = new ResizeObserver(([box]) => setWidth(Math.round(box.contentRect.width)));
    observer.observe(ref.current!);
    return () => observer.disconnect();
  }, []);
  const goal = Math.min(300, Math.max(230, width / 4));

  return (
    <div ref={ref} className="grid" style={{ gap: GAP }}>
      {rowsOf(entries, width, goal).map((row) => {
        const ratios = row.map((i) => entries[i].width / entries[i].height);
        // A few photos on their own stay at a normal size.
        const most = ratios.reduce((sum, r) => sum + r, 0) * goal * 1.6 + GAP * (row.length - 1);
        return (
          <div key={entries[row[0]].id} className="flex" style={{ gap: GAP, maxWidth: most }}>
            {row.map((i, k) => (
              <button key={entries[i].id} type="button" className="photo" style={{ flex: `${ratios[k]} 1 0` }} onClick={() => onOpen(i)}>
                <Picture src={entries[i].image} alt="" loading="lazy" width={entries[i].width} height={entries[i].height} frame="w-full" className="!h-auto" />
                <span className="photo-label">{entries[i].title}</span>
              </button>
            ))}
          </div>
        );
      })}
    </div>
  );
}

export function BlogsPage() {
  const [tag, setTag] = useState('All');
  const [open, setOpen] = useState<number | null>(null);
  const shown = useMemo(() => journal.filter((e) => tag === 'All' || e.tags.includes(tag)), [tag]);
  const entry = open === null ? null : shown[open];

  return (
    <>
      <PageHead title="Journal" lead="Photos and short notes from trips, campus life and milestones." />

      <section className="wrap veil" data-shot data-solid>
        <div className="mb-6 flex flex-wrap items-center justify-between gap-x-6 gap-y-4">
          <div className="pills" role="group" aria-label="Tag">
            {tags.map((t) => (
              <button key={t} type="button" className="pill" aria-pressed={tag === t} onClick={() => setTag(t)}>
                {t}
              </button>
            ))}
          </div>
          <p role="status">
            {shown.length} of {journal.length} photos
          </p>
        </div>
        <Photos entries={shown} onOpen={setOpen} />
      </section>

      {entry && (
        <Modal
          label={entry.title}
          item="photo"
          onStep={(by) => setOpen((open! + by + shown.length) % shown.length)}
          onClose={() => setOpen(null)}
          picture={
            <div className="relative h-[46dvh] bg-deep md:h-[min(82dvh,820px)]">
              {/* The small version is already loaded, so it holds the place until the sharp one arrives. */}
              <img src={entry.image} alt="" className="absolute inset-0 h-full w-full object-contain" />
              <img key={entry.id} src={entry.image.replace('journal/', 'journal/large/')} alt={entry.title} className="relative h-full w-full object-contain" />
            </div>
          }
        >
          <h2 className="panel-title">{entry.title}</h2>
          <p className="mt-2 text-dim">{day(entry.date)}</p>
          <p className="mt-5 leading-relaxed">{entry.excerpt}</p>
          <p className="mt-5 text-[0.9375rem] text-dim">{entry.tags.join(', ')}</p>
        </Modal>
      )}
    </>
  );
}
