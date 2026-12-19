import React from 'react';
import { usePortfolio } from '../context/PortfolioContext';
import { projects } from '../data/portfolio';
import { ArchitectureDiagram } from './ArchitectureDiagram';
import { Deck } from './Deck';

// How many beats the Projects scene has: the diagram plus every project.
export const PROJECT_BEATS = projects.length + 1;

// The path a change or request takes, as a row of nodes with a packet
// travelling along each link (CSS only; still without motion).
const Flow = ({ steps, name }) => (
  <ol className="flow font-mono-code" aria-label={`How ${name} works, step by step`}>
    {steps.map((step, i) => (
      <li key={step} style={{ '--k': i }}>
        {i > 0 && <span className="flow-link" aria-hidden="true" />}
        <span className="flow-node">{step}</span>
      </li>
    ))}
  </ol>
);

const ProjectCard = ({ project, github }) => {
  const name = project.title.split(':')[0];
  return (
  <article className="project-card surface-card spotlight rounded-2xl p-6 sm:p-7 flex flex-col gap-4">
    <div className="project-top">
      <div className="space-y-3 min-w-0">
        <h3 className="text-2xl sm:text-[1.75rem] font-bold leading-tight tracking-tight">{project.title}</h3>
        <p className="text-base sm:text-lg leading-relaxed max-w-[60ch]" style={{ color: 'var(--text-primary)' }}>{project.description}</p>
      </div>
      {/* The one figure to remember from this project. */}
      <p className="project-result">
        <span className="project-result-value accent-text tabular-nums">{project.result.value}</span>
        <span className="project-result-label">{project.result.label}</span>
      </p>
    </div>

    <Flow steps={project.flow} name={name} />

    <dl className="project-facts">
      <div>
        <dt>The problem</dt>
        <dd>{project.problem}</dd>
      </div>
      <div>
        <dt>What I did about it</dt>
        <dd>
          <ul className="space-y-1.5 list-disc pl-5">
            {project.highlights.map((h) => <li key={h}>{h}</li>)}
          </ul>
        </dd>
      </div>
    </dl>

    <div className="mt-auto flex flex-wrap items-center justify-between gap-x-6 gap-y-3">
      <ul className="flex flex-wrap gap-1.5" aria-label="Built with">
        {project.tags.map((tag) => <li key={tag} className="skill-chip">{tag}</li>)}
      </ul>
      {/* Each card links to its own repository; one without a public repo
          links to the profile and says so. */}
      <div className="flex flex-wrap gap-2">
      {project.live && (
        <a href={project.live} target="_blank" rel="noopener noreferrer" className="btn btn-quiet" aria-label={`See it live: ${name}`}>
          See it live <span aria-hidden="true">↗</span>
        </a>
      )}
      <a
        href={project.repo ? `${github}/${project.repo}` : github}
        target="_blank"
        rel="noopener noreferrer"
        className="btn btn-quiet"
        aria-label={project.repo ? `View the code on GitHub: ${name}` : 'See my GitHub profile'}
      >
        {project.repo ? 'View the code on GitHub' : 'See my GitHub profile'} <span aria-hidden="true">↗</span>
      </a>
      </div>
    </div>
  </article>
  );
};

export const Projects = () => {
  const { state } = usePortfolio();
  const items = [
    { key: 'architecture', label: 'Brandskey S3 migration', node: <ArchitectureDiagram /> },
    ...projects.map((p) => ({
      key: p.title,
      label: p.title.split(':')[0],
      node: <ProjectCard project={p} github={state.github} />,
    })),
  ];

  return (
    <section id="pods" aria-labelledby="pods-heading" className="space-y-6" data-anim-scope>
      <div className="sec-head">
        <h2 id="pods-heading" className="sec-title">Things I&rsquo;ve built</h2>
        <p className="sec-lede">
          The S3 migration I planned at Brandskey, plus eight cloud projects of my own, most with their code and a write-up on GitHub.
        </p>
      </div>

      <Deck
        sceneId="pods"
        items={items}
        indexLabel="ls ~/projects"
        renderIndex={(item, i) => (
          <>
            <span className="deck-index-num font-mono-code">{String(i).padStart(2, '0')}</span>
            <span className="deck-index-text">{item.label}</span>
          </>
        )}
      />
    </section>
  );
};
