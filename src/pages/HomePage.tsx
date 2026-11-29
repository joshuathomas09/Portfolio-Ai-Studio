import React, { useRef, useState } from 'react';
import { motion } from 'motion/react';
import {
  ArrowRight,
  Bot,
  Check,
  Code2,
  Copy,
  Database,
  ExternalLink,
  FileSpreadsheet,
  GitBranch,
  KeyRound,
  LineChart,
  Mail,
  PieChart,
  RefreshCw,
  Send,
  Workflow,
} from 'lucide-react';
import { AnimatedTimeline } from '../components/AnimatedTimeline.tsx';
import { ResilientImage } from '../components/ResilientImage.tsx';
import { usePortfolio } from '../context/PortfolioContext.tsx';
import { getProjectCoverImage } from '../data/visuals.ts';

const SKILL_TILES = [
  { label: 'Power BI', sub: 'DAX & Dashboards', Icon: PieChart },
  { label: 'Python', sub: 'ML & Analytics', Icon: Code2 },
  { label: 'SQL', sub: 'Queries & Insights', Icon: Database },
  { label: 'Tableau', sub: 'Visual Stories', Icon: LineChart },
  { label: 'Excel', sub: 'Pivot & Modeling', Icon: FileSpreadsheet },
  { label: 'Power Automate', sub: 'Workflows', Icon: Workflow },
  { label: 'Copilot Studio', sub: 'AI Enablement', Icon: Bot },
  { label: 'GitHub', sub: 'Live Sync', Icon: GitBranch },
];

