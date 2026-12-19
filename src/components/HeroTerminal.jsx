import React, { useEffect, useRef, useState } from 'react';
import { usePortfolio } from '../context/PortfolioContext';
import { useReducedMotion } from '../motion/motion';
import { skills, projects, scrollToId } from '../data/portfolio';

const TYPED = 'whoami';
const TYPE_MS = 70;

const pad = (s, n) => s.padEnd(n, ' ');

// Each command returns lines; an optional `go` scrolls to a section.
const buildCommands = (state) => ({
  help: () => ({
    lines: [
      'Available commands:',
      '  whoami     who is behind this portfolio',
      '  now        what I am up to at the moment',
      '  experience where I have worked, with results',
      '  deploy     run the pipeline that checks this site',
      '  skills     kubectl get pods -n skills',
      '  projects   list my projects',
      '  contact    how to reach me',
      '  clear      clear the screen',
    ],
  }),
  whoami: () => ({
    lines: [`${state.name}`, 'Junior Cloud & DevOps Engineer · Udaipur, India', 'Previously Cloud Engineer & Web Developer at Brandskey Creative Studio'],
  }),
  now: () => ({
    lines: [
      `${pad('building', 12)}cloud projects with Terraform, Docker and ECS`,
      `${pad('learning', 12)}Kubernetes`,
      `${pad('looking', 12)}for a junior Cloud Engineer or DevOps Engineer role`,
      `${pad('available', 12)}immediately · remote, hybrid or on-site`,
    ],
  }),
  experience: () => ({
    lines: [
      'Brandskey Creative Studio · Cloud Engineer & Web Developer · Jun–Oct 2026',
      '  planned the move from hard drives to Amazon S3 (Standard, Standard-IA, Glacier)',
      '  fixed a client site broken in production and its failing CI/CD pipeline',
      '  built client sites in React, WordPress and Shopify',
      'Websenor · Quality Assurance Engineer (Intern) · May–Jun 2026',
      '  50+ bugs logged · fixes re-tested across 3 release cycles',
    ],
    go: 'pipeline',
  }),
  // The real checks from .github/workflows/ci.yml, printed one at a time.
  deploy: () => ({
    stream: true,
    lines: [
      '[1/6] npm ci                      ok',
      '[2/6] eslint src                  ok',
      '[3/6] vite build + pre-render     ok',
      '[4/6] html-validate               ok',
      '[5/6] lychee link check           ok',
      '[6/6] lighthouse (all scores 90+) ok',
      'This is the pipeline every change to this site passes before it goes live.',
    ],
  }),
  skills: () => ({
    lines: [
      `${pad('NAME', 20)}STATUS`,
      ...skills.map((s) => `${pad(s.pod, 20)}${s.proficiency === 'Proficient' ? 'Running' : 'ContainerCreating'}`),
    ],
    go: 'skills',
  }),
  projects: () => ({
    lines: projects.map((p) => `● ${p.title}`),
    go: 'pods',
  }),
  contact: () => ({
    lines: [`email:    ${state.email}`, `github:   ${state.github}`, `linkedin: ${state.linkedin}`],
    go: 'contact',
  }),
});

