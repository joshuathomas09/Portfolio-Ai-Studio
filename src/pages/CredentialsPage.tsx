import { Award, Download, ExternalLink, FileCheck2 } from 'lucide-react';
import { usePortfolio } from '../context/PortfolioContext.tsx';

export function CredentialsPage() {
  const { data } = usePortfolio();

  const certifications = data?.certifications || [];
  const cvUrl = data?.contact.cvUrl || '/api/github-asset?file=JOSHUA%20THOMAS_CV.pdf';
  const cvViewerUrl =
    data?.contact.cvViewerUrl ||
    'https://github.com/joshuathomas09/JoshuaThomas_Portfolio/blob/main/JOSHUA%20THOMAS_CV.pdf';

  return (
    <div className="mx-auto max-w-6xl space-y-14 px-4 pt-10 sm:px-6 sm:pt-14 lg:px-8">
      {/* Header */}
      <div className="border-b border-[#2B224A] pb-8">
        <p className="text-xs font-medium text-[#A799F5]">
          Verified Documents · Synced with GitHub
        </p>
        <h1 className="font-display mt-1.5 text-3xl font-semibold tracking-tight text-white sm:text-4xl">
          Credentials & Curriculum Vitae
        </h1>
        <p className="mt-2.5 max-w-2xl text-sm leading-relaxed text-[#B9B0D0] sm:text-base">
          Direct access to Joshua Thomas’s resume, postgraduate data science certifications, Microsoft Copilot achievements, and generative AI coursework.
        </p>
      </div>

      {/* Curriculum Vitae Spotlight */}
      <section className="rounded-2xl border border-[#2B224A] bg-[#140F24] p-6 sm:p-8">
        <div className="flex flex-col gap-6 md:flex-row md:items-center md:justify-between">
          <div className="flex items-start gap-4">
            <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl border border-[#2B224A] bg-[#1C1632] text-[#A799F5]">
              <FileCheck2 className="h-6 w-6" aria-hidden="true" />
            </div>
            <div>
              <p className="text-xs font-medium text-[#A799F5]">
                Curriculum Vitae · PDF
              </p>
              <h2 className="font-display mt-1 text-xl font-semibold text-white">
                Joshua Thomas — Data & AI Professional Resume
              </h2>
              <p className="mt-1.5 max-w-xl text-sm text-[#B9B0D0]">
                Complete overview of KPIT Technologies AI Operations & Learning Enablement traineeship, analytics projects, and academic credentials.
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <a
              href={cvViewerUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex min-h-[44px] items-center gap-2 rounded-lg border border-[#2B224A] bg-[#1C1632] px-4 py-2.5 text-xs font-medium text-white transition-colors hover:border-[#8B7CE8]"
            >
              <span>View on GitHub</span>
              <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
            </a>
            <a
              href={cvUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex min-h-[44px] items-center gap-2 rounded-lg bg-[#8B7CE8] px-5 py-2.5 text-xs font-semibold text-white transition-colors hover:bg-[#7968DC]"
            >
              <Download className="h-4 w-4" aria-hidden="true" />
              <span>Open PDF Resume</span>
            </a>
          </div>
        </div>
      </section>

      {/* Certifications & Courses Grid */}
      <section className="space-y-6">
        <div className="flex items-center justify-between gap-4">
          <div className="flex items-center gap-2.5">
            <Award className="h-5 w-5 text-[#A799F5]" aria-hidden="true" />
            <h2 className="font-display text-2xl font-semibold text-white">
              Certifications & Courses ({certifications.length})
            </h2>
          </div>
        </div>

        <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
          {certifications.map((cert) => (
            <a
              key={cert.id}
              href={cert.url}
              target="_blank"
              rel="noopener noreferrer"
              className="group flex flex-col justify-between rounded-2xl border border-[#2B224A] bg-[#140F24] p-6 transition-colors duration-150 hover:border-[#8B7CE8]"
            >
              <div>
                <div className="flex items-center justify-between gap-3 text-xs text-[#8A80A5]">
                  <span className="font-medium text-[#A799F5]">{cert.issuer}</span>
                  <span>
                    {cert.source === 'repo-file' ? 'Auto-seeded PDF' : 'Verified PDF'}
                  </span>
                </div>
                <h3 className="font-display mt-2 text-base font-semibold text-white transition-colors group-hover:text-[#A799F5] sm:text-lg">
                  {cert.title}
                </h3>
              </div>

              <div className="mt-5 flex items-center justify-between border-t border-[#2B224A] pt-4 text-xs font-medium text-[#B9B0D0] group-hover:text-white">
                <span>Inspect certificate on GitHub</span>
                <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
              </div>
            </a>
          ))}
        </div>
      </section>
    </div>
  );
}
