import React, { useEffect, useRef, useState } from 'react';
import { usePortfolio } from '../context/PortfolioContext';
import { prefersReducedMotion } from '../motion/motion';
import { scrollToElement } from '../motion/smoothScroll';
import { site } from '../../site.config.js';

// With a Web3Forms key the form sends the message itself; without one it
// falls back to opening the visitor's email app with everything filled in.
const FORM_ENDPOINT = 'https://api.web3forms.com/submit';
const SENDS_DIRECTLY = Boolean(site.contactFormKey);
const STEPS = ['building', 'deploying', 'live'];
const STEP_LABELS = SENDS_DIRECTLY
  ? { building: 'Checking', deploying: 'Sending', live: 'Sent' }
  : { building: 'Writing it up', deploying: 'Opening your email', live: 'Ready to send' };
const STEP_MS = 700;

// Bot filters, all in the browser. They stop form-filling bots and repeat
// sends; a bot posting straight to Web3Forms needs its captcha to stop.
const MIN_FILL_MS = 3000; // no person fills the form within 3s of it showing
const COOLDOWN_MS = 60 * 1000; // one message a minute per browser
const DAILY_MAX = 3; // and at most three a day
const MAX_LINKS = 3;
const SENT_KEY = 'contact-sent-at';

// hCaptcha, checked by Web3Forms. Turn on "hCaptcha" under Block Spam in the
// Web3Forms dashboard so messages without a solved captcha are refused. This
// is Web3Forms' shared free sitekey. The script loads only once someone
// starts on the form, so it costs nothing on page load.
const HCAPTCHA_SITEKEY = '50b2fe65-b00b-4b9e-ad62-3ba471098be2';
const HCAPTCHA_SRC = 'https://js.hcaptcha.com/1/api.js?render=explicit&recaptchacompat=off&onload=onContactHcaptcha';
let hcaptchaLoader = null;
const loadHcaptcha = () => {
  if (window.hcaptcha?.render) return Promise.resolve(window.hcaptcha);
  if (!hcaptchaLoader) {
    hcaptchaLoader = new Promise((resolve, reject) => {
      window.onContactHcaptcha = () => resolve(window.hcaptcha);
      const script = document.createElement('script');
      script.src = HCAPTCHA_SRC;
      script.async = true;
      script.onerror = () => { hcaptchaLoader = null; reject(new Error('hCaptcha did not load')); };
      document.head.appendChild(script);
    });
  }
  return hcaptchaLoader;
};
const DAY_MS = 24 * 60 * 60 * 1000;

const recentSends = () => {
  try {
    const list = JSON.parse(localStorage.getItem(SENT_KEY) || '[]');
    return Array.isArray(list) ? list.filter((t) => typeof t === 'number' && Date.now() - t < DAY_MS) : [];
  } catch { return []; }
};
const rememberSend = () => {
  try { localStorage.setItem(SENT_KEY, JSON.stringify([...recentSends(), Date.now()])); } catch { /* storage off */ }
};
const wait = (ms) => new Promise((r) => setTimeout(r, ms));
const DEFAULT_ROLE = 'DevOps Engineer';
const EMPTY = { name: '', email: '', org: '', role: DEFAULT_ROLE, message: '' };

const FIELD = 'contact-field w-full px-3.5 py-2.5 rounded-lg text-[15px] focus:outline-none disabled:opacity-50';

