import { useEffect, useState } from 'react';
import { ChevronLeft, ChevronRight, ExternalLink, X } from 'lucide-react';
import { getProjectGalleryImages } from '../data/visuals.ts';
import type { ProjectItem } from '../types/portfolio.ts';
import { ResilientImage } from './ResilientImage.tsx';

interface ProjectModalProps {
  project: ProjectItem | null;
  onClose: () => void;
}

export function ProjectModal({ project, onClose }: ProjectModalProps) {
  const [imageIndex, setImageIndex] = useState(0);

  useEffect(() => {
    setImageIndex(0);
  }, [project]);

  useEffect(() => {
    if (!project) return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKey);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener('keydown', handleKey);
    };
  }, [project, onClose]);

  if (!project) return null;

  const images = getProjectGalleryImages(project);
  const currentImg = images[imageIndex % images.length] || images[0];

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 sm:p-6"
      role="dialog"
      aria-modal="true"
      aria-labelledby="project-modal-title"
    >
      <div
        className="fixed inset-0 bg-black/80 backdrop-blur-sm"
        onClick={onClose}
      />

      <div className="relative z-10 flex max-h-[90vh] w-full max-w-3xl flex-col overflow-hidden rounded-2xl border border-[#2B224A] bg-[#140F24]">
        {/* Modal Header */}
        <div className="flex items-start justify-between gap-4 border-b border-[#2B224A] px-6 py-5">
          <div className="min-w-0">
            <div className="flex flex-wrap items-center gap-2 text-xs text-[#B9B0D0]">
              <span className="font-medium text-[#A799F5]">{project.category}</span>
              <span aria-hidden="true">·</span>
              <span>{project.tools.slice(0, 4).join(' · ')}</span>
              {project.source !== 'readme' && (
                <>
                  <span aria-hidden="true">·</span>
                  <span>Auto-seeded from GitHub</span>
                </>
              )}
            </div>
            <h2
              id="project-modal-title"
              className="font-display mt-1.5 text-xl font-semibold text-white sm:text-2xl"
            >
              {project.title}
            </h2>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="Close project details"
            className="inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-lg border border-[#2B224A] bg-[#1C1632] text-[#B9B0D0] transition-colors hover:border-[#8B7CE8] hover:text-white"
          >
            <X className="h-5 w-5" aria-hidden="true" />
          </button>
        </div>

        {/* Scrollable Content */}
        <div className="overflow-y-auto p-6 space-y-6">
          <div className="relative overflow-hidden rounded-xl border border-[#2B224A] bg-[#0B0814]">
            <ResilientImage
              src={currentImg}
              alt={`${project.title} visual preview`}
              fallbackTitle={project.title}
              className="aspect-[16/10] w-full"
            />

            {images.length > 1 && (
              <div className="flex items-center justify-between border-t border-[#2B224A] bg-[#140F24] px-4 py-2.5">
                <span className="font-mono-num text-xs text-[#B9B0D0]">
                  Preview {imageIndex + 1} / {images.length}
                </span>
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() =>
                      setImageIndex((prev) => (prev - 1 + images.length) % images.length)
                    }
                    aria-label="Previous image"
                    className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-[#2B224A] bg-[#1C1632] text-white hover:border-[#8B7CE8]"
                  >
                    <ChevronLeft className="h-4 w-4" aria-hidden="true" />
                  </button>
                  <button
                    type="button"
                    onClick={() => setImageIndex((prev) => (prev + 1) % images.length)}
                    aria-label="Next image"
                    className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-[#2B224A] bg-[#1C1632] text-white hover:border-[#8B7CE8]"
                  >
                    <ChevronRight className="h-4 w-4" aria-hidden="true" />
                  </button>
                </div>
              </div>
            )}
          </div>

          <div className="space-y-4">
            <div>
              <h3 className="text-xs font-medium uppercase tracking-wider text-[#8A80A5]">
                Overview
              </h3>
              <p className="mt-2 text-sm leading-relaxed text-[#F8F7FC] sm:text-base">
                {project.summary}
              </p>
            </div>

            {project.highlights.length > 0 && (
              <div>
                <h3 className="text-xs font-medium uppercase tracking-wider text-[#8A80A5]">
                  Key Outcomes & Architecture
                </h3>
                <ul className="mt-2.5 space-y-2.5">
                  {project.highlights.map((item, idx) => (
                    <li
                      key={idx}
                      className="flex items-start gap-3 text-sm leading-relaxed text-[#B9B0D0]"
                    >
                      <span
                        aria-hidden="true"
                        className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-[#8B7CE8]"
                      />
                      <span>{item}</span>
                    </li>
                  ))}
                </ul>
              </div>
            )}

            <div className="border-t border-[#2B224A] pt-4">
              <p className="text-xs text-[#8A80A5]">
                Tools & Stack:{' '}
                <span className="text-[#F8F7FC]">{project.tools.join(' · ')}</span>
              </p>
            </div>
          </div>
        </div>

        {/* Modal Footer */}
        <div className="flex flex-wrap items-center justify-end gap-3 border-t border-[#2B224A] bg-[#0B0814]/60 px-6 py-4">
          {project.repoUrl && (
            <a
              href={project.repoUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex min-h-[42px] items-center gap-2 rounded-lg border border-[#2B224A] bg-[#1C1632] px-4 py-2 text-xs font-medium text-white transition-colors hover:border-[#8B7CE8]"
            >
              <span>GitHub Repository</span>
              <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
            </a>
          )}
          {project.artifactUrl && (
            <a
              href={project.artifactUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex min-h-[42px] items-center gap-2 rounded-lg bg-[#8B7CE8] px-4 py-2 text-xs font-semibold text-white transition-colors hover:bg-[#7968DC]"
            >
              <span>{project.artifactLabel || 'Open Project File'}</span>
              <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
            </a>
          )}
        </div>
      </div>
    </div>
  );
}
