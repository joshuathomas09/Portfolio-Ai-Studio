export type PageRoute =
  | 'home'
  | 'projects'
  | 'experience'
  | 'credentials'
  | 'contact'
  | 'admin';

export type ProjectCategory =
  | 'All'
  | 'AI & Automation'
  | 'BI & Dashboards'
  | 'Python & ML'
  | 'Excel & Analytics';

export interface ProjectItem {
  id: string;
  slug: string;
  title: string;
  category: Exclude<ProjectCategory, 'All'>;
  subtitle?: string;
  summary: string;
  highlights: string[];
  tools: string[];
  images: string[];
  rawImages?: string[];
  artifactUrl?: string;
  rawArtifactTarget?: string;
  artifactLabel?: string;
  repoUrl?: string;
  featured: boolean;
  source: 'readme' | 'repo-file' | 'external-repo';
  updatedAt?: string;
}

export interface ExperienceItem {
  id: string;
  role: string;
  company: string;
  period: string;
  highlights: string[];
  certificateUrl?: string;
  rawCertificateTarget?: string;
  certificateLabel?: string;
}

export interface EducationItem {
  id: string;
  degree: string;
  institution: string;
  period: string;
}

export interface CertificationItem {
  id: string;
  title: string;
  issuer: string;
  url: string;
  rawTarget?: string;
  source: 'readme' | 'repo-file';
}

export interface RepoFileItem {
  name: string;
  size: number;
  kind: 'document' | 'spreadsheet' | 'image' | 'code' | 'other';
  htmlUrl: string;
  assetUrl: string;
  referencedInReadme: boolean;
}

export interface ContactInfo {
  email: string;
  phone: string;
  location: string;
  cvUrl: string;
  cvFile?: string;
  cvViewerUrl: string;
  linkedinUrl: string;
  githubUrl: string;
  repoUrl: string;
}

export interface SyncMeta {
  repoFullName: string;
  branch: string;
  lastSyncedAt: string;
  latestCommitSha: string;
  latestCommitDate: string;
  latestCommitMessage: string;
  mode: 'live-github' | 'cached-github' | 'fallback-snapshot' | 'preview-edited';
  totalRepoFiles: number;
  autoSeededCount: number;
}

export interface PortfolioProfile {
  name: string;
  headline: string;
  location: string;
  aboutParagraphs: string[];
  portraitFile: string;
  avatarUrl: string;
}

export interface SkillGroup {
  group: string;
  items: string[];
}

export interface PortfolioPayload {
  profile: PortfolioProfile;
  projects: ProjectItem[];
  unlinkedRepoFiles: RepoFileItem[];
  experience: ExperienceItem[];
  education: EducationItem[];
  certifications: CertificationItem[];
  skillGroups: SkillGroup[];
  skills: string[];
  interests: string[];
  contact: ContactInfo;
  syncMeta: SyncMeta;
}

export interface AdminAuthStatus {
  mode: 'env' | 'claimed' | 'unclaimed';
  githubWriteReady: boolean;
}