export const AnimatedContact = () => {
  const { state } = usePortfolio();
  const [formData, setFormData] = useState(EMPTY);
  const [submitState, setSubmitState] = useState('idle'); // idle, building, deploying, live
  // After a direct send: { ok, email } for the result banner, else null.
  const [result, setResult] = useState(null);
  const resultRef = useRef(null);
  // When the form first rendered in this browser, for the minimum fill time.
  const shownAt = useRef(0);
  const captchaRef = useRef(null);
  const widgetId = useRef(null);
  const [captchaToken, setCaptchaToken] = useState('');
  const [captchaState, setCaptchaState] = useState('idle'); // idle, loading, ready, failed

  // Loads and draws the captcha the first time someone starts on the form.
  const ensureCaptcha = () => {
    if (!SENDS_DIRECTLY || widgetId.current !== null || captchaState === 'loading') return;
    setCaptchaState('loading');
    loadHcaptcha().then((h) => {
      if (!captchaRef.current || widgetId.current !== null) return;
      widgetId.current = h.render(captchaRef.current, {
        sitekey: HCAPTCHA_SITEKEY,
        theme: document.documentElement.classList.contains('light') ? 'light' : 'dark',
        // The normal box is 303px wide; narrow phones get the compact one.
        size: (captchaRef.current.parentElement?.clientWidth ?? 303) < 303 ? 'compact' : 'normal',
        callback: (token) => {
          setCaptchaToken(token);
          setErrors((prev) => ({ ...prev, captcha: undefined }));
        },
        'expired-callback': () => setCaptchaToken(''),
        'error-callback': () => setCaptchaToken(''),
      });
      setCaptchaState('ready');
    }).catch(() => setCaptchaState('failed'));
  };
  // A token works once: clear it after every send attempt.
  const resetCaptcha = () => {
    setCaptchaToken('');
    if (widgetId.current !== null) { try { window.hcaptcha?.reset(widgetId.current); } catch { /* gone */ } }
  };
  useEffect(() => { shownAt.current = Date.now(); }, []);

  // The banner makes the form taller than the stage on some screens; once the
  // stage has re-measured (next frames), pan so it is in view.
  useEffect(() => {
    if (!result || !resultRef.current) return undefined;
    let id = requestAnimationFrame(() => {
      id = requestAnimationFrame(() => {
        // The banner and the button under it must clear the dock (~110px).
        const below = resultRef.current?.nextElementSibling ?? resultRef.current;
        const r = below?.getBoundingClientRect();
        if (r && r.bottom > window.innerHeight - 110) scrollToElement(resultRef.current);
      });
    });
    return () => cancelAnimationFrame(id);
  }, [result]);
  const [copied, setCopied] = useState('');
  const [errors, setErrors] = useState({});

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
    if (errors[name]) setErrors((prev) => ({ ...prev, [name]: undefined }));
  };

  // Plain-language errors, shown under each field and announced (role=alert);
  // focus moves to the first field that needs fixing.
  const validate = () => {
    const next = {};
    if (!formData.name.trim()) next.name = 'Please enter your name.';
    if (!formData.email.trim()) next.email = 'Please enter your email address.';
    else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(formData.email.trim())) next.email = 'Please enter an email address like name@company.com.';
    if (!formData.message.trim()) next.message = 'Please write a short message.';
    else if ((formData.message.match(/https?:\/\/|www\./gi) || []).length > MAX_LINKS) next.message = `Please include at most ${MAX_LINKS} links.`;
    setErrors(next);
    const first = ['name', 'email', 'message'].find((k) => next[k]);
    if (first) document.getElementById(`contact-${first}`)?.focus();
    return !first;
  };

  // Props that tie a field to its error message.
  const errorProps = (key) => ({
    'aria-invalid': errors[key] ? 'true' : undefined,
    'aria-describedby': errors[key] ? `contact-${key}-error` : undefined,
  });
  const errorText = (key) => (errors[key]
    ? <p id={`contact-${key}-error`} role="alert" className="contact-error">{errors[key]}</p>
    : null);

  // The Clipboard API needs a secure page and permission; when it is missing
  // or refused, fall back to a hidden textarea and execCommand('copy').
  const copyText = async (value) => {
    try {
      if (navigator.clipboard && window.isSecureContext) {
        await navigator.clipboard.writeText(value);
        return true;
      }
    } catch { /* fall through to the fallback */ }
    const area = document.createElement('textarea');
    area.value = value;
    area.setAttribute('readonly', '');
    area.style.cssText = 'position:fixed;top:0;left:0;opacity:0;pointer-events:none';
    document.body.appendChild(area);
    area.select();
    let ok = false;
    try { ok = document.execCommand('copy'); } catch { ok = false; }
    area.remove();
    return ok;
  };

  const copy = async (key, value) => {
    const ok = await copyText(value);
    setCopied(ok ? key : `${key}:failed`);
    setTimeout(() => setCopied((c) => (c.startsWith(key) ? '' : c)), 1800);
  };

  const fields = () => Object.fromEntries(Object.entries(formData).map(([k, v]) => [k, String(v).trim()]));
  const subjectOf = (f) => `${f.role} role: hello from ${f.name}`;

  // Opens the visitor's email app with the message filled in (URL-encoded).
  const openMailApp = (f = fields()) => {
    const body = `Hi Ayan,\n\n${f.message}\n\n${f.name}${f.org ? `, ${f.org}` : ''}\n${f.email}`;
    window.location.href = `mailto:${state.email}?subject=${encodeURIComponent(subjectOf(f))}&body=${encodeURIComponent(body)}`;
  };

  // Posts the message to Web3Forms, which emails it to site.email. The
  // hidden "botcheck" box is a honeypot: a bot that ticks it is rejected.
  const sendDirect = async (f, botcheck, token) => {
    const res = await fetch(FORM_ENDPOINT, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
      body: JSON.stringify({
        access_key: site.contactFormKey,
        subject: `Portfolio: ${subjectOf(f)}`,
        from_name: 'ayanakhtar.dev contact form',
        replyto: f.email,
        name: f.name,
        email: f.email,
        company: f.org || '-',
        role: f.role,
        message: f.message,
        botcheck,
        'h-captcha-response': token,
      }),
    });
    const data = await res.json().catch(() => ({}));
    return res.ok && data.success !== false;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setResult(null);
    if (!validate()) return;
    const f = fields();
    const botcheck = e.currentTarget.elements.botcheck?.checked || false;
    const reduced = prefersReducedMotion();

    if (SENDS_DIRECTLY) {
      // Bots (honeypot ticked or filled in under 3s) get a fake "sent", so
      // they learn nothing; nothing is sent.
      if (botcheck || Date.now() - shownAt.current < MIN_FILL_MS) {
        setFormData(EMPTY);
        setResult({ ok: true, email: f.email });
        return;
      }
      const sends = recentSends();
      if (sends.length >= DAILY_MAX || (sends.length && Date.now() - Math.max(...sends) < COOLDOWN_MS)) {
        setResult({ ok: false, limited: true, email: f.email });
        return;
      }
      if (!captchaToken) {
        ensureCaptcha();
        setErrors((prev) => ({
          ...prev,
          captcha: captchaState === 'failed'
            ? 'The human check didn\u2019t load (an ad blocker can stop it). Please email me instead.'
            : 'Please tick the \u201cI am human\u201d box.',
        }));
        return;
      }
      setSubmitState('building');
      if (!reduced) await wait(400);
      setSubmitState('deploying');
      let ok = false;
      try { ok = await sendDirect(f, botcheck, captchaToken); } catch { ok = false; }
      resetCaptcha();
      if (ok) {
        rememberSend();
        setSubmitState('live');
        if (!reduced) await wait(STEP_MS);
        setFormData(EMPTY);
      }
      setResult({ ok, email: f.email });
      setSubmitState('idle');
      return;
    }

    // No key: three short steps, then the mail app opens; reduced motion skips to the end.
    if (reduced) {
      setSubmitState('live');
    } else {
      for (const step of STEPS) {
        setSubmitState(step);
        await wait(STEP_MS);
      }
    }
    openMailApp(f);

    setTimeout(() => {
      setSubmitState('idle');
      setFormData(EMPTY);
    }, 1500);
  };

  const stepIndex = STEPS.indexOf(submitState);
  // [key, label, shown text, link, value copied]
  const direct = [
    ['email', 'Email', state.email, `mailto:${state.email}`, state.email],
    ['github', 'GitHub', state.github.replace(/^https?:\/\/(www\.)?/, ''), state.github, state.github],
    ['linkedin', 'LinkedIn', state.linkedin.replace(/^https?:\/\/(www\.)?/, ''), state.linkedin, state.linkedin],
  ];

  return (
    <section id="contact" aria-labelledby="contact-heading" className="space-y-6" data-anim-scope>
      <div className="sec-head">
        <h2 id="contact-heading" className="sec-title">Let&rsquo;s talk</h2>
        <p className="sec-lede">Hiring for a DevOps or cloud role, or just want to ask about a project? I usually reply within a day.</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        {/* Direct contact */}
        <div className="lg:col-span-5 surface-card spotlight rounded-xl p-6 sm:p-7 space-y-5" data-reveal="left">
          <h3 className="text-xl font-bold">Prefer to write directly?</h3>

          <ul className="space-y-2.5" data-stagger>
            {direct.map(([key, label, value, href, copyValue]) => (
              <li key={key} className="p-3.5 rounded-lg surface-elevated flex items-center justify-between gap-3">
                <div className="min-w-0">
                  <div className="text-sm" style={{ color: 'var(--text-muted)' }}>{label}</div>
                  <a
                    href={href}
                    {...(key === 'email' ? {} : { target: '_blank', rel: 'noopener noreferrer' })}
                    className="contact-direct-link font-medium truncate block"
                  >
                    {value}
                  </a>
                </div>
                <button
                  type="button"
                  onClick={() => copy(key, copyValue)}
                  className="btn-chip"
                  aria-label={`Copy ${label}`}
                >
                  {copied === key ? 'Copied' : copied === `${key}:failed` ? 'Press Ctrl+C' : 'Copy'}
                </button>
              </li>
            ))}
          </ul>
          {/* Announces the copy result to screen readers. */}
          <p className="sr-only" aria-live="polite">
            {copied && (copied.endsWith(':failed') ? 'Could not copy. Select the text and copy it by hand.' : 'Copied to the clipboard.')}
          </p>

          <div className="p-4 rounded-lg space-y-1.5 contact-availability">
            <div className="flex items-center gap-2 text-sm font-semibold" style={{ color: 'var(--status-ok)' }}>
              <span className="pulse-dot" aria-hidden="true" /> Available
            </div>
            <p className="text-sm leading-relaxed" style={{ color: 'var(--text-secondary)' }}>
              Based in Udaipur, India, and open to remote, hybrid or on-site roles. I can join immediately and speak English and Hindi.
            </p>
          </div>
        </div>

        {/* Contact form */}
        <div className="lg:col-span-7 surface-card rounded-xl p-6 sm:p-7 space-y-5" data-reveal="right">
          <div>
            <h3 className="text-xl font-bold">Send a message</h3>
            <p className="text-sm mt-1" style={{ color: 'var(--text-muted)' }}>
              {SENDS_DIRECTLY ? 'It comes straight to my inbox, and I reply to the email you give.' : 'This opens your email app with everything filled in.'}
            </p>
          </div>

          <form onSubmit={handleSubmit} onFocus={ensureCaptcha} onPointerEnter={ensureCaptcha} className="space-y-4" noValidate>
            {/* Honeypot for bots: hidden from people and screen readers. */}
            <input type="checkbox" name="botcheck" tabIndex={-1} aria-hidden="true" className="hidden" />
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label htmlFor="contact-name" className="contact-label">Your name</label>
                <input
                  id="contact-name"
                  name="name"
                  type="text"
                  required
                  maxLength={100}
                  autoComplete="name"
                  value={formData.name}
                  onChange={handleChange}
                  disabled={submitState !== 'idle'}
                  placeholder="Priya Sharma"
                  className={FIELD}
                  {...errorProps('name')}
                />
                {errorText('name')}
              </div>
              <div>
                <label htmlFor="contact-email" className="contact-label">Your email</label>
                <input
                  id="contact-email"
                  name="email"
                  type="email"
                  required
                  maxLength={254}
                  autoComplete="email"
                  value={formData.email}
                  onChange={handleChange}
                  disabled={submitState !== 'idle'}
                  placeholder="priya@company.com"
                  className={FIELD}
                  {...errorProps('email')}
                />
                {errorText('email')}
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label htmlFor="contact-org" className="contact-label">Company <span style={{ color: 'var(--text-muted)' }}>(optional)</span></label>
                <input
                  id="contact-org"
                  name="org"
                  type="text"
                  maxLength={120}
                  autoComplete="organization"
                  value={formData.org}
                  onChange={handleChange}
                  disabled={submitState !== 'idle'}
                  placeholder="CloudScale, Bengaluru"
                  className={FIELD}
                />
              </div>
              <div>
                <label htmlFor="contact-role" className="contact-label">The role</label>
                <select
                  id="contact-role"
                  name="role"
                  value={formData.role}
                  onChange={handleChange}
                  disabled={submitState !== 'idle'}
                  className={FIELD}
                >
                  <option>DevOps Engineer</option>
                  <option>Cloud Engineer (AWS)</option>
                  <option>Junior SRE</option>
                  <option>Platform Engineer</option>
                  <option>Something else</option>
                </select>
              </div>
            </div>

            <div>
              <label htmlFor="contact-message" className="contact-label">Message</label>
              <textarea
                id="contact-message"
                name="message"
                rows="4"
                required
                // mailto: links much past ~2,000 characters fail in some mail apps.
                maxLength={SENDS_DIRECTLY ? 4000 : 1500}
                value={formData.message}
                onChange={handleChange}
                disabled={submitState !== 'idle'}
                placeholder="Hi Ayan, we saw your portfolio and would like to set up a short call…"
                className={FIELD}
                {...errorProps('message')}
              />
              {errorText('message')}
            </div>

            {/* Progress */}
            {submitState !== 'idle' && (
              <div className="p-4 rounded-lg surface-elevated space-y-3 text-sm" role="status" aria-live="polite">
                <div className="flex justify-between gap-2">
                  {STEPS.map((step, i) => {
                    const done = i < stepIndex || submitState === 'live';
                    const active = i === stepIndex && !done;
                    return (
                      <span
                        key={step}
                        className="deploy-step inline-flex items-center gap-1.5"
                        style={{
                          opacity: done || active ? 1 : 0.45,
                          color: done ? 'var(--status-ok)' : active ? 'var(--accent-primary)' : 'var(--text-muted)',
                        }}
                      >
                        {active ? <span className="pulse-dot" aria-hidden="true" /> : <span aria-hidden="true">{done ? '✓' : '○'}</span>}
                        {STEP_LABELS[step]}
                      </span>
                    );
                  })}
                </div>
                <div className="h-1 rounded-full overflow-clip" style={{ backgroundColor: 'var(--bg-base)' }}>
                  <div
                    className="deploy-bar h-full rounded-full"
                    style={{ '--p': (stepIndex + 1) / STEPS.length, backgroundColor: submitState === 'live' ? 'var(--status-ok)' : 'var(--accent-primary)' }}
                  />
                </div>
              </div>
            )}

            {result && (
              <div
                ref={resultRef}
                role={result.ok ? 'status' : 'alert'}
                className={`contact-result ${result.ok ? 'is-ok' : 'is-err'} p-4 rounded-lg text-sm`}
              >
                {result.ok ? (
                  <p><strong>Message sent.</strong> Thanks! I&rsquo;ll reply to {result.email}, usually within a day.</p>
                ) : result.limited ? (
                  <p>
                    <strong>You&rsquo;ve just sent me a message.</strong> I&rsquo;ll get back to you soon. If it&rsquo;s urgent, email me at{' '}
                    <a className="contact-result-link" href={`mailto:${state.email}`}>{state.email}</a>.
                  </p>
                ) : (
                  <p>
                    <strong>That didn&rsquo;t go through.</strong> Your message is still here.{' '}
                    <button type="button" className="contact-result-link" onClick={() => openMailApp()}>Send it from your email app</button>
                    {' '}or write to {state.email}.
                  </p>
                )}
              </div>
            )}

            <div className={SENDS_DIRECTLY ? 'contact-submit-row' : undefined}>
              {SENDS_DIRECTLY && (
                <div>
                  <div ref={captchaRef} className="contact-captcha" {...errorProps('captcha')}>
                    {captchaState !== 'ready' && (
                      <span className="contact-captcha-hint">
                        {captchaState === 'failed' ? 'The human check couldn\u2019t load.' : captchaState === 'loading' ? 'Loading the human check\u2026' : 'A quick human check appears here.'}
                      </span>
                    )}
                  </div>
                  {errorText('captcha')}
                </div>
              )}
              <button
                type="submit"
                disabled={submitState !== 'idle'}
                className="btn btn-primary-lime w-full justify-center disabled:opacity-50 disabled:cursor-not-allowed"
              >
                {submitState === 'idle' ? (SENDS_DIRECTLY ? 'Send message' : 'Write the email') : `${STEP_LABELS[submitState]}…`}
              </button>
            </div>
          </form>
        </div>
      </div>
    </section>
  );
};
