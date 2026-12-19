import React, { useEffect, useRef, useState } from 'react';
import { useInViewOnce, useReducedMotion } from '../motion/motion';

// What I do, each backed by real work: my job at Brandskey Creative Studio
// (see the résumé) or a project on GitHub. A card shows a figure only when
// there is one to show; `note` says what it means.
const SERVICES = [
  {
    title: 'Move storage to the cloud',
    text: 'Plan the move from local drives to Amazon S3: sort files by how often they are used and put each where it costs least.',
    source: 'At Brandskey',
    value: 3, unit: 'storage tiers',
    note: 'S3 Standard for active files, Standard-IA for occasional ones and Glacier for archives, with lifecycle rules moving files down as they age.',
  },
  {
    title: 'Fix broken deploys',
    text: 'Find why a live site or a pipeline is failing, fix the cause and get releases going again.',
    source: 'At Brandskey',
    note: 'A client’s live site had broken page routes in production and a failing CI/CD pipeline. I fixed both.',
  },
  {
    title: 'Write infrastructure as code',
    text: 'Reusable Terraform modules with remote state and locking, so environments are rebuilt, never hand-made.',
    source: 'In my Terraform modules',
    value: 5, unit: 'min',
    note: 'Under 5 minutes to bring the whole stack back with one terraform apply.',
  },
  {
    title: 'Ship containers',
    text: 'Docker images built and tested in GitHub Actions, pushed to Amazon ECR and rolled out to ECS on Fargate.',
    source: 'In FargateFlow',
    value: 4, unit: 'tests per deploy',
    note: 'Jest and supertest checks run against a real PostgreSQL container, and only a passing commit on main is deployed.',
  },
];

const COUNT_MS = 900;
const easeOut = (t) => 1 - (1 - t) ** 3;

const CountUp = ({ to, run }) => {
  const reduced = useReducedMotion();
  // Starts at the real figure (the build-time HTML shows it, and hydration
  // must match); the count-up runs from 0 when the panel comes into view.
  const [val, setVal] = useState(to);

  useEffect(() => {
    if (!run) return undefined;
    if (reduced) { setVal(to); return undefined; }
    let frame;
    const start = performance.now();
    const step = (now) => {
      const t = Math.min(1, (now - start) / COUNT_MS);
      setVal(to * easeOut(t));
      if (t < 1) frame = requestAnimationFrame(step);
    };
    frame = requestAnimationFrame(step);
    return () => cancelAnimationFrame(frame);
  }, [run, to, reduced]);

  return <>{Math.round(val)}</>;
};

export const Observability = () => {
  const ref = useRef(null);
  const inView = useInViewOnce(ref);

  return (
    // is-drawn sits on the section: the reveal script owns the panel's classes.
    <section ref={ref} id="observability" aria-labelledby="obs-heading" className={`space-y-6 ${inView ? 'is-drawn' : ''}`} data-anim-scope>
      <div className="sec-head">
        <h2 id="obs-heading" className="sec-title">What I do</h2>
        <p className="sec-lede">The work I&rsquo;m best at, each backed by my work at Brandskey or one of my projects.</p>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4" data-stagger>
        {SERVICES.map((s) => (
          <article key={s.title} className="surface-card rounded-xl p-5 sm:p-6 flex flex-col gap-4">
            <div className="space-y-2">
              <h3 className="text-lg font-bold leading-snug">{s.title}</h3>
              <p className="text-sm leading-relaxed" style={{ color: 'var(--text-secondary)' }}>{s.text}</p>
            </div>
            <div className="mt-auto space-y-3">
              <div className="text-sm font-medium" style={{ color: 'var(--accent-primary)' }}>{s.source}</div>
              {s.value != null && (
                <div className="font-bold text-5xl tracking-tight tabular-nums leading-none">
                  <CountUp to={s.value} run={inView} />
                  <span className="text-base font-medium ml-1.5 tracking-normal" style={{ color: 'var(--text-secondary)' }}>{s.unit}</span>
                </div>
              )}
              <p className="text-sm leading-relaxed" style={{ color: 'var(--text-secondary)' }}>{s.note}</p>
            </div>
          </article>
        ))}
      </div>
    </section>
  );
};
