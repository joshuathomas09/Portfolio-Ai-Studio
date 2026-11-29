import { Briefcase, Compass, ExternalLink, GraduationCap } from 'lucide-react';
import { usePortfolio } from '../context/PortfolioContext.tsx';

export function ExperiencePage() {
  const { data, navigate } = usePortfolio();

  const experience = data?.experience || [];
  const education = data?.education || [];
  const skillGroups = data?.skillGroups || [];
  const interests = data?.interests || [];

  return (
    <div className="mx-auto max-w-6xl space-y-16 px-4 pt-10 sm:px-6 sm:pt-14 lg:px-8">
      {/* Page Header */}
      <div className="border-b border-[#2B224A] pb-8">
        <p className="text-xs font-medium text-[#A799F5]">
          Career & Academic Background
        </p>
        <h1 className="font-display mt-1.5 text-3xl font-semibold tracking-tight text-white sm:text-4xl">
          Experience, Education & Capabilities
        </h1>
        <p className="mt-2.5 max-w-2xl text-sm leading-relaxed text-[#B9B0D0] sm:text-base">
          Currently operating as a <strong className="font-semibold text-white">Freelancer & Open to Work</strong> across Data Analytics, Business Intelligence, and Microsoft Power Platform automation.
        </p>
      </div>

      {/* Current Availability Spotlight */}
      <section className="rounded-2xl border border-[#8B7CE8]/70 bg-[#1C1632] p-6 sm:p-8">
        <div className="flex flex-col gap-5 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex items-start gap-4">
            <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border border-[#8B7CE8]/40 bg-[#140F24] text-[#A799F5]">
              <Compass className="h-5 w-5" aria-hidden="true" />
            </div>
            <div>
              <p className="font-mono-num text-xs font-medium text-[#A799F5]">
                Present · Current Status
              </p>
              <h2 className="font-display mt-1 text-xl font-semibold text-white">
                Freelancer & Open to Work
              </h2>
              <p className="mt-1.5 max-w-2xl text-sm leading-relaxed text-[#B9B0D0]">
                Available immediately for full-time roles and freelance projects in Data Analytics, Power BI / Tableau dashboarding, Python predictive modeling, and Microsoft Power Automate / Copilot solutions.
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={() => navigate('contact')}
            className="btn-wipe-fill inline-flex min-h-[44px] shrink-0 cursor-pointer items-center justify-center rounded-lg bg-[#8B7CE8] px-5 py-2.5 text-xs font-bold tracking-wider text-white uppercase"
          >
            <span>Hire / Contact</span>
          </button>
        </div>
      </section>

      {/* Past Work Experience Timeline */}
      <section className="space-y-6">
        <div className="flex items-center gap-2.5">
          <Briefcase className="h-5 w-5 text-[#A799F5]" aria-hidden="true" />
          <h2 className="font-display text-2xl font-semibold text-white">
            Previous Roles & Traineeships
          </h2>
        </div>

        <div className="space-y-6">
          {experience.map((item) => (
            <article
              key={item.id}
              className="rounded-2xl border border-[#2B224A] bg-[#140F24] p-6 sm:p-8"
            >
              <div className="flex flex-col gap-3 border-b border-[#2B224A] pb-5 sm:flex-row sm:items-start sm:justify-between">
                <div>
                  <h3 className="font-display text-xl font-semibold text-white">
                    {item.role}
                  </h3>
                  <p className="mt-1 text-sm font-medium text-[#A799F5]">
                    {item.company}
                  </p>
                </div>

                <div className="flex flex-wrap items-center gap-4">
                  {item.period && (
                    <span className="font-mono-num text-xs text-[#B9B0D0]">
                      {item.period} · Completed
                    </span>
                  )}
                  {item.certificateUrl && (
                    <a
                      href={item.certificateUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex min-h-[38px] items-center gap-1.5 rounded-lg border border-[#2B224A] bg-[#1C1632] px-3.5 py-1.5 text-xs font-medium text-white transition-colors hover:border-[#8B7CE8]"
                    >
                      <span>{item.certificateLabel || 'Experience Letter'}</span>
                      <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
                    </a>
                  )}
                </div>
              </div>

              <ul className="mt-5 space-y-3">
                {item.highlights.map((bullet, idx) => (
                  <li
                    key={idx}
                    className="flex items-start gap-3 text-sm leading-relaxed text-[#B9B0D0]"
                  >
                    <span
                      aria-hidden="true"
                      className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-[#8B7CE8]"
                    />
                    <span>{bullet}</span>
                  </li>
                ))}
              </ul>
            </article>
          ))}
        </div>
      </section>

      {/* Education */}
      <section className="space-y-6">
        <div className="flex items-center gap-2.5">
          <GraduationCap className="h-5 w-5 text-[#A799F5]" aria-hidden="true" />
          <h2 className="font-display text-2xl font-semibold text-white">
            Education
          </h2>
        </div>

        <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
          {education.map((edu) => (
            <div
              key={edu.id}
              className="flex flex-col justify-between rounded-2xl border border-[#2B224A] bg-[#140F24] p-6"
            >
              <div>
                {edu.period && (
                  <p className="font-mono-num text-xs text-[#A799F5]">
                    {edu.period}
                  </p>
                )}
                <h3 className="font-display mt-2 text-lg font-semibold text-white">
                  {edu.degree}
                </h3>
                <p className="mt-1.5 text-sm text-[#B9B0D0]">{edu.institution}</p>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Capabilities & Technical Matrix */}
      <section className="space-y-6">
        <div>
          <p className="text-xs font-medium text-[#A799F5]">
            Core Capabilities
          </p>
          <h2 className="font-display mt-1 text-2xl font-semibold text-white">
            Tools, platforms & analytical stack
          </h2>
        </div>

        <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
          {skillGroups.map((group) => (
            <div
              key={group.group}
              className="rounded-2xl border border-[#2B224A] bg-[#140F24] p-6"
            >
              <h3 className="font-display text-base font-semibold text-white">
                {group.group}
              </h3>
              <ul className="mt-4 divide-y divide-[#2B224A]">
                {group.items.map((skill) => (
                  <li
                    key={skill}
                    className="py-2.5 text-sm text-[#B9B0D0] first:pt-0 last:pb-0"
                  >
                    {skill}
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>

        {interests.length > 0 && (
          <div className="rounded-2xl border border-[#2B224A] bg-[#140F24] p-6">
            <p className="text-xs font-medium text-[#8A80A5]">
              Personal Interests
            </p>
            <p className="mt-2 text-sm text-[#F8F7FC]">
              {interests.join(' · ')}
            </p>
          </div>
        )}
      </section>
    </div>
  );
}
