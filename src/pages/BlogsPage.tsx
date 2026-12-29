import { useEffect, useMemo, useRef, useState } from 'react';
import { ArrowLeft, ArrowRight, X } from 'lucide-react';
import { Ground } from '../components/Ground';
import { Picture } from '../components/Picture';
import { Title } from '../components/Title';
import { journal, type JournalEntry } from '../data/journal';

const day = (date: string) => {
  const [y, m, d] = date.split('-').map(Number);
  return new Date(y, m - 1, d).toLocaleDateString('en-US', { month: 'long', day: 'numeric', year: 'numeric' });
};

// Tags used on at least three photos, most used first.
const counts = new Map<string, number>();
journal.forEach((entry) => entry.tags.forEach((t) => counts.set(t, (counts.get(t) ?? 0) + 1)));
const tags = ['All', ...[...counts].filter(([, n]) => n >= 3).sort((a, b) => b[1] - a[1]).map(([t]) => t)];

function Lightbox({ entries, index, onMove, onClose }: { entries: JournalEntry[]; index: number; onMove: (to: number) => void; onClose: () => void }) {
  const ref = useRef<HTMLDialogElement>(null);
  const entry = entries[index];
  const go = (by: number) => onMove((index + by + entries.length) % entries.length);

  useEffect(() => {
    ref.current?.showModal();
    document.documentElement.style.overflow = 'hidden';
    return () => {
      document.documentElement.style.overflow = '';
    };
  }, []);

  return (
    <dialog
      ref={ref}
      className="lightbox"
      aria-label={entry.title}
      onClose={onClose}
      onClick={(e) => e.target === ref.current && ref.current?.close()}
      onKeyDown={(e) => {
        if (e.key === 'ArrowRight') go(1);
        if (e.key === 'ArrowLeft') go(-1);
      }}
    >
      <div className="grid md:grid-cols-[1.5fr_1fr]">
        <div className="relative h-[46dvh] bg-deep/60 md:h-[min(82dvh,820px)]">
          {/* The small version is already loaded, so it holds the place until the sharp one arrives. */}
          <img src={entry.image} alt="" className="absolute inset-0 h-full w-full object-contain" />
          <img key={entry.id} src={entry.image.replace('journal/', 'journal/large/')} alt={entry.title} className="relative h-full w-full object-contain" />
        </div>
        <div className="flex flex-col p-6 md:p-8">
          <div className="flex items-center justify-between gap-2">
            <div className="flex gap-2">
              <button type="button" className="icon-button" aria-label="Previous photo" onClick={() => go(-1)}>
                <ArrowLeft size={18} aria-hidden="true" />
              </button>
              <button type="button" className="icon-button" aria-label="Next photo" onClick={() => go(1)}>
                <ArrowRight size={18} aria-hidden="true" />
              </button>
            </div>
            <button type="button" className="icon-button" aria-label="Close" onClick={() => ref.current?.close()}>
              <X size={18} aria-hidden="true" />
            </button>
          </div>
          <h2 className="mt-6 font-display text-2xl font-semibold leading-tight tracking-tight md:text-3xl">{entry.title}</h2>
          <p className="mt-2 text-dim">{day(entry.date)}</p>
          <p className="mt-5 leading-relaxed">{entry.excerpt}</p>
          <p className="mt-5 text-[0.9375rem] text-dim">{entry.tags.join(', ')}</p>
        </div>
      </div>
    </dialog>
  );
}

export function BlogsPage() {
  const [tag, setTag] = useState('All');
  const [open, setOpen] = useState<number | null>(null);
  const shown = useMemo(() => journal.filter((e) => tag === 'All' || e.tags.includes(tag)), [tag]);

  return (
    <>
      <section className="wrap flex min-h-svh flex-col pb-[46svh] pt-32 lg:justify-center lg:pb-24">
        <div className="veil">
          <Title>Journal</Title>
          <p className="lead mt-6 max-w-md">Photos and short notes from trips, campus life and milestones.</p>
        </div>
      </section>

      <Ground className="pb-24 pt-14 md:pb-32">
        <div className="flex flex-wrap items-center gap-2" role="group" aria-label="Tag">
          {tags.map((t) => (
            <button key={t} type="button" className="pill" aria-pressed={tag === t} onClick={() => setTag(t)}>
              {t}
            </button>
          ))}
          <p className="ml-auto" role="status">
            {shown.length} of {journal.length} photos
          </p>
        </div>
        <div className="photos mt-8">
          {shown.map((entry, i) => {
            const ratio = entry.width / entry.height;
            return (
              <button
                key={entry.id}
                type="button"
                className="photo"
                style={{ flex: `${ratio} 1 calc(${ratio} * clamp(190px, 24vw, 310px))`, maxWidth: `calc(${ratio} * 460px)` }}
                onClick={() => setOpen(i)}
              >
                <Picture src={entry.image} alt="" loading="lazy" width={entry.width} height={entry.height} frame="w-full" className="!h-auto" />
                <span className="photo-label">{entry.title}</span>
              </button>
            );
          })}
        </div>
      </Ground>

      {open !== null && <Lightbox entries={shown} index={open} onMove={setOpen} onClose={() => setOpen(null)} />}
    </>
  );
}
