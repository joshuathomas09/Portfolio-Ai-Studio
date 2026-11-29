import { useMemo, useState } from 'react';
import {
  ArrowRight,
  ChevronDown,
  ChevronUp,
  ExternalLink,
  FolderGit2,
  RefreshCw,
  Search,
} from 'lucide-react';
import { ResilientImage } from '../components/ResilientImage.tsx';
import { usePortfolio } from '../context/PortfolioContext.tsx';
import { getProjectCoverImage } from '../data/visuals.ts';
import type { ProjectCategory } from '../types/portfolio.ts';

const CATEGORIES: ProjectCategory[] = [
  'All',
  'AI & Automation',
  'BI & Dashboards',
  'Python & ML',
  'Excel & Analytics',
];

export function ProjectsPage() {
  const { data, loading, syncing, openProject, refreshFromGitHub } = usePortfolio();
  const [selectedCategory, setSelectedCategory] = useState<ProjectCategory>('All');
  const [searchQuery, setSearchQuery] = useState('');
  const [showGuide, setShowGuide] = useState(false);

  const projects = data?.projects || [];

  const filteredProjects = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return projects.filter((proj) => {
      const matchesCat =
        selectedCategory === 'All' || proj.category === selectedCategory;
      if (!matchesCat) return false;
      if (!q) return true;
      const haystack = `${proj.title} ${proj.summary} ${proj.tools.join(' ')} ${proj.category}`.toLowerCase();
      return haystack.includes(q);
    });
  }, [projects, selectedCategory, searchQuery]);

  const syncedDate = data?.syncMeta.lastSyncedAt
    ? new Date(data.syncMeta.lastSyncedAt).toLocaleTimeString([], {
        hour: '2-digit',
        minute: '2-digit',
      })
    : '—';

  return (
    <div className="mx-auto max-w-6xl space-y-12 px-4 pt-10 sm:px-6 sm:pt-14 lg:px-8">
      {/* Header + GitHub Sync Bar */}
      <div className="flex flex-col gap-6 border-b border-[#2B224A] pb-8 lg:flex-row lg:items-end lg:justify-between">
        <div>
          <p className="text-xs font-medium text-[#A799F5]">
            Portfolio Archive · Live GitHub Sync
          </p>
          <h1 className="font-display mt-1.5 text-3xl font-semibold tracking-tight text-white sm:text-4xl">
            Projects & Case Studies
          </h1>
          <p className="mt-2.5 max-w-2xl text-sm leading-relaxed text-[#B9B0D0] sm:text-base">
            Curated analytics, machine learning, BI dashboards, and enterprise automation solutions—seeded directly from{' '}
            <span className="font-mono-num text-white">
              {data?.syncMeta.repoFullName || 'joshuathomas09/JoshuaThomas_Portfolio'}
            </span>
            .
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <span className="font-mono-num text-xs text-[#8A80A5]">
            Synced {syncedDate} · {projects.length} items
          </span>
          <button
            type="button"
            onClick={refreshFromGitHub}
            disabled={syncing}
            className="inline-flex min-h-[42px] cursor-pointer items-center gap-2 rounded-lg bg-[#8B7CE8] px-4 py-2 text-xs font-semibold text-white transition-colors hover:bg-[#7968DC] disabled:opacity-60"
          >
            <RefreshCw
              className={`h-3.5 w-3.5 ${syncing ? 'animate-spin' : ''}`}
              aria-hidden="true"
            />
            <span>{syncing ? 'Syncing...' : 'Sync GitHub'}</span>
          </button>
          <a
            href={
              data?.contact.repoUrl ||
              'https://github.com/joshuathomas09/JoshuaThomas_Portfolio'
            }
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex min-h-[42px] items-center gap-1.5 rounded-lg border border-[#2B224A] bg-[#140F24] px-4 py-2 text-xs font-medium text-white transition-colors hover:border-[#8B7CE8]"
          >
            <span>GitHub Repo</span>
            <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
          </a>
        </div>
      </div>

      {/* Filter Tabs & Search */}
      <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
        <div
          role="tablist"
          aria-label="Filter projects by category"
          className="flex flex-wrap items-center gap-1.5 rounded-xl border border-[#2B224A] bg-[#140F24] p-1.5"
        >
          {CATEGORIES.map((cat) => {
            const active = selectedCategory === cat;
            return (
              <button
                key={cat}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => setSelectedCategory(cat)}
                className={`min-h-[38px] cursor-pointer whitespace-nowrap rounded-lg px-3.5 py-1.5 text-xs font-medium transition-colors duration-150 ${
                  active
                    ? 'bg-[#8B7CE8] text-white'
                    : 'text-[#B9B0D0] hover:bg-[#1C1632] hover:text-white'
                }`}
              >
                {cat}
              </button>
            );
          })}
        </div>

        <div className="relative w-full lg:w-72">
          <Search
            className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#8A80A5]"
            aria-hidden="true"
          />
          <input
            type="search"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search tools or projects..."
            aria-label="Search projects"
            className="min-h-[44px] w-full rounded-xl border border-[#2B224A] bg-[#140F24] pl-10 pr-4 text-sm text-white placeholder-[#8A80A5] focus:border-[#8B7CE8] focus:outline-none"
          />
        </div>
      </div>

      {/* Loading / Empty / Project Grid */}
      {loading && projects.length === 0 ? (
        <div className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
          {[1, 2, 3].map((n) => (
            <div
              key={n}
              className="h-80 rounded-2xl border border-[#2B224A] bg-[#140F24]"
            />
          ))}
        </div>
      ) : filteredProjects.length === 0 ? (
        <div className="rounded-2xl border border-[#2B224A] bg-[#140F24] p-10 text-center">
          <p className="font-display text-lg font-semibold text-white">
            No matching projects found
          </p>
          <p className="mt-2 text-sm text-[#B9B0D0]">
            Try clearing your search filter or switching back to All categories.
          </p>
          <button
            type="button"
            onClick={() => {
              setSelectedCategory('All');
              setSearchQuery('');
            }}
            className="mt-5 inline-flex min-h-[42px] cursor-pointer items-center rounded-lg bg-[#8B7CE8] px-4 py-2 text-xs font-semibold text-white hover:bg-[#7968DC]"
          >
            Reset Filters
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
          {filteredProjects.map((project) => {
            const cover = getProjectCoverImage(project);
            return (
              <article
                key={project.id}
                onClick={() => openProject(project)}
                role="button"
                tabIndex={0}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' || e.key === ' ') {
                    e.preventDefault();
                    openProject(project);
                  }
                }}
                className="group flex cursor-pointer flex-col overflow-hidden rounded-2xl border border-[#2B224A] bg-[#140F24] transition-colors duration-200 hover:border-[#8B7CE8]/70 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#8B7CE8]"
              >
                <div className="relative aspect-[4/3] overflow-hidden">
                  <ResilientImage
                    src={cover}
                    alt={`${project.title} preview`}
                    fallbackTitle={project.title}
                    className="h-full w-full transition-transform duration-300 group-hover:scale-[1.02]"
                  />
                  <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#140F24] via-transparent to-transparent opacity-75" />
                </div>

                <div className="flex flex-1 flex-col justify-between p-6">
                  <div>
                    <div className="flex flex-wrap items-center gap-2 text-xs text-[#8A80A5]">
                      <span className="font-medium text-[#A799F5]">
                        {project.category}
                      </span>
                      {project.featured && (
                        <>
                          <span aria-hidden="true">·</span>
                          <span className="text-[#F8F7FC]">Featured</span>
                        </>
                      )}
                      {project.source !== 'readme' && (
                        <>
                          <span aria-hidden="true">·</span>
                          <span>Auto-seeded</span>
                        </>
                      )}
                    </div>

                    <h2 className="font-display mt-2 text-lg font-semibold text-white transition-colors group-hover:text-[#A799F5]">
                      {project.title}
                    </h2>

                    <p className="mt-2 line-clamp-3 text-sm leading-relaxed text-[#B9B0D0]">
                      {project.summary}
                    </p>

                    <p className="mt-3 text-xs text-[#8A80A5]">
                      {project.tools.slice(0, 4).join(' · ')}
                    </p>
                  </div>

                  <div className="mt-5 flex items-center justify-between border-t border-[#2B224A] pt-4 text-xs font-medium text-white">
                    <span>Open details</span>
                    <ArrowRight
                      className="h-4 w-4 text-[#A799F5] transition-transform duration-150 group-hover:translate-x-1"
                      aria-hidden="true"
                    />
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      )}

      {/* Collapsible Auto-Seeding Guide for Joshua */}
      <section className="rounded-2xl border border-[#2B224A] bg-[#140F24]">
        <button
          type="button"
          onClick={() => setShowGuide((prev) => !prev)}
          aria-expanded={showGuide}
          className="flex min-h-[56px] w-full cursor-pointer items-center justify-between gap-4 px-6 py-4 text-left"
        >
          <div className="flex items-center gap-3">
            <FolderGit2 className="h-5 w-5 text-[#A799F5]" aria-hidden="true" />
            <div>
              <p className="font-display text-sm font-semibold text-white">
                How new projects sync automatically from README.md
              </p>
              <p className="text-xs text-[#8A80A5]">
                Only projects added to your README.md appear here—random repo files stay ignored
              </p>
            </div>
          </div>
          {showGuide ? (
            <ChevronUp className="h-5 w-5 shrink-0 text-[#B9B0D0]" aria-hidden="true" />
          ) : (
            <ChevronDown className="h-5 w-5 shrink-0 text-[#B9B0D0]" aria-hidden="true" />
          )}
        </button>

        {showGuide && (
          <div className="space-y-4 border-t border-[#2B224A] px-6 py-5 text-sm leading-relaxed text-[#B9B0D0]">
            <p>
              1. <strong className="text-white">Upload any supporting files first:</strong> Push your dashboard screenshots, PDFs, notebooks, or Excel workbooks to{' '}
              <code className="font-mono-num text-[#A799F5]">joshuathomas09/JoshuaThomas_Portfolio</code>. Unreferenced files or personal photos will never appear as projects on their own.
            </p>
            <p>
              2. <strong className="text-white">Publish the project in README.md:</strong> Under{' '}
              <code className="font-mono-num text-[#A799F5]">## Projects</code>, add a new{' '}
              <code className="font-mono-num text-[#A799F5]">### Project Title – [Tool]</code>{' '}
              section with bullet points, screenshots (<code className="font-mono-num text-[#A799F5]">![image](file.png)</code>), and an artifact link.
            </p>
            <p>
              3. <strong className="text-white">Automatic sync:</strong> As soon as you commit the updated <code className="font-mono-num text-[#A799F5]">README.md</code>, the new project automatically seeds into the portfolio (click <strong className="text-white">Sync GitHub</strong> anytime for an immediate refresh).
            </p>
          </div>
        )}
      </section>
    </div>
  );
}