export function HomePage() {
  const {
    data,
    loading,
    syncing,
    quickSyncRevealed,
    adminToken,
    navigate,
    openProject,
    refreshFromGitHub,
    openPasscodeModal,
    showToast,
  } = usePortfolio();

  const [hiClicks, setHiClicks] = useState(0);
  const resetTimerRef = useRef<number | null>(null);

  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [subject, setSubject] = useState('');
  const [message, setMessage] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [formError, setFormError] = useState<string | null>(null);
  const [submitted, setSubmitted] = useState(false);

  const handleGreetingTap = () => {
    if (resetTimerRef.current) {
      window.clearTimeout(resetTimerRef.current);
    }
    const next = hiClicks + 1;
    if (next >= 8) {
      setHiClicks(0);
      openPasscodeModal();
      return;
    }
    setHiClicks(next);
    resetTimerRef.current = window.setTimeout(() => {
      setHiClicks(0);
    }, 6000);
  };

  const projects = data?.projects || [];
  const showcaseProjects = projects.slice(0, 6);
  const contactEmail = data?.contact.email || 'joshuathomas2722@gmail.com';

  const scrollToContact = () => {
    const el = document.getElementById('contact-me');
    if (el) {
      el.scrollIntoView({ behavior: 'smooth' });
    } else {
      navigate('contact');
    }
  };

  const handleCopyEmail = async () => {
    try {
      await navigator.clipboard.writeText(contactEmail);
      showToast('Copied email address');
    } catch {
      showToast('Copy unavailable in this browser context');
    }
  };

  const handleContactSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setFormError(null);
    if (name.trim().length < 2) {
      setFormError('Please enter your name (at least 2 characters).');
      return;
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
      setFormError('Please enter a valid email address.');
      return;
    }
    if (subject.trim().length < 3) {
      setFormError('Please enter a subject.');
      return;
    }
    if (message.trim().length < 10) {
      setFormError('Please write a message of at least 10 characters.');
      return;
    }

    try {
      setSubmitting(true);
      const res = await fetch('/api/contact', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name: name.trim(),
          email: email.trim(),
          subject: subject.trim(),
          message: message.trim(),
        }),
      });
      const json = await res.json();
      if (!res.ok) throw new Error(json.error || 'Could not send message.');
      setSubmitted(true);
      setName('');
      setEmail('');
      setSubject('');
      setMessage('');
      showToast('Message sent successfully');
    } catch (err) {
      setFormError(err instanceof Error ? err.message : 'Unable to send message.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div>
      {/* 1. Split Hero Section (tim-gesemann.dev placement + entrance animation) */}
      <section className="mx-auto max-w-6xl px-4 pb-16 pt-10 sm:px-6 sm:pb-24 sm:pt-16 lg:px-8">
        <div className="grid grid-cols-1 items-center gap-10 lg:grid-cols-12 lg:gap-12">
          <motion.div
            initial={{ opacity: 0, y: 18 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.4, ease: [0.16, 1, 0.3, 1] }}
            className="space-y-4 lg:col-span-7"
          >
            <p
              onClick={handleGreetingTap}
              className="font-display inline-block select-none text-2xl font-semibold text-[#A799F5] sm:text-3xl"
            >
              Hi!
            </p>
            <div className="space-y-1">
              <p className="text-base text-[#B9B0D0] sm:text-lg">my name is</p>
              <h1 className="font-display text-4xl font-bold tracking-tight text-white sm:text-6xl">
                {data?.profile.name || 'Joshua Thomas'}
              </h1>
            </div>

            <p className="font-display text-xl font-medium text-[#A799F5] sm:text-2xl">
              Freelancer · Open to Work
            </p>

            <p className="max-w-xl pt-2 text-base leading-relaxed text-[#B9B0D0]">
              I’m a freelance Data & AI Professional from Kerala turning complex datasets, Power BI & Tableau dashboards, Python predictive models, and Microsoft Power Platform workflows into clear business decisions.
            </p>

            <div className="flex flex-wrap items-center gap-4 pt-4">
              <button
                type="button"
                onClick={scrollToContact}
                className="btn-wipe-fill inline-flex min-h-[48px] cursor-pointer items-center justify-center gap-2.5 rounded-lg bg-[#8B7CE8] px-8 py-3 text-xs font-bold tracking-wider text-white uppercase focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#A799F5]"
              >
                <span>GET IN TOUCH</span>
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </button>

              <button
                type="button"
                onClick={() => navigate('projects')}
                className="inline-flex min-h-[48px] cursor-pointer items-center gap-2 rounded-lg border border-[#2B224A] bg-[#140F24] px-6 py-3 text-xs font-semibold tracking-wider text-white uppercase transition-colors hover:border-[#8B7CE8] hover:bg-[#1C1632]"
              >
                <span>Explore Projects</span>
              </button>

              {quickSyncRevealed && adminToken && (
                <button
                  type="button"
                  onClick={() => navigate('admin')}
                  className="inline-flex min-h-[48px] cursor-pointer items-center gap-2 rounded-lg border border-[#8B7CE8]/60 bg-[#1C1632] px-5 py-3 text-xs font-semibold tracking-wider text-[#A799F5] uppercase transition-colors hover:border-[#8B7CE8] hover:text-white"
                >
                  <KeyRound className="h-4 w-4" aria-hidden="true" />
                  <span>Quick Sync</span>
                </button>
              )}
            </div>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, scale: 0.97, y: 14 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            transition={{ duration: 0.45, delay: 0.08, ease: [0.16, 1, 0.3, 1] }}
            className="lg:col-span-5"
          >
            <div className="relative mx-auto aspect-[912/1162] w-full max-w-[440px] overflow-hidden rounded-2xl border border-[#2B224A] bg-[#140F24] lg:max-w-[912px]">
              <ResilientImage
                src={data?.profile.avatarUrl || '/api/github-asset?file=Joshua_Pic.png'}
                alt="Joshua Thomas portrait"
                fallbackTitle="Joshua Thomas"
                width={912}
                height={1162}
                className="aspect-[912/1162] h-full w-full"
              />
              <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#0B0814]/90 via-[#0B0814]/15 to-transparent" />
              <div className="absolute inset-x-0 bottom-0 p-5 sm:p-6">
                <p className="font-display text-base font-semibold text-white">
                  Freelancer · Open to Work
                </p>
                <p className="mt-1 text-xs text-[#B9B0D0]">
                  Data Analytics · Power Platform · Kozhikode / Remote
                </p>
              </div>
            </div>
          </motion.div>
        </div>

        {/* Impact Strip Below Hero Split */}
        <div className="mt-12 grid grid-cols-2 gap-px overflow-hidden rounded-2xl border border-[#2B224A] bg-[#2B224A] lg:grid-cols-4">
          <div className="bg-[#140F24] p-5 sm:p-6">
            <p className="font-mono-num text-2xl font-semibold text-white sm:text-3xl">
              20%
            </p>
            <p className="mt-1.5 text-xs text-[#B9B0D0]">
              Response efficiency gain via CRM analytics & tracking
            </p>
          </div>
          <div className="bg-[#140F24] p-5 sm:p-6">
            <p className="font-mono-num text-2xl font-semibold text-white sm:text-3xl">
              {loading ? '—' : projects.length}
            </p>
            <p className="mt-1.5 text-xs text-[#B9B0D0]">
              Portfolio projects synced live from GitHub repository
            </p>
          </div>
          <div className="bg-[#140F24] p-5 sm:p-6">
            <p className="font-mono-num text-2xl font-semibold text-white sm:text-3xl">
              {loading ? '—' : data?.certifications.length || 6}
            </p>
            <p className="mt-1.5 text-xs text-[#B9B0D0]">
              Verified Data Science, Copilot & GenAI credentials
            </p>
          </div>
          <div className="bg-[#140F24] p-5 sm:p-6">
            <p className="font-mono-num text-2xl font-semibold text-white sm:text-3xl">
              Open
            </p>
            <p className="mt-1.5 text-xs text-[#B9B0D0]">
              Available for freelance & full-time Data / AI roles
            </p>
          </div>
        </div>
      </section>

      {/* 2. Skills Band ("I'M GOOD AT THIS") */}
      <section
        id="skills"
        className="border-y border-[#2B224A] bg-[#140F24] py-20 sm:py-24"
      >
        <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
            <div>
              <p className="text-xs font-medium text-[#A799F5]">Core Stack</p>
              <h2 className="font-display mt-1.5 text-2xl font-semibold tracking-tight text-white sm:text-3xl">
                I’M GOOD AT THIS
              </h2>
            </div>
            <p className="text-xs text-[#8A80A5]">
              Select any capability to explore matching projects
            </p>
          </div>

          <div className="mt-10 grid grid-cols-2 gap-4 sm:grid-cols-4 lg:grid-cols-8">
            {SKILL_TILES.map((skill, idx) => {
              const Icon = skill.Icon;
              return (
                <motion.button
                  key={skill.label}
                  type="button"
                  onClick={() => navigate('projects')}
                  initial={{ opacity: 0, y: 12 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true, margin: '-40px' }}
                  transition={{
                    duration: 0.25,
                    delay: idx * 0.03,
                    ease: [0.16, 1, 0.3, 1],
                  }}
                  className="group flex min-h-[112px] cursor-pointer flex-col items-center justify-center gap-2.5 rounded-2xl border border-[#2B224A] bg-[#1C1632] p-4 text-center transition-all duration-200 hover:-translate-y-1 hover:scale-[1.03] hover:border-[#8B7CE8]"
                >
                  <Icon
                    className="h-7 w-7 text-[#A799F5] transition-colors group-hover:text-white"
                    aria-hidden="true"
                  />
                  <div>
                    <p className="text-xs font-semibold text-white">{skill.label}</p>
                    <p className="mt-0.5 text-[11px] text-[#8A80A5]">{skill.sub}</p>
                  </div>
                </motion.button>
              );
            })}
          </div>
        </div>
      </section>

      {/* 3. Work Grid ("THINGS I WORKED ON" — 3-column structured showcase) */}
      <section id="work" className="bg-[#0B0814] py-20 sm:py-28">
        <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
            <div>
              <p className="text-xs font-medium text-[#A799F5]">
                Auto-Seeded from GitHub
              </p>
              <h2 className="font-display mt-1.5 text-2xl font-semibold tracking-tight text-white sm:text-3xl">
                THINGS I WORKED ON
              </h2>
            </div>

            <div className="flex flex-wrap items-center gap-3">
              <button
                type="button"
                onClick={refreshFromGitHub}
                disabled={syncing}
                className="inline-flex min-h-[40px] cursor-pointer items-center gap-2 rounded-lg border border-[#2B224A] bg-[#140F24] px-3.5 py-2 text-xs font-medium text-[#B9B0D0] transition-colors hover:border-[#8B7CE8] hover:text-white disabled:opacity-60"
              >
                <RefreshCw
                  className={`h-3.5 w-3.5 ${syncing ? 'animate-spin' : ''}`}
                  aria-hidden="true"
                />
                <span>{syncing ? 'Syncing...' : 'Sync GitHub'}</span>
              </button>
              <button
                type="button"
                onClick={() => navigate('projects')}
                className="inline-flex min-h-[40px] cursor-pointer items-center gap-2 text-sm font-medium text-[#A799F5] transition-colors hover:text-white"
              >
                <span>All {projects.length} projects</span>
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </button>
            </div>
          </div>

          <div className="mt-10 grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
            {showcaseProjects.map((project, idx) => {
              const cover = getProjectCoverImage(project);
              return (
                <motion.article
                  key={project.id}
                  initial={{ opacity: 0, y: 18 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true, margin: '-40px' }}
                  transition={{
                    duration: 0.3,
                    delay: idx * 0.04,
                    ease: [0.16, 1, 0.3, 1],
                  }}
                  onClick={() => openProject(project)}
                  role="button"
                  tabIndex={0}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter' || e.key === ' ') {
                      e.preventDefault();
                      openProject(project);
                    }
                  }}
                  className="group flex cursor-pointer flex-col overflow-hidden rounded-2xl border border-[#2B224A] bg-[#140F24] transition-all duration-200 hover:-translate-y-1 hover:border-[#8B7CE8] hover:bg-[#1C1632] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#8B7CE8]"
                >
                  <div className="relative aspect-[4/3] overflow-hidden">
                    <ResilientImage
                      src={cover}
                      alt={`${project.title} preview`}
                      fallbackTitle={project.title}
                      className="h-full w-full transition-transform duration-300 group-hover:scale-[1.03]"
                    />
                    <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#140F24] via-transparent to-transparent opacity-80" />
                  </div>

                  <div className="flex flex-1 flex-col justify-between p-6">
                    <div>
                      <h3 className="font-display text-lg font-semibold text-white transition-colors group-hover:text-[#A799F5]">
                        {project.title}
                      </h3>
                      <p className="mt-2.5 line-clamp-3 text-sm leading-relaxed text-[#B9B0D0]">
                        {project.summary}
                      </p>
                    </div>

                    <div className="mt-6 flex items-end justify-between gap-4 border-t border-[#2B224A] pt-4">
                      <p className="text-xs text-[#8A80A5]">
                        {project.tools.slice(0, 4).join(' · ')}
                      </p>
                      <span className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border border-[#2B224A] bg-[#0B0814] text-[#A799F5] transition-colors group-hover:border-[#8B7CE8] group-hover:text-white">
                        <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
                      </span>
                    </div>
                  </div>
                </motion.article>
              );
            })}
          </div>
        </div>
      </section>

      {/* 4. Scroll-Drawn Animated Timeline */}
      <AnimatedTimeline />

      {/* 5. Credentials Snapshot Band */}
      <section className="bg-[#0B0814] py-16 sm:py-20">
        <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
            <div>
              <p className="text-xs font-medium text-[#A799F5]">
                Verified Learning
              </p>
              <h2 className="font-display mt-1.5 text-2xl font-semibold tracking-tight text-white sm:text-3xl">
                CREDENTIALS & CERTIFICATIONS
              </h2>
            </div>
            <button
              type="button"
              onClick={() => navigate('credentials')}
              className="inline-flex min-h-[40px] cursor-pointer items-center gap-2 self-start text-sm font-medium text-[#A799F5] transition-colors hover:text-white sm:self-auto"
            >
              <span>View all {data?.certifications.length || 6} PDFs & CV</span>
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </button>
          </div>

          <div className="mt-8 grid grid-cols-1 gap-4 md:grid-cols-3">
            {(data?.certifications || []).slice(0, 3).map((cert) => (
              <a
                key={cert.id}
                href={cert.url}
                target="_blank"
                rel="noopener noreferrer"
                className="flex flex-col justify-between rounded-xl border border-[#2B224A] bg-[#140F24] p-5 transition-colors hover:border-[#8B7CE8]"
              >
                <div>
                  <p className="text-xs font-medium text-[#A799F5]">{cert.issuer}</p>
                  <p className="font-display mt-1.5 text-base font-semibold text-white">
                    {cert.title}
                  </p>
                </div>
                <p className="mt-4 text-xs text-[#8A80A5]">Inspect PDF on GitHub</p>
              </a>
            ))}
          </div>
        </div>
      </section>

      {/* 6. Centered Contact Section ("CONTACT ME" — Tim Gesemann layout + char counters) */}
      <section
        id="contact-me"
        className="border-t border-[#2B224A] bg-[#140F24] py-20 sm:py-24"
      >
        <div className="mx-auto max-w-2xl px-4 sm:px-6 lg:px-8">
          <div className="text-center">
            <p className="text-xs font-medium text-[#A799F5]">
              Freelancer · Open to Work
            </p>
            <h2 className="font-display mt-1.5 text-2xl font-semibold tracking-tight text-white sm:text-3xl">
              CONTACT ME
            </h2>
            <p className="mt-2.5 text-sm text-[#B9B0D0]">
              Looking for a Data Analyst, Power BI developer, or Power Platform automation freelancer? Send a message directly below.
            </p>
          </div>

          <div className="mt-6 flex flex-wrap items-center justify-center gap-3 text-xs">
            <button
              type="button"
              onClick={handleCopyEmail}
              className="inline-flex min-h-[38px] cursor-pointer items-center gap-2 rounded-lg border border-[#2B224A] bg-[#1C1632] px-3.5 py-1.5 text-[#F8F7FC] transition-colors hover:border-[#8B7CE8]"
            >
              <Mail className="h-3.5 w-3.5 text-[#A799F5]" aria-hidden="true" />
              <span>{contactEmail}</span>
              <Copy className="h-3 w-3 text-[#8A80A5]" aria-hidden="true" />
            </button>
            <a
              href={data?.contact.linkedinUrl || 'https://www.linkedin.com/in/joshuathom27/'}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex min-h-[38px] items-center gap-1.5 rounded-lg border border-[#2B224A] bg-[#1C1632] px-3.5 py-1.5 text-[#F8F7FC] transition-colors hover:border-[#8B7CE8]"
            >
              <span>LinkedIn</span>
              <ExternalLink className="h-3 w-3 text-[#A799F5]" aria-hidden="true" />
            </a>
          </div>

          <div className="mt-8 rounded-2xl border border-[#2B224A] bg-[#0B0814] p-6 sm:p-8">
            {submitted ? (
              <div className="space-y-4 py-6 text-center">
                <div className="mx-auto flex h-11 w-11 items-center justify-center rounded-xl border border-[#8B7CE8]/50 bg-[#1C1632] text-[#A799F5]">
                  <Check className="h-5 w-5" aria-hidden="true" />
                </div>
                <p className="font-display text-lg font-semibold text-white">
                  Message received
                </p>
                <p className="text-sm text-[#B9B0D0]">
                  Thank you for reaching out. I’ll respond shortly.
                </p>
                <button
                  type="button"
                  onClick={() => setSubmitted(false)}
                  className="inline-flex min-h-[40px] cursor-pointer items-center rounded-lg border border-[#2B224A] bg-[#140F24] px-4 py-2 text-xs font-medium text-white hover:border-[#8B7CE8]"
                >
                  Send another message
                </button>
              </div>
            ) : (
              <form onSubmit={handleContactSubmit} noValidate className="space-y-4">
                <div>
                  <div className="flex items-center justify-between text-xs text-[#8A80A5]">
                    <label htmlFor="home-name">Name</label>
                    <span className="font-mono-num">{name.length}/80</span>
                  </div>
                  <input
                    id="home-name"
                    type="text"
                    maxLength={80}
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="name"
                    className="mt-1.5 min-h-[44px] w-full rounded-xl border border-[#2B224A] bg-[#140F24] px-4 text-sm text-white placeholder-[#8A80A5] focus:border-[#8B7CE8] focus:outline-none"
                  />
                </div>

                <div>
                  <div className="flex items-center justify-between text-xs text-[#8A80A5]">
                    <label htmlFor="home-email">E-mail address</label>
                    <span className="font-mono-num">{email.length}/120</span>
                  </div>
                  <input
                    id="home-email"
                    type="email"
                    maxLength={120}
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="e-mail address"
                    className="mt-1.5 min-h-[44px] w-full rounded-xl border border-[#2B224A] bg-[#140F24] px-4 text-sm text-white placeholder-[#8A80A5] focus:border-[#8B7CE8] focus:outline-none"
                  />
                </div>

                <div>
                  <div className="flex items-center justify-between text-xs text-[#8A80A5]">
                    <label htmlFor="home-subject">Subject</label>
                    <span className="font-mono-num">{subject.length}/120</span>
                  </div>
                  <input
                    id="home-subject"
                    type="text"
                    maxLength={120}
                    value={subject}
                    onChange={(e) => setSubject(e.target.value)}
                    placeholder="subject"
                    className="mt-1.5 min-h-[44px] w-full rounded-xl border border-[#2B224A] bg-[#140F24] px-4 text-sm text-white placeholder-[#8A80A5] focus:border-[#8B7CE8] focus:outline-none"
                  />
                </div>

                <div>
                  <div className="flex items-center justify-between text-xs text-[#8A80A5]">
                    <label htmlFor="home-message">Message</label>
                    <span className="font-mono-num">{message.length}/500</span>
                  </div>
                  <textarea
                    id="home-message"
                    rows={4}
                    maxLength={500}
                    value={message}
                    onChange={(e) => setMessage(e.target.value)}
                    placeholder="message"
                    className="mt-1.5 w-full rounded-xl border border-[#2B224A] bg-[#140F24] p-4 text-sm text-white placeholder-[#8A80A5] focus:border-[#8B7CE8] focus:outline-none"
                  />
                </div>

                {formError && (
                  <p
                    role="alert"
                    className="rounded-lg border border-rose-500/40 bg-rose-950/30 px-4 py-2.5 text-xs text-rose-200"
                  >
                    {formError}
                  </p>
                )}

                <button
                  type="submit"
                  disabled={submitting}
                  className="btn-wipe-fill inline-flex min-h-[46px] w-full cursor-pointer items-center justify-center gap-2 rounded-lg bg-[#8B7CE8] px-6 py-2.5 text-xs font-bold tracking-wider text-white uppercase disabled:opacity-60"
                >
                  <Send className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>{submitting ? 'Sending...' : 'Send Message'}</span>
                </button>
              </form>
            )}
          </div>
        </div>
      </section>
    </div>
  );
}
