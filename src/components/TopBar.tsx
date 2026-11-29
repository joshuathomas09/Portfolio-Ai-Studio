import { useEffect, useState } from 'react';
import { Download, Menu, X } from 'lucide-react';
import { usePortfolio } from '../context/PortfolioContext.tsx';
import type { PageRoute } from '../types/portfolio.ts';

const NAV_ITEMS: { route: PageRoute; label: string }[] = [
  { route: 'home', label: 'Home' },
  { route: 'projects', label: 'Projects' },
  { route: 'experience', label: 'Experience' },
  { route: 'credentials', label: 'Credentials' },
  { route: 'contact', label: 'Contact' },
];

export function TopBar() {
  const { activeRoute, navigate, data } = usePortfolio();
  const [mobileOpen, setMobileOpen] = useState(false);

  useEffect(() => {
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setMobileOpen(false);
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, []);

  const handleSelectRoute = (route: PageRoute) => {
    navigate(route);
    setMobileOpen(false);
  };

  const cvHref = data?.contact.cvUrl || '/api/github-asset?file=JOSHUA%20THOMAS_CV.pdf';

  return (
    <>
      <header className="sticky top-0 z-40 border-b border-[#2B224A] bg-[#0B0814]/90 backdrop-blur-md">
        <div className="mx-auto flex h-16 max-w-6xl items-center justify-between gap-8 px-4 sm:px-6 lg:px-8">
          {/* Zone 1: Single-line brand wordmark */}
          <button
            type="button"
            onClick={() => handleSelectRoute('home')}
            className="font-display cursor-pointer whitespace-nowrap shrink-0 text-lg font-semibold tracking-tight text-white transition-colors hover:text-[#A799F5] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#8B7CE8] focus-visible:ring-offset-2 focus-visible:ring-offset-[#0B0814]"
          >
            Joshua Thomas
          </button>

          {/* Zone 2: 5 concise single-line navigation links */}
          <nav
            aria-label="Primary navigation"
            className="hidden md:flex items-center gap-6"
          >
            {NAV_ITEMS.map((item) => {
              const isActive = activeRoute === item.route;
              return (
                <button
                  key={item.route}
                  type="button"
                  onClick={() => handleSelectRoute(item.route)}
                  aria-current={isActive ? 'page' : undefined}
                  className={`relative cursor-pointer whitespace-nowrap shrink-0 py-1.5 text-sm font-medium transition-colors duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#8B7CE8] ${
                    isActive
                      ? 'text-white'
                      : 'text-[#B9B0D0] hover:text-white'
                  }`}
                >
                  {item.label}
                  {isActive && (
                    <span
                      aria-hidden="true"
                      className="absolute inset-x-0 -bottom-0.5 h-0.5 rounded-full bg-[#8B7CE8]"
                    />
                  )}
                </button>
              );
            })}
          </nav>

          {/* Zone 3: 1 primary action + mobile drawer trigger */}
          <div className="flex items-center gap-3 shrink-0">
            <a
              href={cvHref}
              target="_blank"
              rel="noopener noreferrer"
              className="hidden sm:inline-flex min-h-[40px] items-center gap-2 whitespace-nowrap shrink-0 rounded-lg bg-[#8B7CE8] px-4 py-2 text-xs font-semibold text-white transition-colors duration-150 hover:bg-[#7968DC] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#A799F5]"
            >
              <Download className="h-3.5 w-3.5" aria-hidden="true" />
              Download CV
            </a>

            <button
              type="button"
              onClick={() => setMobileOpen(true)}
              aria-label="Open navigation menu"
              aria-expanded={mobileOpen}
              className="inline-flex h-11 w-11 items-center justify-center rounded-lg border border-[#2B224A] bg-[#140F24] text-white transition-colors hover:border-[#8B7CE8] md:hidden"
            >
              <Menu className="h-5 w-5" aria-hidden="true" />
            </button>
          </div>
        </div>
      </header>

      {/* Mobile navigation slide-over drawer */}
      {mobileOpen && (
        <div
          className="fixed inset-0 z-50 md:hidden"
          role="dialog"
          aria-modal="true"
          aria-label="Mobile navigation"
        >
          <div
            className="fixed inset-0 bg-black/70 backdrop-blur-sm"
            onClick={() => setMobileOpen(false)}
          />
          <div className="fixed inset-y-0 right-0 flex w-72 max-w-[85vw] flex-col justify-between border-l border-[#2B224A] bg-[#140F24] p-6">
            <div>
              <div className="flex items-center justify-between border-b border-[#2B224A] pb-4">
                <span className="font-display text-base font-semibold text-white">
                  Navigation
                </span>
                <button
                  type="button"
                  onClick={() => setMobileOpen(false)}
                  aria-label="Close navigation menu"
                  className="inline-flex h-11 w-11 items-center justify-center rounded-lg border border-[#2B224A] text-[#B9B0D0] hover:text-white"
                >
                  <X className="h-5 w-5" aria-hidden="true" />
                </button>
              </div>

              <nav className="mt-6 flex flex-col gap-2">
                {NAV_ITEMS.map((item) => {
                  const isActive = activeRoute === item.route;
                  return (
                    <button
                      key={item.route}
                      type="button"
                      onClick={() => handleSelectRoute(item.route)}
                      className={`flex min-h-[44px] w-full items-center justify-between rounded-lg px-4 text-left text-sm font-medium transition-colors ${
                        isActive
                          ? 'bg-[#1C1632] text-white border border-[#8B7CE8]/50'
                          : 'text-[#B9B0D0] hover:bg-[#1C1632] hover:text-white'
                      }`}
                    >
                      <span>{item.label}</span>
                      {isActive && (
                        <span className="text-xs text-[#A799F5]">Current</span>
                      )}
                    </button>
                  );
                })}
              </nav>
            </div>

            <div className="border-t border-[#2B224A] pt-4">
              <a
                href={cvHref}
                target="_blank"
                rel="noopener noreferrer"
                className="flex min-h-[44px] w-full items-center justify-center gap-2 rounded-lg bg-[#8B7CE8] px-4 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-[#7968DC]"
              >
                <Download className="h-4 w-4" aria-hidden="true" />
                Download CV
              </a>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
