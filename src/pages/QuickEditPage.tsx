import React, { useEffect, useState } from 'react';
import {
  ArrowDown,
  ArrowUp,
  Check,
  Copy,
  FileUp,
  Lock,
  LogOut,
  Pencil,
  Plus,
  Save,
  Trash2,
  Upload,
} from 'lucide-react';
import { usePortfolio } from '../context/PortfolioContext.tsx';
import type {
  AdminAuthStatus,
  CertificationItem,
  EducationItem,
  ExperienceItem,
  PortfolioPayload,
  ProjectCategory,
  ProjectItem,
} from '../types/portfolio.ts';

type StudioTab = 'projects' | 'experience' | 'credentials' | 'profile';

const PROJECT_CATEGORIES: Exclude<ProjectCategory, 'All'>[] = [
  'AI & Automation',
  'BI & Dashboards',
  'Python & ML',
  'Excel & Analytics',
];

function fileToBase64(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(String(reader.result || ''));
    reader.onerror = () => reject(new Error('Failed to read file.'));
    reader.readAsDataURL(file);
  });
}

async function parseSafeJson<T>(res: Response): Promise<T> {
  const text = await res.text();
  try {
    return JSON.parse(text) as T;
  } catch {
    if (text.trim().toLowerCase().startsWith('<!doctype') || text.trim().startsWith('<')) {
      const titleMatch = text.match(/<title[^>]*>([^<]+)<\/title>/i);
      const titleHint = titleMatch ? `title="${titleMatch[1].trim()}"` : 'no title';
      const urlHint = res.url ? `, url=${res.url}` : '';
      const redirHint = res.redirected ? ', redirected=true' : '';
      throw new Error(
        `Server returned an HTML response (HTTP ${res.status}, ${titleHint}${urlHint}${redirHint}).`
      );
    }
    throw new Error(text.slice(0, 160) || `Unexpected server response (HTTP ${res.status}).`);
  }
}

