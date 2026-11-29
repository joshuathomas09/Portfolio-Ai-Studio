import { FileText, Github, Linkedin, Mail } from 'lucide-react';
import { usePortfolio } from '../context/PortfolioContext.tsx';

export function SocialRail() {
  const { data, navigate } = usePortfolio();

  const githubUrl = data?.contact.repoUrl || 'https://github.com/joshuathomas09/JoshuaThomas_Portfolio';
  const linkedinUrl = data?.contact.linkedinUrl || 'https://www.linkedin.com/in/joshuathom27/';
  const emailHref = `mailto:${data?.contact.email || 'joshuathomas2722@gmail.com'}`;
  const cvHref = data?.contact.cvUrl || '/api/github-asset?file=JOSHUA%20THOMAS_CV.pdf';

  return (
    <aside
      aria-label="Quick profile links"
      className="fixed left-5 top-1/2 z-30 hidden -translate-y-1/2 flex-col items-center gap-4 xl:flex"
    >
      <a
        href={githubUrl}
        target="_blank"
        rel="noopener noreferrer"
        title="GitHub Repository"
        aria-label="GitHub Repository"
        className="flex h-10 w-10 items-center justify-center rounded-lg border border-[#2B224A] bg-[#140F24]/90 text-[#B9B0D0] transition-all duration-150 hover:scale-110 hover:border-[#8B7CE8] hover:text-white"
      >
        <Github className="h-4 w-4" aria-hidden="true" />
      </a>
      <a
        href={linkedinUrl}
        target="_blank"
        rel="noopener noreferrer"
        title="LinkedIn Profile"
        aria-label="LinkedIn Profile"
        className="flex h-10 w-10 items-center justify-center rounded-lg border border-[#2B224A] bg-[#140F24]/90 text-[#B9B0D0] transition-all duration-150 hover:scale-110 hover:border-[#8B7CE8] hover:text-white"
      >
        <Linkedin className="h-4 w-4" aria-hidden="true" />
      </a>
      <a
        href={emailHref}
        title="Send Email"
        aria-label="Send Email"
        onClick={(e) => {
          e.preventDefault();
          navigate('contact');
        }}
        className="flex h-10 w-10 items-center justify-center rounded-lg border border-[#2B224A] bg-[#140F24]/90 text-[#B9B0D0] transition-all duration-150 hover:scale-110 hover:border-[#8B7CE8] hover:text-white"
      >
        <Mail className="h-4 w-4" aria-hidden="true" />
      </a>
      <a
        href={cvHref}
        target="_blank"
        rel="noopener noreferrer"
        title="Open Resume PDF"
        aria-label="Open Resume PDF"
        className="flex h-10 w-10 items-center justify-center rounded-lg border border-[#2B224A] bg-[#140F24]/90 text-[#B9B0D0] transition-all duration-150 hover:scale-110 hover:border-[#8B7CE8] hover:text-white"
      >
        <FileText className="h-4 w-4" aria-hidden="true" />
      </a>
      <span aria-hidden="true" className="mt-1 h-14 w-px bg-[#2B224A]" />
    </aside>
  );
}
