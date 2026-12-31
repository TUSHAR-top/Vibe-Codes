import { FormEvent, useState } from 'react';
import { motion } from 'framer-motion';
import { ArrowUpRight, Check, Copy } from 'lucide-react';
import { CERTIFICATIONS_DATA, CONTACT_DATA } from '../data/portfolioData';
import { useIstClock } from '../hooks/useIstClock';

interface CertsAndContactProps {
  onCopyEmail: () => void;
  copiedEmail: boolean;
}

export function CertsAndContactSection({ onCopyEmail, copiedEmail }: CertsAndContactProps) {
  const istTime = useIstClock();
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [company, setCompany] = useState('');
  const [message, setMessage] = useState('');
  const [honeypot, setHoneypot] = useState('');
  const [humanChecked, setHumanChecked] = useState(false);
  const [statusMsg, setStatusMsg] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (honeypot) return; // Bot trap
    if (!humanChecked) {
      setStatusMsg('Please confirm the quick human check before sending.');
      return;
    }

    setSubmitting(true);
    setStatusMsg(null);

    if (CONTACT_DATA.formEndpoint && CONTACT_DATA.web3formsAccessKey) {
      try {
        const res = await fetch(CONTACT_DATA.formEndpoint, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
          body: JSON.stringify({
            access_key: CONTACT_DATA.web3formsAccessKey,
            subject: `[tusharagrawal.ai] ${company ? `${company} — ` : ''}Message from ${name}`,
            from_name: name,
            name,
            email,
            company,
            message,
          }),
        });
        const data = (await res.json()) as { success?: boolean; message?: string };
        if (res.ok && data.success) {
          setStatusMsg('Message sent! I will get back to you shortly.');
          setName('');
          setEmail('');
          setCompany('');
          setMessage('');
          setHumanChecked(false);
          setSubmitting(false);
          return;
        }
        setStatusMsg(data.message || 'Could not send message. Please try again.');
        setSubmitting(false);
        return;
      } catch {
        // Fall through to mailto fallback message
      }
    }

    setSubmitting(false);
    setStatusMsg(
      'Ready to send via your email client, or copy tushar.p.agrawall@gmail.com directly.'
    );
    const subject = encodeURIComponent(
      `[tusharagrawal.ai] ${company ? `${company} — ` : ''}Message from ${name}`
    );
    const body = encodeURIComponent(`From: ${name} (${email})\n\n${message}`);
    window.location.href = `mailto:${CONTACT_DATA.email}?subject=${subject}&body=${body}`;
  };

  const directChannels = [
    { label: 'EMAIL', value: CONTACT_DATA.email, href: `mailto:${CONTACT_DATA.email}` },
    {
      label: 'PHONE',
      value: CONTACT_DATA.phone,
      href: `tel:${CONTACT_DATA.phone.replace(/\s+/g, '')}`,
    },
    { label: 'GITHUB', value: CONTACT_DATA.githubDisplay, href: CONTACT_DATA.github },
    { label: 'LINKEDIN', value: CONTACT_DATA.linkedin, href: CONTACT_DATA.linkedin },
    { label: 'CREDLY', value: CONTACT_DATA.credly, href: CONTACT_DATA.credly },
    {
      label: 'RÉSUMÉ',
      value: 'Download PDF',
      href: CONTACT_DATA.resumeUrl,
      download: 'Tushar_Agrawal_Resume.pdf',
    },
  ];

  return (
    <>
      {/* Section 6: Certifications & Awards */}
      <section id="certs" className="mx-auto max-w-6xl px-4 py-16 sm:px-6">
        <motion.div
          initial={{ opacity: 0, y: 18 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.15 }}
          transition={{ duration: 0.45 }}
        >
          <div className="flex items-center gap-3">
            <span className="h-0.5 w-6" style={{ backgroundColor: 'var(--accent)' }} />
            <span className="font-mono text-xs uppercase tracking-[0.08em] text-muted">
              CREDENTIALS — VERIFIED IN THE CLOUD
            </span>
          </div>

          <h2 className="mt-4 font-display text-3xl font-bold tracking-[-0.03em] sm:text-4xl">
            <span className="text-ink">13+ certifications. </span>
            <span className="text-muted">And a couple trophies.</span>
          </h2>

          {/* Featured Honors Banner */}
          <div className="blueprint-border mt-8 flex flex-wrap items-center gap-3 rounded-2xl border border-hairline bg-surface p-4 sm:p-5">
            {CERTIFICATIONS_DATA.honors.map((honor) => (
              <span
                key={honor}
                className="blueprint-border rounded-full border border-hairline bg-paper px-3.5 py-1.5 font-mono text-xs font-medium text-ink transition-colors hover:border-accent"
              >
                {honor}
              </span>
            ))}
          </div>

          {/* Two-Column Certifications Grid */}
          <div className="mt-6 grid gap-6 md:grid-cols-2">
            <div className="blueprint-border rounded-2xl border border-hairline bg-surface p-5 sm:p-6">
              <h3 className="mb-4 font-mono text-xs font-semibold uppercase tracking-[0.08em] text-accent-text">
                Cloud &amp; Architecture
              </h3>
              <ul className="divide-y divide-hairline">
                {CERTIFICATIONS_DATA.cloudAndArch.map((cert) => (
                  <li
                    key={cert.name}
                    className="flex items-center justify-between gap-3 py-3 text-sm transition-colors hover:text-accent-text"
                  >
                    <span className="font-medium text-ink">{cert.name}</span>
                    <span className="shrink-0 font-mono text-[11px] text-muted">{cert.issuer}</span>
                  </li>
                ))}
              </ul>
            </div>

            <div className="blueprint-border rounded-2xl border border-hairline bg-surface p-5 sm:p-6">
              <h3 className="mb-4 font-mono text-xs font-semibold uppercase tracking-[0.08em] text-accent-text">
                AI, ML &amp; Security
              </h3>
              <ul className="divide-y divide-hairline">
                {CERTIFICATIONS_DATA.aiMlSecurity.map((cert) => (
                  <li
                    key={cert.name}
                    className="flex items-center justify-between gap-3 py-3 text-sm transition-colors hover:text-accent-text"
                  >
                    <span className="font-medium text-ink">{cert.name}</span>
                    <span className="shrink-0 font-mono text-[11px] text-muted">{cert.issuer}</span>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </motion.div>
      </section>

      {/* Section 7A: Full-Width Infinite Kinetic Marquee */}
      <div className="marquee-wrapper my-8 overflow-hidden border-y border-hairline bg-surface py-5 select-none">
        <div className="marquee-track">
          {[0, 1].map((dup) => (
            <div key={dup} className="flex items-center gap-6 pr-6">
              <span className="font-display text-3xl font-extrabold uppercase tracking-tight text-ink sm:text-5xl">
                LET&apos;S BUILD SOMETHING THAT EARNS ITS KEEP
              </span>
              <span className="text-2xl sm:text-4xl" style={{ color: 'var(--accent)' }}>
                ✦
              </span>
              <span className="text-stroke-ink font-display text-3xl font-extrabold uppercase tracking-tight sm:text-5xl">
                SHIP AGENTS THAT ACTUALLY WORK
              </span>
              <span className="text-2xl sm:text-4xl" style={{ color: 'var(--accent)' }}>
                ✦
              </span>
            </div>
          ))}
        </div>
      </div>

      {/* Section 7B: Contact */}
      <section id="contact" className="mx-auto max-w-6xl px-4 py-16 sm:px-6">
        <motion.div
          initial={{ opacity: 0, y: 18 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.15 }}
          transition={{ duration: 0.45 }}
        >
          <div className="flex items-center gap-3">
            <span className="h-0.5 w-6" style={{ backgroundColor: 'var(--accent)' }} />
            <span className="font-mono text-xs uppercase tracking-[0.08em] text-muted">
              CONTACT
            </span>
          </div>

          <h2 className="mt-4 max-w-2xl font-display text-4xl font-extrabold leading-[1.04] tracking-[-0.03em] text-ink sm:text-5xl">
            Hiring an AI engineer who&apos;s serious about{' '}
            <span
              className="text-accent-text underline decoration-2 underline-offset-4"
              style={{ textDecorationColor: 'var(--accent)' }}
            >
              shipping
            </span>
            ?
            <br />
            Let&apos;s talk.
          </h2>

          <div className="mt-10 grid gap-10 lg:grid-cols-[1.1fr_0.9fr]">
            {/* Left: Contact Form */}
            <form
              onSubmit={handleSubmit}
              className="blueprint-border space-y-4 rounded-2xl border border-hairline bg-surface p-6"
            >
              {/* Hidden honeypot */}
              <input
                type="text"
                name="website"
                value={honeypot}
                onChange={(e) => setHoneypot(e.target.value)}
                tabIndex={-1}
                autoComplete="off"
                className="hidden"
                aria-hidden="true"
              />

              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <label className="mb-1.5 block font-mono text-[10px] uppercase tracking-wider text-muted">
                    NAME *
                  </label>
                  <input
                    required
                    type="text"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="Ada Lovelace"
                    className="blueprint-border w-full rounded-xl border border-hairline bg-paper px-3.5 py-2.5 text-sm text-ink placeholder:text-muted/60 focus:border-ink focus:outline-none"
                  />
                </div>
                <div>
                  <label className="mb-1.5 block font-mono text-[10px] uppercase tracking-wider text-muted">
                    EMAIL *
                  </label>
                  <input
                    required
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="ada@company.ai"
                    className="blueprint-border w-full rounded-xl border border-hairline bg-paper px-3.5 py-2.5 text-sm text-ink placeholder:text-muted/60 focus:border-ink focus:outline-none"
                  />
                </div>
              </div>

              <div>
                <label className="mb-1.5 block font-mono text-[10px] uppercase tracking-wider text-muted">
                  COMPANY / ROLE (optional)
                </label>
                <input
                  type="text"
                  value={company}
                  onChange={(e) => setCompany(e.target.value)}
                  placeholder="Staff AI Engineer · Acme Corp"
                  className="blueprint-border w-full rounded-xl border border-hairline bg-paper px-3.5 py-2.5 text-sm text-ink placeholder:text-muted/60 focus:border-ink focus:outline-none"
                />
              </div>

              <div>
                <label className="mb-1.5 block font-mono text-[10px] uppercase tracking-wider text-muted">
                  WHAT&apos;S THE ROLE / PROJECT? *
                </label>
                <textarea
                  required
                  rows={4}
                  value={message}
                  onChange={(e) => setMessage(e.target.value)}
                  placeholder="Tell me about the team, agentic stack, or problem space..."
                  className="blueprint-border w-full rounded-xl border border-hairline bg-paper px-3.5 py-2.5 text-sm text-ink placeholder:text-muted/60 focus:border-ink focus:outline-none"
                />
              </div>

              {/* Clean Client-Side Human Check */}
              <label className="flex cursor-pointer items-center gap-2.5 font-mono text-xs text-muted">
                <input
                  type="checkbox"
                  checked={humanChecked}
                  onChange={(e) => setHumanChecked(e.target.checked)}
                  className="h-4 w-4 accent-amber-400"
                />
                <span>I&apos;m a human (not an unprompted scraper)</span>
              </label>

              {statusMsg && (
                <div className="rounded-xl border border-hairline bg-paper px-3.5 py-2 font-mono text-xs text-ink">
                  {statusMsg}
                </div>
              )}

              <button
                type="submit"
                disabled={submitting}
                className="inline-flex items-center gap-2 rounded-full bg-ink px-6 py-3 font-mono text-xs font-semibold uppercase tracking-wider text-paper transition-colors hover:bg-accent hover:text-[#111111] disabled:opacity-60"
              >
                <span>{submitting ? 'Sending...' : 'Send message ↗'}</span>
              </button>
            </form>

            {/* Right: Direct Channels */}
            <div className="blueprint-border flex flex-col justify-between rounded-2xl border border-hairline bg-surface p-6">
              <div>
                <div className="mb-4 flex items-center justify-between">
                  <span className="font-mono text-xs font-semibold uppercase tracking-[0.08em] text-muted">
                    DIRECT CHANNELS
                  </span>
                  <button
                    type="button"
                    onClick={onCopyEmail}
                    className={`blueprint-border inline-flex items-center gap-1.5 rounded-full border px-3 py-1 font-mono text-xs font-medium transition-colors ${
                      copiedEmail
                        ? 'border-transparent bg-accent text-[#111111]'
                        : 'border-hairline bg-paper text-ink hover:border-ink'
                    }`}
                  >
                    {copiedEmail ? (
                      <>
                        <span>Copied</span>
                        <Check className="h-3 w-3" />
                      </>
                    ) : (
                      <>
                        <span>Copy email</span>
                        <Copy className="h-3 w-3" />
                      </>
                    )}
                  </button>
                </div>

                <div className="divide-y divide-hairline border-t border-hairline">
                  {directChannels.map((ch) => {
                    const isPlaceholder = ch.href.startsWith('[');
                    return (
                      <a
                        key={ch.label}
                        href={isPlaceholder ? '#contact' : ch.href}
                        target={ch.href.startsWith('http') ? '_blank' : undefined}
                        rel={ch.href.startsWith('http') ? 'noopener noreferrer' : undefined}
                        download={ch.download}
                        data-cursor-label={isPlaceholder ? undefined : 'View ↗'}
                        className="group flex items-center justify-between gap-3 py-3.5 transition-colors hover:text-accent-text"
                      >
                        <span className="font-mono text-[11px] uppercase tracking-wider text-muted">
                          {ch.label}
                        </span>
                        <span className="flex items-center gap-1.5 truncate font-mono text-xs font-medium text-ink group-hover:text-accent-text">
                          <span className="truncate">{ch.value}</span>
                          <ArrowUpRight className="h-3.5 w-3.5 shrink-0" />
                        </span>
                      </a>
                    );
                  })}
                </div>
              </div>
            </div>
          </div>
        </motion.div>
      </section>

      {/* Minimal Monospace Footer */}
      <footer className="border-t border-hairline bg-surface/60">
        <div className="mx-auto flex max-w-6xl flex-col items-center justify-between gap-3 px-4 py-6 font-mono text-[11px] uppercase tracking-wider text-muted sm:flex-row sm:px-6">
          <span>© 2027 TUSHAR AGRAWAL</span>
          <span>
            GURUGRAM · {istTime} ·{' '}
            <a
              href={CONTACT_DATA.resumeUrl}
              download="Tushar_Agrawal_Resume.pdf"
              className="text-ink hover:text-accent-text"
            >
              /RESUME
            </a>
          </span>
          <span>SHIP WHAT MATTERS · STAY OBSESSED</span>
        </div>
      </footer>
    </>
  );
}