export function QuickEditPage() {
  const {
    data,
    adminToken,
    navigate,
    logoutAdmin,
    openPasscodeModal,
    setPortfolioData,
    showToast,
  } = usePortfolio();

  const [tab, setTab] = useState<StudioTab>('projects');
  const [status, setStatus] = useState<AdminAuthStatus | null>(null);

  // Editable portfolio state
  const [projects, setProjects] = useState<ProjectItem[]>([]);
  const [experience, setExperience] = useState<ExperienceItem[]>([]);
  const [education, setEducation] = useState<EducationItem[]>([]);
  const [certifications, setCertifications] = useState<CertificationItem[]>([]);
  const [headline, setHeadline] = useState('');
  const [aboutText, setAboutText] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [location, setLocation] = useState('');
  const [cvFile, setCvFile] = useState('JOSHUA THOMAS_CV.pdf');
  const [linkedinUrl, setLinkedinUrl] = useState('');
  const [commitMessage, setCommitMessage] = useState('Update portfolio via Quick Edit Studio');

  // Publishing / Upload state
  const [publishing, setPublishing] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [publishResult, setPublishResult] = useState<{
    committedToGitHub: boolean;
    note: string;
    readmeMarkdown: string;
  } | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  // Editing existing project state
  const [editingProjId, setEditingProjId] = useState<string | null>(null);
  const [projTitle, setProjTitle] = useState('');
  const [projCategory, setProjCategory] =
    useState<Exclude<ProjectCategory, 'All'>>('BI & Dashboards');
  const [projTools, setProjTools] = useState('');
  const [projSummary, setProjSummary] = useState('');
  const [projHighlights, setProjHighlights] = useState('');
  const [projArtifactTarget, setProjArtifactTarget] = useState('');
  const [projArtifactLabel, setProjArtifactLabel] = useState('View project');
  const [projImagesText, setProjImagesText] = useState('');

  // Editing existing experience state
  const [editingExpId, setEditingExpId] = useState<string | null>(null);
  const [expRole, setExpRole] = useState('');
  const [expCompany, setExpCompany] = useState('');
  const [expPeriod, setExpPeriod] = useState('');
  const [expHighlights, setExpHighlights] = useState('');
  const [expCertTarget, setExpCertTarget] = useState('');

  // Editing existing education state
  const [editingEduId, setEditingEduId] = useState<string | null>(null);
  const [eduDegree, setEduDegree] = useState('');
  const [eduInstitution, setEduInstitution] = useState('');
  const [eduPeriod, setEduPeriod] = useState('');

  // Editing existing certification state
  const [editingCertId, setEditingCertId] = useState<string | null>(null);
  const [certTitle, setCertTitle] = useState('');
  const [certIssuer, setCertIssuer] = useState('');
  const [certTarget, setCertTarget] = useState('');

  useEffect(() => {
    fetch('/api/admin/status')
      .then((r) => r.json())
      .then((json: AdminAuthStatus) => setStatus(json))
      .catch(() => {});
  }, []);

  useEffect(() => {
    if (!data) return;
    setProjects(data.projects);
    setExperience(data.experience);
    setEducation(data.education);
    setCertifications(data.certifications);
    setHeadline(data.profile.headline);
    setAboutText(data.profile.aboutParagraphs.join('\n\n'));
    setEmail(data.contact.email);
    setPhone(data.contact.phone);
    setLocation(data.contact.location);
    setCvFile(data.contact.cvFile || 'JOSHUA THOMAS_CV.pdf');
    setLinkedinUrl(data.contact.linkedinUrl);
  }, [data]);

  if (!adminToken) {
    return (
      <div className="mx-auto max-w-xl px-4 py-20 text-center">
        <div className="rounded-2xl border border-[#2B224A] bg-[#140F24] p-8">
          <Lock className="mx-auto h-8 w-8 text-[#A799F5]" aria-hidden="true" />
          <h1 className="font-display mt-4 text-2xl font-semibold text-white">
            Quick Edit Studio Locked
          </h1>
          <p className="mt-2 text-sm text-[#B9B0D0]">
            Unlock with your admin passcode to edit portfolio projects, experiences, and credentials.
          </p>
          <div className="mt-6 flex flex-wrap justify-center gap-3">
            <button
              type="button"
              onClick={openPasscodeModal}
              className="min-h-[44px] cursor-pointer rounded-lg bg-[#8B7CE8] px-5 py-2 text-xs font-semibold text-white hover:bg-[#7968DC]"
            >
              Unlock Studio
            </button>
            <button
              type="button"
              onClick={() => navigate('home')}
              className="min-h-[44px] cursor-pointer rounded-lg border border-[#2B224A] bg-[#1C1632] px-5 py-2 text-xs font-medium text-white"
            >
              Return Home
            </button>
          </div>
        </div>
      </div>
    );
  }

  const uploadSingleFile = async (file: File): Promise<string | null> => {
    try {
      setUploading(true);
      setErrorMsg(null);
      const base64Content = await fileToBase64(file);
      const res = await fetch('/api/admin/upload', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          adminToken,
          fileName: file.name,
          base64Content,
          commitMessage: `Add ${file.name} via Quick Edit Studio`,
        }),
      });
      const json = await parseSafeJson<{
        fileName?: string;
        committedToGitHub?: boolean;
        note?: string;
        error?: string;
      }>(res);
      if (res.status === 401) {
        logoutAdmin('Session expired — please unlock again');
        throw new Error('Session expired. Please unlock with your passcode again.');
      }
      if (!res.ok || !json.fileName) {
        throw new Error(json.error || 'Upload failed.');
      }
      showToast(json.note || `Attached ${json.fileName}`);
      return json.fileName;
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'File upload failed.');
      return null;
    } finally {
      setUploading(false);
    }
  };

  // Project form handlers
  const resetProjectForm = () => {
    setEditingProjId(null);
    setProjTitle('');
    setProjCategory('BI & Dashboards');
    setProjTools('');
    setProjSummary('');
    setProjHighlights('');
    setProjArtifactTarget('');
    setProjArtifactLabel('View project');
    setProjImagesText('');
  };

  const startEditProject = (p: ProjectItem) => {
    setEditingProjId(p.id);
    setProjTitle(p.title);
    setProjCategory(p.category);
    setProjTools(p.tools.join(', '));
    setProjSummary(p.summary);
    setProjHighlights(p.highlights.join('\n'));
    setProjArtifactTarget(p.rawArtifactTarget || p.artifactUrl || '');
    setProjArtifactLabel(p.artifactLabel || 'View project');
    setProjImagesText((p.rawImages || []).join(', '));
  };

  const saveProjectToList = (e: React.FormEvent) => {
    e.preventDefault();
    if (!projTitle.trim() || !projSummary.trim()) {
      setErrorMsg('Project title and summary are required.');
      return;
    }
    setErrorMsg(null);
    const toolsArr = projTools
      .split(',')
      .map((s) => s.trim())
      .filter(Boolean);
    const highlightsArr = projHighlights
      .split('\n')
      .map((s) => s.trim())
      .filter(Boolean);
    const rawImgs = projImagesText
      .split(',')
      .map((s) => s.trim())
      .filter(Boolean);

    const nextProj: ProjectItem = {
      id: editingProjId || `proj-new-${Date.now()}`,
      slug: projTitle.toLowerCase().replace(/[^a-z0-9]+/g, '-'),
      title: projTitle.trim(),
      category: projCategory,
      summary: projSummary.trim(),
      highlights: highlightsArr,
      tools: toolsArr.length > 0 ? toolsArr : [projCategory],
      images: rawImgs.map((f) =>
        /^https?:\/\//i.test(f) ? f : `/api/github-asset?file=${encodeURIComponent(f)}`
      ),
      rawImages: rawImgs,
      rawArtifactTarget: projArtifactTarget.trim() || undefined,
      artifactUrl: projArtifactTarget.trim() || undefined,
      artifactLabel: projArtifactLabel.trim() || 'View project',
      featured: true,
      source: 'readme',
    };

    if (editingProjId) {
      setProjects((prev) => prev.map((p) => (p.id === editingProjId ? nextProj : p)));
      showToast('Project updated in draft — click Publish to save to GitHub');
    } else {
      setProjects((prev) => [nextProj, ...prev]);
      showToast('New project added to draft — click Publish to save to GitHub');
    }
    resetProjectForm();
  };

  const moveProject = (index: number, dir: -1 | 1) => {
    const target = index + dir;
    if (target < 0 || target >= projects.length) return;
    setProjects((prev) => {
      const copy = [...prev];
      const [item] = copy.splice(index, 1);
      copy.splice(target, 0, item);
      return copy;
    });
  };

  // Experience form handlers
  const resetExpForm = () => {
    setEditingExpId(null);
    setExpRole('');
    setExpCompany('');
    setExpPeriod('');
    setExpHighlights('');
    setExpCertTarget('');
  };

  const startEditExp = (item: ExperienceItem) => {
    setEditingExpId(item.id);
    setExpRole(item.role);
    setExpCompany(item.company);
    setExpPeriod(item.period);
    setExpHighlights(item.highlights.join('\n'));
    setExpCertTarget(item.rawCertificateTarget || item.certificateUrl || '');
  };

  const saveExpToList = (e: React.FormEvent) => {
    e.preventDefault();
    if (!expRole.trim()) {
      setErrorMsg('Role title is required.');
      return;
    }
    setErrorMsg(null);
    const nextItem: ExperienceItem = {
      id: editingExpId || `exp-new-${Date.now()}`,
      role: expRole.trim(),
      company: expCompany.trim(),
      period: expPeriod.trim(),
      highlights: expHighlights
        .split('\n')
        .map((s) => s.trim())
        .filter(Boolean),
      rawCertificateTarget: expCertTarget.trim() || undefined,
      certificateUrl: expCertTarget.trim() || undefined,
      certificateLabel: 'Certification',
    };

    if (editingExpId) {
      setExperience((prev) => prev.map((x) => (x.id === editingExpId ? nextItem : x)));
      showToast('Experience updated in draft');
    } else {
      setExperience((prev) => [nextItem, ...prev]);
      showToast('Experience added to draft');
    }
    resetExpForm();
  };

  // Education form handlers
  const resetEduForm = () => {
    setEditingEduId(null);
    setEduDegree('');
    setEduInstitution('');
    setEduPeriod('');
  };

  const saveEduToList = (e: React.FormEvent) => {
    e.preventDefault();
    if (!eduDegree.trim() || !eduInstitution.trim()) {
      setErrorMsg('Degree and institution are required.');
      return;
    }
    setErrorMsg(null);
    const nextEdu: EducationItem = {
      id: editingEduId || `edu-new-${Date.now()}`,
      degree: eduDegree.trim(),
      institution: eduInstitution.trim(),
      period: eduPeriod.trim(),
    };
    if (editingEduId) {
      setEducation((prev) => prev.map((x) => (x.id === editingEduId ? nextEdu : x)));
    } else {
      setEducation((prev) => [nextEdu, ...prev]);
    }
    resetEduForm();
    showToast('Education updated in draft');
  };

  // Certifications form handlers
  const resetCertForm = () => {
    setEditingCertId(null);
    setCertTitle('');
    setCertIssuer('');
    setCertTarget('');
  };

  const saveCertToList = (e: React.FormEvent) => {
    e.preventDefault();
    if (!certTitle.trim() || !certTarget.trim()) {
      setErrorMsg('Certification title and file/URL are required.');
      return;
    }
    setErrorMsg(null);
    const nextCert: CertificationItem = {
      id: editingCertId || `cert-new-${Date.now()}`,
      title: certTitle.trim(),
      issuer: certIssuer.trim() || 'Verified Credential',
      rawTarget: certTarget.trim(),
      url: certTarget.trim(),
      source: 'readme',
    };
    if (editingCertId) {
      setCertifications((prev) => prev.map((c) => (c.id === editingCertId ? nextCert : c)));
    } else {
      setCertifications((prev) => [nextCert, ...prev]);
    }
    resetCertForm();
    showToast('Credential updated in draft');
  };

  const handlePublishAll = async (exitAfterSave = false) => {
    try {
      setPublishing(true);
      setErrorMsg(null);
      const aboutParagraphs = aboutText
        .split(/\n\s*\n/)
        .map((s) => s.trim())
        .filter(Boolean);

      const res = await fetch('/api/admin/portfolio', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          adminToken,
          profileHeadline: headline.trim(),
          aboutParagraphs,
          projects,
          experience,
          education,
          certifications,
          contact: {
            email: email.trim(),
            phone: phone.trim(),
            location: location.trim(),
            cvFile: cvFile.trim(),
            linkedinUrl: linkedinUrl.trim(),
          },
          commitMessage: commitMessage.trim(),
        }),
      });

      const json = await parseSafeJson<{
        ok?: boolean;
        committedToGitHub?: boolean;
        readmeMarkdown?: string;
        portfolio?: PortfolioPayload;
        note?: string;
        error?: string;
      }>(res);

      if (res.status === 401) {
        logoutAdmin('Session expired — please unlock again');
        throw new Error('Session expired. Please unlock with your passcode again.');
      }
      if (!res.ok || !json.portfolio) {
        throw new Error(json.error || 'Failed to publish updates.');
      }

      setPortfolioData(json.portfolio);
      if (exitAfterSave) {
        logoutAdmin(
          json.committedToGitHub
            ? 'Changes saved to GitHub & Quick Sync closed'
            : 'Changes saved & Quick Sync closed'
        );
        return;
      }

      setPublishResult({
        committedToGitHub: Boolean(json.committedToGitHub),
        note: json.note || 'Portfolio updated.',
        readmeMarkdown: json.readmeMarkdown || '',
      });
      showToast(json.committedToGitHub ? 'Committed directly to GitHub' : 'Updated live preview');
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'Failed to publish changes.');
    } finally {
      setPublishing(false);
    }
  };

  return (
    <div className="mx-auto max-w-6xl space-y-8 px-4 pt-8 sm:px-6 lg:px-8">
      {/* Studio Top Bar */}
      <div className="flex flex-col gap-5 rounded-2xl border border-[#2B224A] bg-[#140F24] p-6 lg:flex-row lg:items-center lg:justify-between">
        <div>
          <p className="text-xs font-medium text-[#A799F5]">
            Quick Edit & GitHub Publisher ·{' '}
            {status?.githubWriteReady
              ? 'GitHub Direct Write Active'
              : 'Preview Mode (Add GITHUB_TOKEN Secret for Direct GitHub Commits)'}
          </p>
          <h1 className="font-display mt-1 text-2xl font-semibold text-white sm:text-3xl">
            Portfolio Quick Edit Studio
          </h1>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <button
            type="button"
            onClick={() => logoutAdmin('Exited Quick Sync')}
            className="inline-flex min-h-[42px] cursor-pointer items-center gap-2 rounded-lg border border-[#2B224A] bg-[#1C1632] px-4 py-2 text-xs font-medium text-[#B9B0D0] hover:border-[#8B7CE8] hover:text-white"
          >
            <LogOut className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Exit Quick Sync</span>
          </button>
          <button
            type="button"
            onClick={() => handlePublishAll(false)}
            disabled={publishing}
            className="inline-flex min-h-[42px] cursor-pointer items-center gap-2 rounded-lg border border-[#8B7CE8]/60 bg-[#1C1632] px-4 py-2 text-xs font-semibold text-[#A799F5] transition-colors hover:border-[#8B7CE8] hover:text-white disabled:opacity-60"
          >
            <Save className="h-3.5 w-3.5" aria-hidden="true" />
            <span>
              {publishing
                ? 'Saving...'
                : status?.githubWriteReady
                  ? 'Save to GitHub'
                  : 'Save Draft'}
            </span>
          </button>
          <button
            type="button"
            onClick={() => handlePublishAll(true)}
            disabled={publishing}
            className="inline-flex min-h-[42px] cursor-pointer items-center gap-2 rounded-lg bg-[#8B7CE8] px-5 py-2 text-xs font-semibold text-white transition-colors hover:bg-[#7968DC] disabled:opacity-60"
          >
            <Check className="h-3.5 w-3.5" aria-hidden="true" />
            <span>{publishing ? 'Saving...' : 'Save & Exit'}</span>
          </button>
        </div>
      </div>

      {errorMsg && (
        <div
          role="alert"
          className="rounded-xl border border-rose-500/40 bg-rose-950/30 px-4 py-3 text-xs text-rose-200"
        >
          {errorMsg}
        </div>
      )}

      {publishResult && (
        <div className="rounded-2xl border border-[#8B7CE8]/60 bg-[#1C1632] p-5 space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-2.5 text-sm font-medium text-white">
              <Check className="h-4 w-4 text-[#A799F5]" aria-hidden="true" />
              <span>{publishResult.note}</span>
            </div>
            {publishResult.readmeMarkdown && (
              <button
                type="button"
                onClick={() => {
                  navigator.clipboard.writeText(publishResult.readmeMarkdown);
                  showToast('Copied updated README.md markdown');
                }}
                className="inline-flex min-h-[36px] cursor-pointer items-center gap-1.5 rounded-lg border border-[#2B224A] bg-[#140F24] px-3 py-1.5 text-xs font-medium text-[#A799F5] hover:text-white"
              >
                <Copy className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Copy README.md</span>
              </button>
            )}
          </div>
        </div>
      )}

      {/* Commit message bar */}
      <div className="flex flex-col gap-3 rounded-xl border border-[#2B224A] bg-[#140F24] p-4 sm:flex-row sm:items-center">
        <label
          htmlFor="commit-msg-input"
          className="shrink-0 text-xs font-medium text-[#B9B0D0]"
        >
          GitHub Commit Message:
        </label>
        <input
          id="commit-msg-input"
          type="text"
          value={commitMessage}
          onChange={(e) => setCommitMessage(e.target.value)}
          className="min-h-[38px] flex-1 rounded-lg border border-[#2B224A] bg-[#0B0814] px-3 text-xs text-white focus:border-[#8B7CE8] focus:outline-none"
        />
      </div>

      {/* Section Tabs */}
      <div
        role="tablist"
        aria-label="Edit portfolio sections"
        className="flex flex-wrap items-center gap-1.5 rounded-xl border border-[#2B224A] bg-[#140F24] p-1.5"
      >
        {(
          [
            { id: 'projects', label: `Projects (${projects.length})` },
            { id: 'experience', label: `Experience & Education (${experience.length})` },
            { id: 'credentials', label: `Credentials & CV (${certifications.length})` },
            { id: 'profile', label: 'Profile & Availability' },
          ] as const
        ).map((t) => (
          <button
            key={t.id}
            type="button"
            role="tab"
            aria-selected={tab === t.id}
            onClick={() => setTab(t.id)}
            className={`min-h-[40px] cursor-pointer whitespace-nowrap rounded-lg px-4 py-2 text-xs font-medium transition-colors ${
              tab === t.id
                ? 'bg-[#8B7CE8] text-white'
                : 'text-[#B9B0D0] hover:bg-[#1C1632] hover:text-white'
            }`}
          >
            {t.label}
          </button>
        ))}
      </div>

      {/* TAB 1: PROJECTS */}
      {tab === 'projects' && (
        <div className="grid grid-cols-1 gap-8 lg:grid-cols-12">
          {/* Add / Edit Project Form */}
          <form
            onSubmit={saveProjectToList}
            className="space-y-4 rounded-2xl border border-[#2B224A] bg-[#140F24] p-6 lg:col-span-5"
          >
            <div className="flex items-center justify-between">
              <h2 className="font-display text-lg font-semibold text-white">
                {editingProjId ? 'Edit Project Entry' : 'Add New Project'}
              </h2>
              {editingProjId && (
                <button
                  type="button"
                  onClick={resetProjectForm}
                  className="text-xs text-[#A799F5] hover:text-white"
                >
                  Cancel edit
                </button>
              )}
            </div>

            <div>
              <label className="block text-xs text-[#B9B0D0]">Project Title</label>
              <input
                type="text"
                required
                value={projTitle}
                onChange={(e) => setProjTitle(e.target.value)}
                placeholder="e.g. Sales Forecasting Dashboard"
                className="mt-1.5 min-h-[42px] w-full rounded-xl border border-[#2B224A] bg-[#0B0814] px-3.5 text-sm text-white focus:border-[#8B7CE8] focus:outline-none"
              />
            </div>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div>
                <label className="block text-xs text-[#B9B0D0]">Category</label>
                <select
                  value={projCategory}
                  onChange={(e) =>
                    setProjCategory(e.target.value as Exclude<ProjectCategory, 'All'>)
                  }
                  className="mt-1.5 min-h-[42px] w-full rounded-xl border border-[#2B224A] bg-[#0B0814] px-3 text-sm text-white focus:border-[#8B7CE8] focus:outline-none"
                >
                  {PROJECT_CATEGORIES.map((c) => (
                    <option key={c} value={c}>
                      {c}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-xs text-[#B9B0D0]">
                  Tools (comma separated)
                </label>
                <input
                  type="text"
                  value={projTools}
                  onChange={(e) => setProjTools(e.target.value)}
                  placeholder="Power BI, SQL, DAX"
                  className="mt-1.5 min-h-[42px] w-full rounded-xl border border-[#2B224A] bg-[#0B0814] px-3.5 text-sm text-white focus:border-[#8B7CE8] focus:outline-none"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs text-[#B9B0D0]">Overview Summary</label>
              <textarea
                rows={3}
                required
                value={projSummary}
                onChange={(e) => setProjSummary(e.target.value)}
                placeholder="Describe the objective, methodology, and business impact..."
                className="mt-1.5 w-full rounded-xl border border-[#2B224A] bg-[#0B0814] p-3.5 text-sm text-white focus:border-[#8B7CE8] focus:outline-none"
              />
            </div>

            <div>
              <label className="block text-xs text-[#B9B0D0]">
                Key Highlights (one bullet per line)
              </label>
              <textarea
                rows={3}
                value={projHighlights}
                onChange={(e) => setProjHighlights(e.target.value)}
                placeholder="Built interactive KPIs&#10;Automated data cleaning pipeline"
                className="mt-1.5 w-full rounded-xl border border-[#2B224A] bg-[#0B0814] p-3.5 text-sm text-white focus:border-[#8B7CE8] focus:outline-none"
              />
            </div>

            {/* File uploaders for Project Artifact & Screenshot */}
            <div className="space-y-3 rounded-xl border border-[#2B224A] bg-[#0B0814] p-4">
              <div>
                <label className="block text-xs text-[#B9B0D0]">
                  Project File (PDF, XLSX, IPYNB, PY) or URL
                </label>
                <div className="mt-1.5 flex gap-2">
                  <input
                    type="text"
                    value={projArtifactTarget}
                    onChange={(e) => setProjArtifactTarget(e.target.value)}
                    placeholder="filename.pdf or https://..."
                    className="min-h-[40px] flex-1 rounded-lg border border-[#2B224A] bg-[#140F24] px-3 text-xs text-white focus:border-[#8B7CE8] focus:outline-none"
                  />
                  <label className="inline-flex min-h-[40px] cursor-pointer items-center gap-1.5 rounded-lg border border-[#2B224A] bg-[#1C1632] px-3 text-xs font-medium text-[#A799F5] hover:border-[#8B7CE8] hover:text-white">
                    <FileUp className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>{uploading ? '...' : 'Upload'}</span>
                    <input
                      type="file"
                      accept=".pdf,.xlsx,.xls,.csv,.py,.ipynb,.sql,.png,.jpg,.jpeg"
                      className="hidden"
                      onChange={async (e) => {
                        const file = e.target.files?.[0];
                        if (!file) return;
                        const uploaded = await uploadSingleFile(file);
                        if (uploaded) setProjArtifactTarget(uploaded);
                        e.target.value = '';
                      }}
                    />
                  </label>
                </div>
              </div>

              <div>
                <label className="block text-xs text-[#B9B0D0]">
                  Screenshot Images (comma-separated filenames)
                </label>
                <div className="mt-1.5 flex gap-2">
                  <input
                    type="text"
                    value={projImagesText}
                    onChange={(e) => setProjImagesText(e.target.value)}
                    placeholder="screen1.png, screen2.png"
                    className="min-h-[40px] flex-1 rounded-lg border border-[#2B224A] bg-[#140F24] px-3 text-xs text-white focus:border-[#8B7CE8] focus:outline-none"
                  />
                  <label className="inline-flex min-h-[40px] cursor-pointer items-center gap-1.5 rounded-lg border border-[#2B224A] bg-[#1C1632] px-3 text-xs font-medium text-[#A799F5] hover:border-[#8B7CE8] hover:text-white">
                    <Upload className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>{uploading ? '...' : 'Image'}</span>
                    <input
                      type="file"
                      accept=".png,.jpg,.jpeg,.webp"
                      className="hidden"
                      onChange={async (e) => {
                        const file = e.target.files?.[0];
                        if (!file) return;
                        const uploaded = await uploadSingleFile(file);
                        if (uploaded) {
                          setProjImagesText((prev) =>
                            prev.trim() ? `${prev.trim()}, ${uploaded}` : uploaded
                          );
                        }
                        e.target.value = '';
                      }}
                    />
                  </label>
                </div>
              </div>
            </div>

            <button
              type="submit"
              className="inline-flex min-h-[44px] w-full cursor-pointer items-center justify-center gap-2 rounded-lg bg-[#8B7CE8] px-4 py-2 text-xs font-semibold text-white hover:bg-[#7968DC]"
            >
              <Plus className="h-4 w-4" aria-hidden="true" />
              <span>{editingProjId ? 'Update Project in List' : 'Add Project to List'}</span>
            </button>
          </form>

          {/* Current Projects List */}
          <div className="space-y-3 lg:col-span-7">
            <h2 className="font-display text-lg font-semibold text-white">
              Current Projects ({projects.length})
            </h2>
            {projects.map((proj, idx) => (
              <div
                key={proj.id}
                className="flex flex-col justify-between gap-4 rounded-xl border border-[#2B224A] bg-[#140F24] p-5 sm:flex-row sm:items-start"
              >
                <div className="min-w-0 space-y-1">
                  <p className="text-xs text-[#A799F5]">
                    {proj.category} · {proj.tools.slice(0, 3).join(' · ')}
                  </p>
                  <h3 className="font-display text-base font-semibold text-white">
                    {proj.title}
                  </h3>
                  <p className="line-clamp-2 text-xs text-[#B9B0D0]">
                    {proj.summary}
                  </p>
                </div>

                <div className="flex shrink-0 items-center gap-2">
                  <button
                    type="button"
                    onClick={() => moveProject(idx, -1)}
                    disabled={idx === 0}
                    aria-label="Move project up"
                    className="inline-flex h-9 w-9 cursor-pointer items-center justify-center rounded-lg border border-[#2B224A] bg-[#1C1632] text-[#B9B0D0] hover:text-white disabled:opacity-40"
                  >
                    <ArrowUp className="h-3.5 w-3.5" aria-hidden="true" />
                  </button>
                  <button
                    type="button"
                    onClick={() => moveProject(idx, 1)}
                    disabled={idx === projects.length - 1}
                    aria-label="Move project down"
                    className="inline-flex h-9 w-9 cursor-pointer items-center justify-center rounded-lg border border-[#2B224A] bg-[#1C1632] text-[#B9B0D0] hover:text-white disabled:opacity-40"
                  >
                    <ArrowDown className="h-3.5 w-3.5" aria-hidden="true" />
                  </button>
                  <button
                    type="button"
                    onClick={() => startEditProject(proj)}
                    aria-label={`Edit ${proj.title}`}
                    className="inline-flex h-9 w-9 cursor-pointer items-center justify-center rounded-lg border border-[#2B224A] bg-[#1C1632] text-[#A799F5] hover:border-[#8B7CE8] hover:text-white"
                  >
                    <Pencil className="h-3.5 w-3.5" aria-hidden="true" />
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setProjects((prev) => prev.filter((p) => p.id !== proj.id));
                      showToast('Removed project from draft');
                    }}
                    aria-label={`Delete ${proj.title}`}
                    className="inline-flex h-9 w-9 cursor-pointer items-center justify-center rounded-lg border border-[#2B224A] bg-[#1C1632] text-rose-300 hover:border-rose-400"
                  >
                    <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* TAB 2: EXPERIENCE & EDUCATION */}
      {tab === 'experience' && (
        <div className="space-y-10">
          <div className="grid grid-cols-1 gap-8 lg:grid-cols-12">
            <form
              onSubmit={saveExpToList}
              className="space-y-4 rounded-2xl border border-[#2B224A] bg-[#140F24] p-6 lg:col-span-5"
            >
              <div className="flex items-center justify-between">
                <h2 className="font-display text-lg font-semibold text-white">
                  {editingExpId ? 'Edit Experience' : 'Add Work Experience'}
                </h2>
                {editingExpId && (
                  <button
                    type="button"
                    onClick={resetExpForm}
                    className="text-xs text-[#A799F5] hover:text-white"
                  >
                    Cancel edit
                  </button>
                )}
              </div>

              <div>
                <label className="block text-xs text-[#B9B0D0]">Role / Position</label>
                <input
                  type="text"
                  required
                  value={expRole}
                  onChange={(e) => setExpRole(e.target.value)}
                  placeholder="e.g. Data Analyst Freelancer"
                  className="mt-1.5 min-h-[42px] w-full rounded-xl border border-[#2B224A] bg-[#0B0814] px-3.5 text-sm text-white focus:border-[#8B7CE8] focus:outline-none"
                />
              </div>

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div>
                  <label className="block text-xs text-[#B9B0D0]">Organization</label>
                  <input
                    type="text"
                    value={expCompany}
                    onChange={(e) => setExpCompany(e.target.value)}
                    placeholder="Company name"
                    className="mt-1.5 min-h-[42px] w-full rounded-xl border border-[#2B224A] bg-[#0B0814] px-3.5 text-sm text-white focus:border-[#8B7CE8] focus:outline-none"
                  />
                </div>
                <div>
                  <label className="block text-xs text-[#B9B0D0]">Period</label>
                  <input
                    type="text"
                    value={expPeriod}
                    onChange={(e) => setExpPeriod(e.target.value)}
                    placeholder="e.g. April 2026 - August 2026"
                    className="mt-1.5 min-h-[42px] w-full rounded-xl border border-[#2B224A] bg-[#0B0814] px-3.5 text-sm text-white focus:border-[#8B7CE8] focus:outline-none"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs text-[#B9B0D0]">
                  Responsibilities & Outcomes (one per line)
                </label>
                <textarea
                  rows={4}
                  value={expHighlights}
                  onChange={(e) => setExpHighlights(e.target.value)}
                  className="mt-1.5 w-full rounded-xl border border-[#2B224A] bg-[#0B0814] p-3.5 text-sm text-white focus:border-[#8B7CE8] focus:outline-none"
                />
              </div>

              <div>
                <label className="block text-xs text-[#B9B0D0]">
                  Experience Letter / Certificate PDF (optional)
                </label>
                <div className="mt-1.5 flex gap-2">
                  <input
                    type="text"
                    value={expCertTarget}
                    onChange={(e) => setExpCertTarget(e.target.value)}
                    placeholder="Experience_Certificate.pdf"
                    className="min-h-[40px] flex-1 rounded-lg border border-[#2B224A] bg-[#0B0814] px-3 text-xs text-white focus:border-[#8B7CE8] focus:outline-none"
                  />
                  <label className="inline-flex min-h-[40px] cursor-pointer items-center gap-1.5 rounded-lg border border-[#2B224A] bg-[#1C1632] px-3 text-xs font-medium text-[#A799F5]">
                    <Upload className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>Upload</span>
                    <input
                      type="file"
                      accept=".pdf,.png,.jpg"
                      className="hidden"
                      onChange={async (e) => {
                        const file = e.target.files?.[0];
                        if (!file) return;
                        const uploaded = await uploadSingleFile(file);
                        if (uploaded) setExpCertTarget(uploaded);
                        e.target.value = '';
                      }}
                    />
                  </label>
                </div>
              </div>

              <button
                type="submit"
                className="inline-flex min-h-[44px] w-full cursor-pointer items-center justify-center gap-2 rounded-lg bg-[#8B7CE8] px-4 py-2 text-xs font-semibold text-white hover:bg-[#7968DC]"
              >
                <Plus className="h-4 w-4" aria-hidden="true" />
                <span>{editingExpId ? 'Update Experience' : 'Add Experience'}</span>
              </button>
            </form>

            <div className="space-y-3 lg:col-span-7">
              <h2 className="font-display text-lg font-semibold text-white">
                Work Experience Entries ({experience.length})
              </h2>
              {experience.map((item) => (
                <div
                  key={item.id}
                  className="flex flex-col justify-between gap-4 rounded-xl border border-[#2B224A] bg-[#140F24] p-5 sm:flex-row sm:items-start"
                >
                  <div className="space-y-1">
                    <p className="font-mono-num text-xs text-[#A799F5]">
                      {item.period || 'Past Role'}
                    </p>
                    <h3 className="font-display text-base font-semibold text-white">
                      {item.role}
                    </h3>
                    <p className="text-xs text-[#B9B0D0]">{item.company}</p>
                    <p className="text-xs text-[#8A80A5]">
                      {item.highlights.length} highlight bullet(s)
                    </p>
                  </div>

                  <div className="flex shrink-0 items-center gap-2">
                    <button
                      type="button"
                      onClick={() => startEditExp(item)}
                      aria-label={`Edit ${item.role}`}
                      className="inline-flex h-9 w-9 cursor-pointer items-center justify-center rounded-lg border border-[#2B224A] bg-[#1C1632] text-[#A799F5] hover:border-[#8B7CE8] hover:text-white"
                    >
                      <Pencil className="h-3.5 w-3.5" aria-hidden="true" />
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        setExperience((prev) => prev.filter((x) => x.id !== item.id));
                        showToast('Removed experience entry from draft');
                      }}
                      aria-label={`Delete ${item.role}`}
                      className="inline-flex h-9 w-9 cursor-pointer items-center justify-center rounded-lg border border-[#2B224A] bg-[#1C1632] text-rose-300 hover:border-rose-400"
                    >
                      <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Education Editor */}
          <div className="grid grid-cols-1 gap-8 border-t border-[#2B224A] pt-8 lg:grid-cols-12">
            <form
              onSubmit={saveEduToList}
              className="space-y-4 rounded-2xl border border-[#2B224A] bg-[#140F24] p-6 lg:col-span-5"
            >
              <h2 className="font-display text-lg font-semibold text-white">
                {editingEduId ? 'Edit Education' : 'Add Education'}
              </h2>
              <input
                type="text"
                required
                value={eduDegree}
                onChange={(e) => setEduDegree(e.target.value)}
                placeholder="Degree / Program"
                className="min-h-[42px] w-full rounded-xl border border-[#2B224A] bg-[#0B0814] px-3.5 text-sm text-white focus:border-[#8B7CE8] focus:outline-none"
              />
              <input
                type="text"
                required
                value={eduInstitution}
                onChange={(e) => setEduInstitution(e.target.value)}
                placeholder="Institution"
                className="min-h-[42px] w-full rounded-xl border border-[#2B224A] bg-[#0B0814] px-3.5 text-sm text-white focus:border-[#8B7CE8] focus:outline-none"
              />
              <input
                type="text"
                value={eduPeriod}
                onChange={(e) => setEduPeriod(e.target.value)}
                placeholder="Years (e.g. 2023-2024)"
                className="min-h-[42px] w-full rounded-xl border border-[#2B224A] bg-[#0B0814] px-3.5 text-sm text-white focus:border-[#8B7CE8] focus:outline-none"
              />
              <button
                type="submit"
                className="inline-flex min-h-[42px] w-full cursor-pointer items-center justify-center rounded-lg bg-[#8B7CE8] px-4 py-2 text-xs font-semibold text-white hover:bg-[#7968DC]"
              >
                {editingEduId ? 'Update Education' : 'Add Education'}
              </button>
            </form>

            <div className="space-y-3 lg:col-span-7">
              <h2 className="font-display text-lg font-semibold text-white">
                Education ({education.length})
              </h2>
              {education.map((edu) => (
                <div
                  key={edu.id}
                  className="flex items-center justify-between gap-4 rounded-xl border border-[#2B224A] bg-[#140F24] p-4"
                >
                  <div>
                    <p className="font-display text-sm font-semibold text-white">
                      {edu.degree}
                    </p>
                    <p className="text-xs text-[#B9B0D0]">
                      {edu.institution} {edu.period ? `· ${edu.period}` : ''}
                    </p>
                  </div>
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => {
                        setEditingEduId(edu.id);
                        setEduDegree(edu.degree);
                        setEduInstitution(edu.institution);
                        setEduPeriod(edu.period);
                      }}
                      className="inline-flex h-9 w-9 cursor-pointer items-center justify-center rounded-lg border border-[#2B224A] bg-[#1C1632] text-[#A799F5]"
                    >
                      <Pencil className="h-3.5 w-3.5" aria-hidden="true" />
                    </button>
                    <button
                      type="button"
                      onClick={() =>
                        setEducation((prev) => prev.filter((x) => x.id !== edu.id))
                      }
                      className="inline-flex h-9 w-9 cursor-pointer items-center justify-center rounded-lg border border-[#2B224A] bg-[#1C1632] text-rose-300"
                    >
                      <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* TAB 3: CREDENTIALS & CV */}
      {tab === 'credentials' && (
        <div className="grid grid-cols-1 gap-8 lg:grid-cols-12">
          <form
            onSubmit={saveCertToList}
            className="space-y-4 rounded-2xl border border-[#2B224A] bg-[#140F24] p-6 lg:col-span-5"
          >
            <div className="flex items-center justify-between">
              <h2 className="font-display text-lg font-semibold text-white">
                {editingCertId ? 'Edit Credential' : 'Add Certification'}
              </h2>
              {editingCertId && (
                <button
                  type="button"
                  onClick={resetCertForm}
                  className="text-xs text-[#A799F5]"
                >
                  Cancel
                </button>
              )}
            </div>

            <div>
              <label className="block text-xs text-[#B9B0D0]">Certificate Title</label>
              <input
                type="text"
                required
                value={certTitle}
                onChange={(e) => setCertTitle(e.target.value)}
                placeholder="e.g. Microsoft Certified: Power BI Data Analyst"
                className="mt-1.5 min-h-[42px] w-full rounded-xl border border-[#2B224A] bg-[#0B0814] px-3.5 text-sm text-white focus:border-[#8B7CE8] focus:outline-none"
              />
            </div>

            <div>
              <label className="block text-xs text-[#B9B0D0]">Issuer</label>
              <input
                type="text"
                value={certIssuer}
                onChange={(e) => setCertIssuer(e.target.value)}
                placeholder="e.g. Microsoft Learn"
                className="mt-1.5 min-h-[42px] w-full rounded-xl border border-[#2B224A] bg-[#0B0814] px-3.5 text-sm text-white focus:border-[#8B7CE8] focus:outline-none"
              />
            </div>

            <div>
              <label className="block text-xs text-[#B9B0D0]">
                Certificate PDF Filename or Link
              </label>
              <div className="mt-1.5 flex gap-2">
                <input
                  type="text"
                  required
                  value={certTarget}
                  onChange={(e) => setCertTarget(e.target.value)}
                  placeholder="Certificate.pdf"
                  className="min-h-[40px] flex-1 rounded-lg border border-[#2B224A] bg-[#0B0814] px-3 text-xs text-white focus:border-[#8B7CE8] focus:outline-none"
                />
                <label className="inline-flex min-h-[40px] cursor-pointer items-center gap-1.5 rounded-lg border border-[#2B224A] bg-[#1C1632] px-3 text-xs font-medium text-[#A799F5]">
                  <Upload className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>Upload PDF</span>
                  <input
                    type="file"
                    accept=".pdf,.png,.jpg"
                    className="hidden"
                    onChange={async (e) => {
                      const file = e.target.files?.[0];
                      if (!file) return;
                      const uploaded = await uploadSingleFile(file);
                      if (uploaded) setCertTarget(uploaded);
                      e.target.value = '';
                    }}
                  />
                </label>
              </div>
            </div>

            <button
              type="submit"
              className="inline-flex min-h-[44px] w-full cursor-pointer items-center justify-center rounded-lg bg-[#8B7CE8] px-4 py-2 text-xs font-semibold text-white hover:bg-[#7968DC]"
            >
              {editingCertId ? 'Update Credential' : 'Add Credential'}
            </button>

            <div className="border-t border-[#2B224A] pt-4 space-y-2">
              <label className="block text-xs font-medium text-[#A799F5]">
                Resume / CV PDF File
              </label>
              <div className="flex gap-2">
                <input
                  type="text"
                  value={cvFile}
                  onChange={(e) => setCvFile(e.target.value)}
                  className="min-h-[40px] flex-1 rounded-lg border border-[#2B224A] bg-[#0B0814] px-3 text-xs text-white"
                />
                <label className="inline-flex min-h-[40px] cursor-pointer items-center gap-1.5 rounded-lg border border-[#2B224A] bg-[#1C1632] px-3 text-xs font-medium text-[#A799F5]">
                  <Upload className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>Update CV</span>
                  <input
                    type="file"
                    accept=".pdf"
                    className="hidden"
                    onChange={async (e) => {
                      const file = e.target.files?.[0];
                      if (!file) return;
                      const uploaded = await uploadSingleFile(file);
                      if (uploaded) setCvFile(uploaded);
                      e.target.value = '';
                    }}
                  />
                </label>
              </div>
            </div>
          </form>

          <div className="space-y-3 lg:col-span-7">
            <h2 className="font-display text-lg font-semibold text-white">
              Current Certifications ({certifications.length})
            </h2>
            {certifications.map((cert) => (
              <div
                key={cert.id}
                className="flex items-center justify-between gap-4 rounded-xl border border-[#2B224A] bg-[#140F24] p-4"
              >
                <div className="min-w-0">
                  <p className="text-xs text-[#A799F5]">{cert.issuer}</p>
                  <p className="truncate font-display text-sm font-semibold text-white">
                    {cert.title}
                  </p>
                  <p className="truncate font-mono-num text-xs text-[#8A80A5]">
                    {cert.rawTarget || cert.url}
                  </p>
                </div>
                <div className="flex shrink-0 items-center gap-2">
                  <button
                    type="button"
                    onClick={() => {
                      setEditingCertId(cert.id);
                      setCertTitle(cert.title);
                      setCertIssuer(cert.issuer);
                      setCertTarget(cert.rawTarget || cert.url);
                    }}
                    className="inline-flex h-9 w-9 cursor-pointer items-center justify-center rounded-lg border border-[#2B224A] bg-[#1C1632] text-[#A799F5]"
                  >
                    <Pencil className="h-3.5 w-3.5" aria-hidden="true" />
                  </button>
                  <button
                    type="button"
                    onClick={() =>
                      setCertifications((prev) => prev.filter((c) => c.id !== cert.id))
                    }
                    className="inline-flex h-9 w-9 cursor-pointer items-center justify-center rounded-lg border border-[#2B224A] bg-[#1C1632] text-rose-300"
                  >
                    <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* TAB 4: PROFILE & CONTACT */}
      {tab === 'profile' && (
        <div className="rounded-2xl border border-[#2B224A] bg-[#140F24] p-6 sm:p-8 space-y-5">
          <h2 className="font-display text-lg font-semibold text-white">
            Profile, Availability & Contact Details
          </h2>

          <div>
            <label className="block text-xs text-[#B9B0D0]">Headline / Availability</label>
            <input
              type="text"
              value={headline}
              onChange={(e) => setHeadline(e.target.value)}
              className="mt-1.5 min-h-[44px] w-full rounded-xl border border-[#2B224A] bg-[#0B0814] px-4 text-sm text-white focus:border-[#8B7CE8] focus:outline-none"
            />
          </div>

          <div>
            <label className="block text-xs text-[#B9B0D0]">
              About Paragraphs (separated by blank line)
            </label>
            <textarea
              rows={6}
              value={aboutText}
              onChange={(e) => setAboutText(e.target.value)}
              className="mt-1.5 w-full rounded-xl border border-[#2B224A] bg-[#0B0814] p-4 text-sm text-white focus:border-[#8B7CE8] focus:outline-none"
            />
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label className="block text-xs text-[#B9B0D0]">Email</label>
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="mt-1.5 min-h-[42px] w-full rounded-xl border border-[#2B224A] bg-[#0B0814] px-4 text-sm text-white"
              />
            </div>
            <div>
              <label className="block text-xs text-[#B9B0D0]">Phone</label>
              <input
                type="text"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                className="mt-1.5 min-h-[42px] w-full rounded-xl border border-[#2B224A] bg-[#0B0814] px-4 text-sm text-white"
              />
            </div>
            <div>
              <label className="block text-xs text-[#B9B0D0]">Location</label>
              <input
                type="text"
                value={location}
                onChange={(e) => setLocation(e.target.value)}
                className="mt-1.5 min-h-[42px] w-full rounded-xl border border-[#2B224A] bg-[#0B0814] px-4 text-sm text-white"
              />
            </div>
            <div>
              <label className="block text-xs text-[#B9B0D0]">LinkedIn URL</label>
              <input
                type="url"
                value={linkedinUrl}
                onChange={(e) => setLinkedinUrl(e.target.value)}
                className="mt-1.5 min-h-[42px] w-full rounded-xl border border-[#2B224A] bg-[#0B0814] px-4 text-sm text-white"
              />
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