export const HeroTerminal = ({ ready }) => {
  const { state } = usePortfolio();
  const reduced = useReducedMotion();
  const [typed, setTyped] = useState('');
  const [history, setHistory] = useState([]);
  const [input, setInput] = useState('');
  const [interactive, setInteractive] = useState(false);
  const outputRef = useRef(null);
  const inputRef = useRef(null);
  const recall = useRef({ list: [], idx: -1 });
  const streamTimers = useRef([]);
  useEffect(() => () => streamTimers.current.forEach(clearTimeout), []);

  // Intro: type `$ whoami`, print the answer, then hand over the prompt.
  useEffect(() => {
    if (!ready) return undefined;
    const commands = buildCommands(state);
    const settle = () => {
      setTyped(TYPED);
      setHistory([
        { cmd: TYPED, lines: commands.whoami().lines },
        { cmd: 'now', lines: commands.now().lines },
        { cmd: null, lines: ['Type "help" to see what else you can ask.'] },
      ]);
      setInteractive(true);
    };
    if (reduced) { settle(); return undefined; }

    let i = 0;
    let timer = setTimeout(function tick() {
      i += 1;
      setTyped(TYPED.slice(0, i));
      timer = i < TYPED.length ? setTimeout(tick, TYPE_MS) : setTimeout(settle, 250);
    }, 300);
    return () => clearTimeout(timer);
    // The intro runs once; it doesn't need to re-run if state changes later.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [ready, reduced]);

  useEffect(() => {
    const el = outputRef.current;
    if (el) el.scrollTop = el.scrollHeight;
  }, [history]);

  const run = (raw) => {
    const cmd = raw.trim();
    if (!cmd) return;
    recall.current = { list: [...recall.current.list, cmd], idx: -1 };
    streamTimers.current.forEach(clearTimeout);
    streamTimers.current = [];
    if (cmd === 'clear') { setHistory([]); return; }
    const handler = buildCommands(state)[cmd.toLowerCase()];
    const result = handler ? handler() : { lines: [`command not found: ${cmd}. Try "help".`] };
    if (result.stream && !reduced) {
      // Print the lines one by one, like a job log.
      setHistory((h) => [...h, { cmd, lines: [] }]);
      result.lines.forEach((line, k) => {
        streamTimers.current.push(setTimeout(() => {
          setHistory((h) => (h.length ? [...h.slice(0, -1), { ...h[h.length - 1], lines: [...h[h.length - 1].lines, line] }] : h));
        }, 320 * (k + 1)));
      });
      return;
    }
    setHistory((h) => [...h, { cmd, lines: result.lines }]);
    if (result.go) setTimeout(() => scrollToId(result.go), 450);
  };

  const onKeyDown = (e) => {
    if (e.key === 'Enter') { run(input); setInput(''); return; }
    const r = recall.current;
    if (e.key === 'ArrowUp' && r.list.length) {
      e.preventDefault();
      r.idx = r.idx < 0 ? r.list.length - 1 : Math.max(0, r.idx - 1);
      setInput(r.list[r.idx]);
    } else if (e.key === 'ArrowDown' && r.idx >= 0) {
      e.preventDefault();
      r.idx = r.idx + 1 >= r.list.length ? -1 : r.idx + 1;
      setInput(r.idx < 0 ? '' : r.list[r.idx]);
    }
  };

  return (
    <div className="flex flex-col flex-1 min-h-0">
      <div
        ref={outputRef}
        className="term-output p-4 sm:p-5 font-mono-code space-y-3 overflow-y-auto flex-1 whitespace-pre-wrap"
        style={{ backgroundColor: 'var(--bg-base)' }}
        onClick={() => inputRef.current?.focus()}
        aria-live="polite"
      >
        {!interactive && (
          <div>
            <span className="accent-text">$ </span>
            <span>{typed}</span>
            <span className="term-cursor" aria-hidden="true" />
          </div>
        )}
        {history.map((entry, i) => (
          <div key={i} className="term-line space-y-0.5">
            {entry.cmd && <div><span className="accent-text">$ </span>{entry.cmd}</div>}
            {entry.lines.map((line, j) => (
              <div key={j} style={{ color: 'var(--text-secondary)' }}>{line}</div>
            ))}
          </div>
        ))}
      </div>

      <div className="p-3 sm:px-4 surface-elevated term-input space-y-2.5">
        <label className="flex items-center gap-2 font-mono-code text-sm">
          <span className="accent-text" aria-hidden="true">$</span>
          <span className="sr-only">Terminal command</span>
          <input
            ref={inputRef}
            type="text"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={onKeyDown}
            disabled={!interactive}
            placeholder={interactive ? 'help' : ''}
            autoComplete="off"
            spellCheck="false"
            className="flex-1 bg-transparent focus:outline-none"
            style={{ color: 'var(--text-primary)', caretColor: 'var(--accent-primary)' }}
          />
        </label>
        <div className="flex flex-wrap items-center gap-1.5">
          {['help', 'now', 'experience', 'deploy', 'projects', 'contact'].map((cmd) => (
            <button
              key={cmd}
              type="button"
              disabled={!interactive}
              onClick={() => run(cmd)}
              className="term-chip font-mono-code disabled:opacity-50"
            >
              {cmd}
            </button>
          ))}
        </div>
      </div>
    </div>
  );
};
