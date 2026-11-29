import { ExternalLink } from 'lucide-react';
import { usePortfolio } from '../context/PortfolioContext.tsx';
import type { PageRoute } from '../types/portfolio.ts';

const FOOTER_LINKS: { route: PageRoute; label: string }[] = [
  { route: 'home', label: 'Home' },
  { route: 'projects', label: 'Projects' },
  { route: 'experience', label: 'Experience' },
  { route: 'credentials', label: 'Credentials' },
  { route: 'contact', label: 'Contact' },
];

export function Footer() {
  const { data, navigate } = usePortfolio();

  return (
    <footer className="mt-20 border-t border-[#2B224A] bg-[#0B0814]">
      <div className="mx-auto flex max-w-6xl flex-col gap-6 px-4 py-10 sm:px-6 md:flex-row md:items-center md:justify-between lg:px-8">
        <div>
          <p className="font-display text-sm font-semibold text-white">
            Joshua Thomas
          </p>
          <p className="mt-1 text-xs text-[#8A80A5]">
            Freelancer · Open to Work · Kozhikode, Kerala · Synced via GitHub
          </p>
        </div>

        <nav aria-label="Footer navigation" className="flex flex-wrap items-center gap-5">
          {FOOTER_LINKS.map((link) => (
            <button
              key={link.route}
              type="button"
              onClick={() => navigate(link.route)}
              className="cursor-pointer text-xs font-medium text-[#B9B0D0] transition-colors hover:text-white"
            >
              {link.label}
            </button>
          ))}
        </nav>

        <div className="flex items-center gap-5 text-xs text-[#B9B0D0]">
          <a
            href={data?.contact.repoUrl || 'https://github.com/joshuathomas09/JoshuaThomas_Portfolio'}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1.5 transition-colors hover:text-white"
          >
            <span>GitHub Repo</span>
            <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
          </a>
          <a
            href={data?.contact.linkedinUrl || 'https://www.linkedin.com/in/joshuathom27/'}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1.5 transition-colors hover:text-white"
          >
            <span>LinkedIn</span>
            <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
          </a>
        </div>
      </div>
    </footer>
  );
}
