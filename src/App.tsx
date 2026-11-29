/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { AnimatePresence, motion } from 'motion/react';
import { AdminPasscodeModal } from './components/AdminPasscodeModal.tsx';
import { Footer } from './components/Footer.tsx';
import { ProjectModal } from './components/ProjectModal.tsx';
import { SocialRail } from './components/SocialRail.tsx';
import { TopBar } from './components/TopBar.tsx';
import { PortfolioProvider, usePortfolio } from './context/PortfolioContext.tsx';
import { ContactPage } from './pages/ContactPage.tsx';
import { CredentialsPage } from './pages/CredentialsPage.tsx';
import { ExperiencePage } from './pages/ExperiencePage.tsx';
import { HomePage } from './pages/HomePage.tsx';
import { ProjectsPage } from './pages/ProjectsPage.tsx';
import { QuickEditPage } from './pages/QuickEditPage.tsx';

function PortfolioShell() {
  const { activeRoute, selectedProject, closeProject, toastMessage, error, refreshFromGitHub } =
    usePortfolio();

  return (
    <div className="flex min-h-screen flex-col bg-[#0B0814] text-[#F8F7FC]">
      <TopBar />
      <SocialRail />

      {error && (
        <div className="mx-auto mt-4 w-full max-w-6xl px-4 sm:px-6 lg:px-8">
          <div
            role="alert"
            className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-[#2B224A] bg-[#140F24] px-4 py-3 text-xs text-[#B9B0D0]"
          >
            <span>Live GitHub sync encountered an issue ({error}).</span>
            <button
              type="button"
              onClick={refreshFromGitHub}
              className="cursor-pointer font-semibold text-[#A799F5] hover:text-white"
            >
              Retry sync
            </button>
          </div>
        </div>
      )}

      <main className="flex-1">
        <AnimatePresence mode="wait">
          <motion.div
            key={activeRoute}
            initial={{ opacity: 0, y: 6 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -4 }}
            transition={{ duration: 0.16, ease: [0.16, 1, 0.3, 1] }}
          >
            {activeRoute === 'home' && <HomePage />}
            {activeRoute === 'projects' && <ProjectsPage />}
            {activeRoute === 'experience' && <ExperiencePage />}
            {activeRoute === 'credentials' && <CredentialsPage />}
            {activeRoute === 'contact' && <ContactPage />}
            {activeRoute === 'admin' && <QuickEditPage />}
          </motion.div>
        </AnimatePresence>
      </main>

      <Footer />

      <ProjectModal project={selectedProject} onClose={closeProject} />
      <AdminPasscodeModal />

      {toastMessage && (
        <div
          role="status"
          aria-live="polite"
          className="fixed bottom-5 right-5 z-50 rounded-xl border border-[#8B7CE8]/50 bg-[#1C1632] px-4 py-3 text-xs font-medium text-white shadow-lg"
        >
          {toastMessage}
        </div>
      )}
    </div>
  );
}

export default function App() {
  return (
    <PortfolioProvider>
      <PortfolioShell />
    </PortfolioProvider>
  );
}
