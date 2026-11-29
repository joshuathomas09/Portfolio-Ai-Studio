import type {
  CertificationItem,
  EducationItem,
  ExperienceItem,
  PortfolioPayload,
  ProjectCategory,
  ProjectItem,
  RepoFileItem,
  SkillGroup,
} from '../src/types/portfolio.ts';

const GITHUB_OWNER = 'joshuathomas09';
const GITHUB_REPO = 'JoshuaThomas_Portfolio';
const GITHUB_BRANCH = 'main';
const CACHE_TTL_MS = 5 * 60 * 1000;

interface GitHubContentEntry {
  name: string;
  path: string;
  size: number;
  type: string;
  html_url: string;
  download_url: string | null;
}

interface GitHubRepoSummary {
  name: string;
  description: string | null;
  html_url: string;
  language: string | null;
  topics?: string[];
  updated_at: string;
  fork: boolean;
}

interface CacheState {
  payload: PortfolioPayload | null;
  fetchedAt: number;
  allowedFiles: Set<string>;
  latestReadmeText: string;
  previewAssets: Map<string, Buffer>;
}

const cache: CacheState = {
  payload: null,
  fetchedAt: 0,
  latestReadmeText: '',
  previewAssets: new Map(),
  allowedFiles: new Set([
    'Joshua_Pic.png',
    'Joshua1.jpg',
    'JoshuaPic.jpg.jpeg',
    'JoshuaPic1.jpg.jpeg',
    'em1.png',
    'em2.png',
    'em3.png',
    'Email_marketing.png',
    'JOSHUA THOMAS_CV.pdf',
    'JoshuaThomas_Data_Analyst.pdf',
    'Excel Analytics & Dashboard.xlsx',
    'python_code-JoshuaThomas Capstone.pdf',
    'joshua thomas DVT story.pdf',
    'Python_Code - JoshuaThomas_FRA.pdf',
    'Traineeship_Certificate_Letter_222480.pdf',
    'Joshua Thomas_FF_ExpCertificate.pdf',
    'JOSHUA THOMAS - Data Science Certificate.pdf',
    'Joshua Thomas- GEN AI.pdf',
    'RnC_Certificate.pdf',
    'Achievements - joshuathomas-3939 _ Microsoft Learn.pdf',
    'Achievements - joshuathomas-3939 _ Microsoft Learn1.pdf',
    'Coursera TMWHYCLMTOU1.pdf',
  ]),
};

export function getAllowedRepoFiles(): Set<string> {
  return cache.allowedFiles;
}

export function getPreviewAssetBuffer(fileName: string): Buffer | undefined {
  return cache.previewAssets.get(fileName);
}

export function sanitizeExternalUrl(rawUrl: string | undefined, fallback = ''): string {
  if (!rawUrl) return fallback;
  const trimmed = rawUrl.trim();
  if (!trimmed) return fallback;
  try {
    const parsed = new URL(trimmed);
    if (
      parsed.protocol === 'https:' ||
      parsed.protocol === 'http:' ||
      parsed.protocol === 'mailto:' ||
      parsed.protocol === 'tel:'
    ) {
      return parsed.toString();
    }
  } catch {
    // Relative repo path handled elsewhere
  }
  return fallback;
}

function buildGithubBlobUrl(filePath: string): string {
  const clean = filePath.replace(/^\/+/, '');
  const encoded = clean.split('/').map(encodeURIComponent).join('/');
  return `https://github.com/${GITHUB_OWNER}/${GITHUB_REPO}/blob/${GITHUB_BRANCH}/${encoded}`;
}

function buildGithubRawAssetUrl(filePath: string): string {
  const clean = filePath.replace(/^\/+/, '');
  return `/api/github-asset?file=${encodeURIComponent(clean)}`;
}

function resolveRepoLink(target: string): string {
  const trimmed = target.trim();
  if (!trimmed) return '';
  if (/^(https?:|mailto:|tel:)/i.test(trimmed)) {
    return sanitizeExternalUrl(trimmed);
  }
  return buildGithubBlobUrl(trimmed);
}

function resolveRepoImage(target: string): string {
  const trimmed = target.trim();
  if (!trimmed) return '';
  if (/^https?:\/\//i.test(trimmed)) {
    return sanitizeExternalUrl(trimmed);
  }
  return buildGithubRawAssetUrl(trimmed);
}

function stripLeadingDecorators(text: string): string {
  return text
    .replace(/^[\s🔹✅🌍🔍💡📊📈🏨📜🧠🎯📫💼🎓👋🚀⬇️📞📧📍🌐🔗\-*•]+/gu, '')
    .replace(/\s+/g, ' ')
    .trim();
}

function slugify(input: string): string {
  return input
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');
}

function inferProjectCategory(title: string, body: string, tools: string[]): Exclude<ProjectCategory, 'All'> {
  const combined = `${title} ${body} ${tools.join(' ')}`.toLowerCase();
  if (
    combined.includes('power automate') ||
    combined.includes('copilot') ||
    combined.includes('office scripts') ||
    combined.includes('sharepoint') ||
    combined.includes('ai agent')
  ) {
    return 'AI & Automation';
  }
  if (combined.includes('power bi') || combined.includes('tableau') || combined.includes('dax')) {
    return 'BI & Dashboards';
  }
  if (
    combined.includes('python') ||
    combined.includes('gradient boosting') ||
    combined.includes('random forest') ||
    combined.includes('machine learning') ||
    combined.includes('prediction') ||
    combined.includes('bankruptcy')
  ) {
    return 'Python & ML';
  }
  return 'Excel & Analytics';
}

function inferFileKind(name: string): RepoFileItem['kind'] {
  const lower = name.toLowerCase();
  if (/\.(png|jpe?g|webp|gif|svg)$/i.test(lower)) return 'image';
  if (/\.(xlsx|xls|csv)$/i.test(lower)) return 'spreadsheet';
  if (/\.(py|ipynb|sql|ts|js|pbix|twbx)$/i.test(lower)) return 'code';
  if (/\.(pdf|docx?|md|txt)$/i.test(lower)) return 'document';
  return 'other';
}

function inferCertIssuer(title: string, filename: string): string {
  const combined = `${title} ${filename}`.toLowerCase();
  if (combined.includes('microsoft') || combined.includes('copilot')) return 'Microsoft Learn';
  if (combined.includes('great learning') || combined.includes('data science') || combined.includes('gen ai')) {
    return 'Great Learning · UT Austin';
  }
  if (combined.includes('coursera') || combined.includes('deeplearning')) return 'DeepLearning.AI · Coursera';
  if (combined.includes('rows') || combined.includes('rnc')) return 'Rows & Columns';
  return 'Verified Credential';
}

function prettifyFilename(filename: string): string {
  return filename
    .replace(/\.[^.]+$/, '')
    .replace(/[_-]+/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

function splitMarkdownSections(markdown: string): Record<string, string> {
  const sections: Record<string, string> = {};
  const lines = markdown.split(/\r?\n/);
  let currentKey = 'intro';
  let buffer: string[] = [];

  for (const line of lines) {
    const h2Match = line.match(/^##\s+(.+)$/);
    if (h2Match) {
      sections[currentKey] = buffer.join('\n').trim();
      currentKey = stripLeadingDecorators(h2Match[1]).toLowerCase();
      buffer = [];
    } else {
      buffer.push(line);
    }
  }
  sections[currentKey] = buffer.join('\n').trim();
  return sections;
}

function findSection(sections: Record<string, string>, keywords: string[]): string {
  for (const [key, val] of Object.entries(sections)) {
    if (keywords.some((kw) => key.includes(kw))) {
      return val;
    }
  }
  return '';
}

function parseAboutParagraphs(aboutRaw: string): string[] {
  if (!aboutRaw) return [];
  const cleaned = aboutRaw
    .replace(/🚀.*$/gm, '')
    .replace(/---+/g, '')
    .trim();

  // Handle paragraphs separated by blank lines or dense prose blocks
  const blocks = cleaned
    .split(/\n\s*\n/)
    .map((p) => p.replace(/\n+/g, ' ').trim())
    .filter((p) => p.length > 20);

  if (blocks.length > 1) return blocks;

  // Fallback: split long single block at natural sentence boundaries into 2-3 readable paragraphs
  const single = blocks[0] || cleaned;
  const sentences = single.split(/(?<=\.)(?=[A-Z])/);
  if (sentences.length <= 3) return [single];

  const mid = Math.ceil(sentences.length / 2);
  return [
    sentences.slice(0, mid).join(' ').trim(),
    sentences.slice(mid).join(' ').trim(),
  ].filter(Boolean);
}

function parseExperience(expRaw: string): { items: ExperienceItem[]; referencedFiles: Set<string> } {
  const items: ExperienceItem[] = [];
  const referencedFiles = new Set<string>();
  if (!expRaw) return { items, referencedFiles };

  const blocks = expRaw.split(/^###\s+/m).filter((b) => b.trim());
  blocks.forEach((block, idx) => {
    const lines = block.split(/\r?\n/);
    const heading = stripLeadingDecorators(lines[0] || '');
    const rest = lines.slice(1).join('\n');

    // Parse "Role - Company (Period)"
    let role = heading;
    let company = '';
    let period = '';

    const periodMatch = heading.match(/\(([^)]+)\)\s*$/);
    let headWithoutPeriod = heading;
    if (periodMatch) {
      period = periodMatch[1].trim();
      headWithoutPeriod = heading.slice(0, periodMatch.index).trim();
    }

    const parts = headWithoutPeriod.split(/\s+-\s+(?=[^-]+$)/);
    if (parts.length >= 2) {
      role = parts[0].trim();
      company = parts.slice(1).join(' - ').replace('KPIT Technolgies', 'KPIT Technologies').trim();
    }

    const highlights: string[] = [];
    let certificateUrl: string | undefined;
    let rawCertificateTarget: string | undefined;
    let certificateLabel: string | undefined;

    for (const rawLine of rest.split(/\r?\n/)) {
      const line = rawLine.trim();
      if (!line || line === '---') continue;

      const linkMatch = line.match(/^\[([^\]]+)\]\(([^)]+)\)$/);
      if (linkMatch) {
        certificateLabel = stripLeadingDecorators(linkMatch[1]) || 'View Certificate';
        rawCertificateTarget = linkMatch[2].trim();
        certificateUrl = resolveRepoLink(rawCertificateTarget);
        referencedFiles.add(rawCertificateTarget);
        continue;
      }

      if (line.startsWith('-')) {
        highlights.push(stripLeadingDecorators(line.replace(/^-+\s*/, '')));
      }
    }

    if (role) {
      items.push({
        id: `exp-${idx}-${slugify(role)}`,
        role,
        company,
        period,
        highlights,
        certificateUrl,
        rawCertificateTarget,
        certificateLabel,
      });
    }
  });

  return { items, referencedFiles };
}

function parseEducation(eduRaw: string): EducationItem[] {
  const items: EducationItem[] = [];
  if (!eduRaw) return items;

  const lines = eduRaw.split(/\r?\n/).filter((l) => l.trim() && l.trim() !== '---');
  let currentDegree = '';

  for (const rawLine of lines) {
    const line = rawLine.trim();
    if (line.startsWith('-')) {
      currentDegree = line.replace(/^-+\s*/, '').replace(/\*\*/g, '').trim();
    } else if (currentDegree) {
      const cleanInst = line.replace(/\*/g, '').trim();
      const periodMatch = cleanInst.match(/\((\d{4}\s*-\s*\d{4})\)/);
      const period = periodMatch ? periodMatch[1] : '';
      const institution = cleanInst.replace(/\((\d{4}\s*-\s*\d{4})\)/, '').replace(/^-+\s*/, '').trim();
      items.push({
        id: `edu-${items.length}-${slugify(currentDegree)}`,
        degree: currentDegree,
        institution,
        period,
      });
      currentDegree = '';
    }
  }

  return items;
}

function parseProjects(
  projRaw: string
): { items: ProjectItem[]; referencedFiles: Set<string> } {
  const items: ProjectItem[] = [];
  const referencedFiles = new Set<string>();
  if (!projRaw) return { items, referencedFiles };

  const blocks = projRaw.split(/^###\s+/m).filter((b) => b.trim());
  blocks.forEach((block, idx) => {
    const lines = block.split(/\r?\n/);
    const rawHeading = stripLeadingDecorators(lines[0] || '');
    const bodyLines = lines.slice(1);

    // Extract bracketed tool hint like "– [Power BI]" or "– [Python and Excel]"
    const bracketMatch = rawHeading.match(/[–-]\s*\[([^\]]+)\]\s*$/);
    const title = bracketMatch
      ? rawHeading.slice(0, bracketMatch.index).trim()
      : rawHeading;

    const bracketTools = bracketMatch
      ? bracketMatch[1]
          .split(/\s+and\s+|,|\|/i)
          .map((t) => t.trim())
          .filter(Boolean)
      : [];

    const highlights: string[] = [];
    const narrativeSentences: string[] = [];
    const tools: string[] = [...bracketTools];
    const images: string[] = [];
    const rawImages: string[] = [];
    let artifactUrl: string | undefined;
    let rawArtifactTarget: string | undefined;
    let artifactLabel: string | undefined;
    let inToolsNextLine = false;

    for (const rawLine of bodyLines) {
      const line = rawLine.trim();
      if (!line || line === '---' || line === 'Project Overview' || line === 'Key Features:') {
        inToolsNextLine = false;
        continue;
      }

      if (/^Tools(?:\s*&\s*Skills)?\s*:/i.test(line)) {
        const afterColon = line.replace(/^Tools(?:\s*&\s*Skills)?\s*:/i, '').trim();
        if (afterColon) {
          afterColon
            .split(/[,|]/)
            .map((t) => t.trim())
            .filter(Boolean)
            .forEach((t) => {
              if (!tools.includes(t)) tools.push(t);
            });
          inToolsNextLine = false;
        } else {
          inToolsNextLine = true;
        }
        continue;
      }

      if (inToolsNextLine) {
        line
          .split(/[,|]/)
          .map((t) => t.trim())
          .filter(Boolean)
          .forEach((t) => {
            if (!tools.includes(t)) tools.push(t);
          });
        inToolsNextLine = false;
        continue;
      }

      // Extract embedded markdown images on the line
      const imgRegex = /!\[[^\]]*\]\(([^)]+)\)/g;
      let imgMatch: RegExpExecArray | null;
      while ((imgMatch = imgRegex.exec(line)) !== null) {
        const target = imgMatch[1].trim();
        referencedFiles.add(target);
        if (!rawImages.includes(target)) rawImages.push(target);
        const resolved = resolveRepoImage(target);
        if (resolved && !images.includes(resolved)) images.push(resolved);
      }

      // Extract markdown links (not images)
      const linkRegex = /(?<!!)\[([^\]]+)\]\(([^)]*)\)/g;
      let linkMatch: RegExpExecArray | null;
      while ((linkMatch = linkRegex.exec(line)) !== null) {
        const label = stripLeadingDecorators(linkMatch[1]);
        const target = linkMatch[2].trim();
        if (target) {
          referencedFiles.add(target);
          rawArtifactTarget = target;
          artifactUrl = resolveRepoLink(target);
          artifactLabel = label || 'View Project Artifact';
        }
      }

      // Clean line of markdown image/link syntax to keep prose
      const proseLine = stripLeadingDecorators(
        line
          .replace(/!\[[^\]]*\]\([^)]*\)/g, '')
          .replace(/\[[^\]]*\]\([^)]*\)/g, '')
          .replace(/\[[^\]]*\]/g, '')
      );

      if (!proseLine) continue;

      if (line.startsWith('-')) {
        highlights.push(proseLine.replace(/^-+\s*/, ''));
      } else {
        narrativeSentences.push(proseLine);
      }
    }

    const combinedBody = narrativeSentences.join(' ');
    const summary =
      narrativeSentences[0] ||
      highlights[0] ||
      'Analytics and engineering solution built in Joshua Thomas’s portfolio repository.';

    const allHighlights =
      highlights.length > 0 ? highlights : narrativeSentences.slice(1);

    const category = inferProjectCategory(title, combinedBody, tools);
    const slug = slugify(title);

    items.push({
      id: `proj-${idx}-${slug}`,
      slug,
      title,
      category,
      subtitle: tools.slice(0, 3).join(' · ') || category,
      summary,
      highlights: allHighlights,
      tools: tools.length > 0 ? tools : [category],
      images,
      rawImages,
      artifactUrl,
      rawArtifactTarget,
      artifactLabel,
      repoUrl: `https://github.com/${GITHUB_OWNER}/${GITHUB_REPO}`,
      featured: idx < 4,
      source: 'readme',
    });
  });

  return { items, referencedFiles };
}

function parseCertifications(
  certRaw: string
): { items: CertificationItem[]; referencedFiles: Set<string> } {
  const items: CertificationItem[] = [];
  const referencedFiles = new Set<string>();
  if (!certRaw) return { items, referencedFiles };

  for (const rawLine of certRaw.split(/\r?\n/)) {
    const match = rawLine.match(/\[([^\]]+)\]\(([^)]+)\)/);
    if (match) {
      const title = stripLeadingDecorators(match[1]);
      const target = match[2].trim();
      referencedFiles.add(target);
      items.push({
        id: `cert-${items.length}-${slugify(title)}`,
        title,
        issuer: inferCertIssuer(title, target),
        url: resolveRepoLink(target),
        rawTarget: target,
        source: 'readme',
      });
    }
  }

  return { items, referencedFiles };
}

function parseSkills(skillsRaw: string): string[] {
  const skills: string[] = [];
  const badgeRegex = /!\[([^\]]+)\]\(/g;
  let m: RegExpExecArray | null;
  while ((m = badgeRegex.exec(skillsRaw)) !== null) {
    const label = m[1].trim();
    if (label && !skills.includes(label)) skills.push(label);
  }
  return skills;
}

function parseInterests(interestsRaw: string): string[] {
  return interestsRaw
    .split(/\r?\n/)
    .map((l) => l.trim())
    .filter((l) => l.startsWith('-'))
    .map((l) => stripLeadingDecorators(l.replace(/^-+\s*/, '')))
    .filter(Boolean);
}

function parseContact(contactRaw: string): {
  email: string;
  phone: string;
  location: string;
  cvFile: string;
  linkedinUrl: string;
  referencedFiles: Set<string>;
} {
  const referencedFiles = new Set<string>();
  const emailMatch = contactRaw.match(/mailto:([^"'\s>]+)/i);
  const phoneMatch = contactRaw.match(/(\(\+\d+\)\s*[\d\s-]+)/);
  const linkedinMatch = contactRaw.match(/https:\/\/www\.linkedin\.com\/in\/[^"'\s<]+/i);
  const cvMatch = contactRaw.match(/href="([^"]*CV[^"]*\.pdf)"/i);

  let location = 'Kozhikode, Kerala';
  const locMatch = contactRaw.match(/📍<\/td>\s*<td>([^<]+)<\/td>/i);
  if (locMatch) {
    location = locMatch[1].trim();
  }

  const cvFile = cvMatch ? cvMatch[1].trim() : 'JOSHUA THOMAS_CV.pdf';
  referencedFiles.add(cvFile);

  return {
    email: emailMatch ? emailMatch[1].trim() : 'joshuathomas2722@gmail.com',
    phone: phoneMatch ? phoneMatch[1].trim() : '(+91) 9207235922',
    location,
    cvFile,
    linkedinUrl: sanitizeExternalUrl(
      linkedinMatch?.[0],
      'https://www.linkedin.com/in/joshuathom27/'
    ),
    referencedFiles,
  };
}

function buildSkillGroups(parsedSkills: string[]): SkillGroup[] {
  const merged = new Set([
    ...parsedSkills,
    'Microsoft Power BI',
    'Microsoft Excel',
    'SQL',
    'Tableau',
    'Python',
    'Power Automate',
    'Microsoft Copilot Studio',
    'Office Scripts',
    'GitHub Copilot',
  ]);

  return [
    {
      group: 'BI & Visualization',
      items: ['Power BI', 'DAX Modeling', 'Tableau', 'Excel Dashboards', 'Data Storytelling'].filter(
        (s) => merged.size > 0 && Boolean(s)
      ),
    },
    {
      group: 'AI Operations & Automation',
      items: [
        'Microsoft Power Automate',
        'Microsoft 365 Copilot',
        'Copilot Studio & AI Agents',
        'GitHub Copilot',
        'Office Scripts & SharePoint',
      ],
    },
    {
      group: 'Data Science & Programming',
      items: ['Python (Scikit-Learn, Pandas)', 'SQL Queries & Insights', 'Predictive Modeling', 'Risk & Fraud Analytics'],
    },
    {
      group: 'Reporting & Operations',
      items: ['MIS Reporting', 'CRM Pipeline Analytics', 'Stakeholder Enablement', 'Process Documentation'],
    },
  ];
}

function buildAutoSeededAdditions(
  contents: GitHubContentEntry[],
  referencedFiles: Set<string>,
  _externalRepos: GitHubRepoSummary[]
): {
  unlinkedRepoFiles: RepoFileItem[];
  extraProjects: ProjectItem[];
  extraCerts: CertificationItem[];
} {
  // Projects and certifications are strictly seeded from README.md entries.
  // Unlinked repository files (such as profile pictures or standalone assets)
  // are never promoted into projects automatically.
  const ignoredSystemFiles = new Set([
    'readme.md',
    '_config.yml',
    '.gitignore',
    'joshua_pic.png',
    'joshua1.jpg',
    'joshuapic.jpg.jpeg',
    'joshuapic1.jpg.jpeg',
  ]);

  const normalizedReferenced = new Set(
    Array.from(referencedFiles).map((f) => f.trim().toLowerCase())
  );

  const unlinkedRepoFiles: RepoFileItem[] = [];
  for (const entry of contents) {
    if (entry.type !== 'file') continue;
    const lower = entry.name.toLowerCase();
    if (normalizedReferenced.has(lower) || ignoredSystemFiles.has(lower)) continue;
    const kind = inferFileKind(entry.name);
    if (kind === 'image') continue;

    unlinkedRepoFiles.push({
      name: entry.name,
      size: entry.size,
      kind,
      htmlUrl: sanitizeExternalUrl(entry.html_url, buildGithubBlobUrl(entry.name)),
      assetUrl: buildGithubRawAssetUrl(entry.name),
      referencedInReadme: false,
    });
  }

  return {
    unlinkedRepoFiles,
    extraProjects: [],
    extraCerts: [],
  };
}

function getFallbackSnapshot(): PortfolioPayload {
  const readmeFallback = `# Hi, I'm Joshua Thomas
## About Me
I am a Data Analyst with hands-on experience in Python, SQL, Excel, Power BI, and Tableau, with a strong focus on turning complex data into actionable business insights. Through academic and real-world projects, I have developed predictive models for insurance premiums, analyzed marketing campaign performance, detected fraud patterns, and created SQL-driven business insights to support strategic decisions.

Alongside my analytics experience, I worked as a Counselling Coordinator at Fair Future Overseas Educational Consultancy Pvt Ltd, where I managed structured client data, improved record systems, and increased response efficiency by 20%. I also completed a traineeship at KPIT Technologies with the KPIT Academy and AI Academy teams, supporting enterprise learning initiatives, AI adoption programs, Microsoft Copilot enablement, and Power Automate process automation.

## Work Experience
### Trainee - ECoDe | AI Operations & Learning Enablement - KPIT Technologies (April 2026 - August 2026)
- Coordinate AI learning and adoption initiatives covering Microsoft 365 Copilot, GitHub Copilot, Power Automate, Copilot Studio, and AI Agents.
- Manage learner onboarding, nominations, attendance, enrollment and completion tracking, reminders, feedback collection, and status reporting for technical enablement programs.
- Design and document a Microsoft Power Automate workflow for post-session attendance and learning-hours analysis, replacing a manual formula-driven process with a repeatable, standardized output.
- Develop implementation guidance for an attendance-analysis solution using Power Automate, Office Scripts, Excel Online, OneDrive, and SharePoint logging.
- Support intelligent reporting and knowledge-retrieval concepts using Microsoft Copilot Studio and AI agents.
[Certification](Traineeship_Certificate_Letter_222480.pdf)

### Counselling Coordinator - Fair Future Overseas Educational Consultancy Pvt Ltd (April 2024 - September 2025)
- Managed customer and CRM data in Excel and CRM systems, maintaining accurate records of leads, inquiries, follow-ups, and customer interactions.
- Analyzed sales-pipeline metrics, customer interactions, conversion rates, and engagement data to support business decisions and performance evaluation.
- Generated periodic MIS-style reports covering client acquisition, conversion performance, and engagement metrics for senior management.
- Collaborated with cross-functional teams to improve data-tracking processes, contributing to a 20% improvement in client response efficiency.
[Certification](Joshua Thomas_FF_ExpCertificate.pdf)

## Education
- **Post Graduate Program in Data Science and Business Analytics**
  *University Of Texas (2023-2024) - Great Learning*
- **BSc Botany**
  *Guruvayurappan College, Calicut (2019-2022)*

## Projects
### Automated Session Attendance & Learning Hours Analysis - KPIT Academy
- Designed requirement and build documentation for a governed Power Automate workflow that prepares standardized post-session attendance and learning-hours analysis. Solution design covers data acquisition, transformation, enrichment, output generation, error handling, testing, and governance.
- Tools: Power Automate, Office Scripts, Excel Online, OneDrive, SharePoint

### Email Marketing Campaign – [Power BI]
Built an interactive dashboard to evaluate customer engagement, campaign effectiveness, and conversion outcomes. Created calculated columns and measures using DAX to derive meaningful marketing metrics and empowered management with data-driven growth strategies.
[View Dashboard](Email_marketing.png)
![image](em1.png)
![image](em2.png)
![image](em3.png)

### Health Care Project - Insurance Premium Prediction – [Python and Excel]
Built a Gradient Boosting predictive model using demographic and health indicators to determine optimal individual insurance costs, supporting personalized pricing and risk management.
[View project](python_code-JoshuaThomas Capstone.pdf)

### Car Insurance Claim Analysis - Fraud Detection – [Tableau and Excel]
Built an interactive Tableau dashboard to identify claim rates, claim probability, high-risk vehicle categories, customer demographics, and driving patterns for targeted risk profiling.
[View Dashboard](joshua thomas DVT story.pdf)

### Company Bankruptcy Analysis – [Python and Excel]
Developed a Tuned Random Forest bankruptcy prediction tool for US publicly traded corporations, achieving balanced precision and recall (38.46% recall, 65.32% accuracy) to identify early financial distress.
[View project](Python_Code - JoshuaThomas_FRA.pdf)

### Excel Data Analysis & Dashboard Project
- Employee data analysis, workforce reporting, PivotTables, INDEX-MATCH, IFERROR, SUMIF/COUNTIF, conditional formatting, and data validation dashboards across salary, sales, advertising, and invoice datasets.
- Tools: Microsoft Excel, PivotTables, Excel Charts, INDEX-MATCH, Data Validation
[View project](Excel Analytics & Dashboard.xlsx)

## Certifications And Courses
- [Great Learning Certified: Post Graduate program in Data Science and Business Analytics](JOSHUA THOMAS - Data Science Certificate.pdf)
- [Great Learning: Generative AI](Joshua Thomas- GEN AI.pdf)
- [Rows & Columns: Data Analytics Course](RnC_Certificate.pdf)
- [Microsoft Certifications: GitHub Copilot](Achievements - joshuathomas-3939 _ Microsoft Learn.pdf)
- [Microsoft Certifications: Draft, analyze, and present with Microsoft 365 Copilot](Achievements - joshuathomas-3939 _ Microsoft Learn1.pdf)
- [Generative AI for Everyone – DeepLearning.AI (Coursera)](Coursera TMWHYCLMTOU1.pdf)
`;

  const sections = splitMarkdownSections(readmeFallback);
  const { items: projects } = parseProjects(findSection(sections, ['projects']));
  const { items: experience } = parseExperience(findSection(sections, ['work experience']));
  const education = parseEducation(findSection(sections, ['education']));
  const { items: certifications } = parseCertifications(findSection(sections, ['certifications']));

  return {
    profile: {
      name: 'Joshua Thomas',
      headline:
        'Freelancer · Open to Work | Data & AI Professional | Microsoft Copilot | Power Platform | Power BI · Python · SQL · Tableau',
      location: 'Kozhikode, Kerala',
      aboutParagraphs: [
        'I am a freelance Data & AI Professional open to full-time and contract opportunities, with hands-on experience in Python, SQL, Excel, Power BI, Tableau, and Microsoft Power Platform. Through real-world and academic projects, I have built predictive models for insurance pricing, fraud detection dashboards, and automated reporting systems.',
        'Previously, I completed an AI Operations & Learning Enablement traineeship at KPIT Technologies and worked as a Counselling Coordinator at Fair Future Overseas Educational Consultancy, where I improved client response efficiency by 20% through structured CRM analytics.',
      ],
      portraitFile: 'Joshua_Pic.png',
      avatarUrl: buildGithubRawAssetUrl('Joshua_Pic.png'),
    },
    projects,
    unlinkedRepoFiles: [
      {
        name: 'JoshuaThomas_Data_Analyst.pdf',
        size: 185000,
        kind: 'document',
        htmlUrl: buildGithubBlobUrl('JoshuaThomas_Data_Analyst.pdf'),
        assetUrl: buildGithubRawAssetUrl('JoshuaThomas_Data_Analyst.pdf'),
        referencedInReadme: false,
      },
    ],
    experience,
    education,
    certifications,
    skillGroups: buildSkillGroups(['Power BI', 'MS Excel', 'SQL', 'Tableau', 'Python']),
    skills: ['Power BI', 'Excel', 'SQL', 'Tableau', 'Python', 'Power Automate', 'Microsoft Copilot'],
    interests: ['Dashboard Design', 'Gaming', 'Movies & Music'],
    contact: {
      email: 'joshuathomas2722@gmail.com',
      phone: '(+91) 9207235922',
      location: 'Kozhikode, Kerala',
      cvUrl: buildGithubRawAssetUrl('JOSHUA THOMAS_CV.pdf'),
      cvViewerUrl: buildGithubBlobUrl('JOSHUA THOMAS_CV.pdf'),
      linkedinUrl: 'https://www.linkedin.com/in/joshuathom27/',
      githubUrl: `https://github.com/${GITHUB_OWNER}`,
      repoUrl: `https://github.com/${GITHUB_OWNER}/${GITHUB_REPO}`,
    },
    syncMeta: {
      repoFullName: `${GITHUB_OWNER}/${GITHUB_REPO}`,
      branch: GITHUB_BRANCH,
      lastSyncedAt: new Date().toISOString(),
      latestCommitSha: 'main',
      latestCommitDate: new Date().toISOString(),
      latestCommitMessage: 'Verified repository snapshot',
      mode: 'fallback-snapshot',
      totalRepoFiles: 21,
      autoSeededCount: 1,
    },
  };
}

function githubHeaders(): Record<string, string> {
  const headers: Record<string, string> = {
    Accept: 'application/vnd.github+json',
    'User-Agent': 'JoshuaThomas-Portfolio-Sync',
  };
  const token = process.env.GITHUB_TOKEN?.trim();
  if (token) {
    headers.Authorization = `Bearer ${token}`;
  }
  return headers;
}

export async function getPortfolioData(forceRefresh = false): Promise<PortfolioPayload> {
  const now = Date.now();
  if (!forceRefresh && cache.payload && now - cache.fetchedAt < CACHE_TTL_MS) {
    return {
      ...cache.payload,
      syncMeta: {
        ...cache.payload.syncMeta,
        mode: 'cached-github',
      },
    };
  }

  try {
    const headers = githubHeaders();
    const [readmeRes, contentsRes, userRes, commitsRes, reposRes] = await Promise.all([
      fetch(
        `https://raw.githubusercontent.com/${GITHUB_OWNER}/${GITHUB_REPO}/${GITHUB_BRANCH}/README.md`,
        { headers: { 'User-Agent': 'JoshuaThomas-Portfolio-Sync' } }
      ),
      fetch(
        `https://api.github.com/repos/${GITHUB_OWNER}/${GITHUB_REPO}/contents?ref=${GITHUB_BRANCH}`,
        { headers }
      ),
      fetch(`https://api.github.com/users/${GITHUB_OWNER}`, { headers }),
      fetch(
        `https://api.github.com/repos/${GITHUB_OWNER}/${GITHUB_REPO}/commits?per_page=1`,
        { headers }
      ),
      fetch(
        `https://api.github.com/users/${GITHUB_OWNER}/repos?sort=updated&per_page=20`,
        { headers }
      ),
    ]);

    if (!readmeRes.ok) {
      throw new Error(`README fetch returned ${readmeRes.status}`);
    }

    const readmeText = await readmeRes.text();
    cache.latestReadmeText = readmeText;
    const contentsJson: GitHubContentEntry[] = contentsRes.ok ? await contentsRes.json() : [];
    const userJson = userRes.ok ? await userRes.json() : null;
    const commitsJson = commitsRes.ok ? await commitsRes.json() : [];
    const reposJson: GitHubRepoSummary[] = reposRes.ok ? await reposRes.json() : [];

    // Update allowlist for /api/github-asset
    if (Array.isArray(contentsJson) && contentsJson.length > 0) {
      cache.allowedFiles = new Set(
        contentsJson.filter((c) => c.type === 'file').map((c) => c.name)
      );
    }

    const sections = splitMarkdownSections(readmeText);
    const introSection = sections.intro || '';
    const aboutSection = findSection(sections, ['about me']);
    const expSection = findSection(sections, ['work experience', 'experience']);
    const eduSection = findSection(sections, ['education']);
    const projSection = findSection(sections, ['projects']);
    const certSection = findSection(sections, ['certifications']);
    const skillsSection = findSection(sections, ['tools & skills', 'skills']);
    const interestsSection = findSection(sections, ['interests']);
    const contactSection = findSection(sections, ['contact']);

    const { items: parsedProjects, referencedFiles: projRefs } = parseProjects(projSection);
    const { items: parsedExp, referencedFiles: expRefs } = parseExperience(expSection);
    const parsedEdu = parseEducation(eduSection);
    const { items: parsedCerts, referencedFiles: certRefs } = parseCertifications(certSection);
    const parsedSkills = parseSkills(skillsSection);
    const parsedInterests = parseInterests(interestsSection);
    const contactParsed = parseContact(contactSection);

    const allReferenced = new Set<string>([
      ...projRefs,
      ...expRefs,
      ...certRefs,
      ...contactParsed.referencedFiles,
    ]);

    const { unlinkedRepoFiles, extraProjects, extraCerts } = buildAutoSeededAdditions(
      Array.isArray(contentsJson) ? contentsJson : [],
      allReferenced,
      Array.isArray(reposJson) ? reposJson : []
    );

    const headlineFromReadme = introSection
      .split(/\r?\n/)
      .map((l) => l.trim())
      .find((l) => l && !l.startsWith('#') && !l.startsWith('<!--'));

    const portraitCandidate =
      contentsJson.find((c) => c.name === 'Joshua_Pic.png')?.name ||
      contentsJson.find((c) => c.name === 'Joshua1.jpg')?.name ||
      contentsJson.find((c) => c.name.toLowerCase().startsWith('joshua') && /\.(jpg|jpeg|png)$/i.test(c.name))?.name ||
      'Joshua_Pic.png';

    const latestCommit = Array.isArray(commitsJson) && commitsJson[0] ? commitsJson[0] : null;

    const payload: PortfolioPayload = {
      profile: {
        name: (userJson && userJson.name) || 'Joshua Thomas',
        headline:
          (userJson && userJson.bio) ||
          headlineFromReadme ||
          'Data & AI Professional | Microsoft Copilot | Power Platform | Process Automation | Data Analytics',
        location: contactParsed.location || (userJson && userJson.location) || 'Kozhikode, Kerala',
        aboutParagraphs: parseAboutParagraphs(aboutSection),
        portraitFile: portraitCandidate,
        avatarUrl: buildGithubRawAssetUrl(portraitCandidate),
      },
      projects: parsedProjects,
      unlinkedRepoFiles,
      experience: parsedExp,
      education: parsedEdu,
      certifications: parsedCerts,
      skillGroups: buildSkillGroups(parsedSkills),
      skills: parsedSkills,
      interests: parsedInterests,
      contact: {
        email: contactParsed.email,
        phone: contactParsed.phone,
        location: contactParsed.location,
        cvFile: contactParsed.cvFile,
        cvUrl: buildGithubRawAssetUrl(contactParsed.cvFile),
        cvViewerUrl: buildGithubBlobUrl(contactParsed.cvFile),
        linkedinUrl: contactParsed.linkedinUrl,
        githubUrl: `https://github.com/${GITHUB_OWNER}`,
        repoUrl: `https://github.com/${GITHUB_OWNER}/${GITHUB_REPO}`,
      },
      syncMeta: {
        repoFullName: `${GITHUB_OWNER}/${GITHUB_REPO}`,
        branch: GITHUB_BRANCH,
        lastSyncedAt: new Date().toISOString(),
        latestCommitSha: latestCommit?.sha ? String(latestCommit.sha).slice(0, 7) : 'main',
        latestCommitDate: latestCommit?.commit?.author?.date || new Date().toISOString(),
        latestCommitMessage: latestCommit?.commit?.message?.split('\n')[0] || 'Synced with main',
        mode: 'live-github',
        totalRepoFiles: Array.isArray(contentsJson) ? contentsJson.length : 0,
        autoSeededCount: parsedProjects.length,
      },
    };

    cache.payload = payload;
    cache.fetchedAt = now;
    return payload;
  } catch (err) {
    console.warn('GitHub sync fallback triggered:', err instanceof Error ? err.message : err);
    if (cache.payload) {
      return {
        ...cache.payload,
        syncMeta: {
          ...cache.payload.syncMeta,
          mode: 'cached-github',
        },
      };
    }
    const fallback = getFallbackSnapshot();
    cache.payload = fallback;
    cache.fetchedAt = now;
    return fallback;
  }
}

const ALLOWED_UPLOAD_EXTENSIONS = new Set([
  '.png',
  '.jpg',
  '.jpeg',
  '.webp',
  '.pdf',
  '.xlsx',
  '.xls',
  '.csv',
  '.py',
  '.ipynb',
  '.sql',
]);

function validateSafeRepoFileName(fileName: string): string | null {
  const clean = fileName.trim();
  if (!clean || clean.length > 140) return null;
  if (clean.includes('..') || clean.includes('/') || clean.includes('\\')) return null;
  if (!/^[a-zA-Z0-9._ ()-]+$/.test(clean)) return null;
  const dotIdx = clean.lastIndexOf('.');
  if (dotIdx <= 0) return null;
  const ext = clean.slice(dotIdx).toLowerCase();
  if (!ALLOWED_UPLOAD_EXTENSIONS.has(ext)) return null;
  return clean;
}

export async function uploadFileToGitHub(params: {
  fileName: string;
  base64Content: string;
  commitMessage?: string;
}): Promise<{
  ok: true;
  fileName: string;
  committedToGitHub: boolean;
  commitSha?: string;
  assetUrl: string;
  htmlUrl: string;
  note: string;
}> {
  const safeName = validateSafeRepoFileName(params.fileName);
  if (!safeName) {
    throw new Error(
      'Invalid file name or unsupported file type. Allowed: png, jpg, webp, pdf, xlsx, csv, py, ipynb, sql.'
    );
  }

  const rawBase64 = params.base64Content.replace(/^data:[^;]+;base64,/, '').trim();
  const buffer = Buffer.from(rawBase64, 'base64');
  if (buffer.length === 0 || buffer.length > 8 * 1024 * 1024) {
    throw new Error('File must be non-empty and under 8 MB.');
  }

  // Register immediately in allowlist & preview asset cache
  cache.allowedFiles.add(safeName);
  cache.previewAssets.set(safeName, buffer);

  const assetUrl = buildGithubRawAssetUrl(safeName);
  const htmlUrl = buildGithubBlobUrl(safeName);
  const token = process.env.GITHUB_TOKEN?.trim();

  if (!token) {
    return {
      ok: true,
      fileName: safeName,
      committedToGitHub: false,
      assetUrl,
      htmlUrl,
      note: 'Staged for live preview. Add GITHUB_TOKEN (repo scope) in Settings -> Secrets to commit files directly to GitHub.',
    };
  }

  const encodedPath = encodeURIComponent(safeName);
  const apiUrl = `https://api.github.com/repos/${GITHUB_OWNER}/${GITHUB_REPO}/contents/${encodedPath}`;
  const headers = githubHeaders();

  let existingSha: string | undefined;
  const checkRes = await fetch(`${apiUrl}?ref=${GITHUB_BRANCH}`, { headers });
  if (checkRes.ok) {
    const existingJson = (await checkRes.json()) as { sha?: string };
    existingSha = existingJson.sha;
  }

  const putRes = await fetch(apiUrl, {
    method: 'PUT',
    headers: {
      ...headers,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({
      message: params.commitMessage?.trim() || `Upload ${safeName} via portfolio Quick Edit`,
      content: buffer.toString('base64'),
      branch: GITHUB_BRANCH,
      ...(existingSha ? { sha: existingSha } : {}),
    }),
  });

  if (!putRes.ok) {
    const errText = await putRes.text();
    if (putRes.status === 403 && errText.includes('Resource not accessible by personal access token')) {
      throw new Error(
        `GitHub rejected the upload (403): Your GITHUB_TOKEN does not have Contents: Read and write permission for ${GITHUB_OWNER}/${GITHUB_REPO}. Update the token permissions in GitHub and replace GITHUB_TOKEN in Secrets.`
      );
    }
    throw new Error(`GitHub upload failed (${putRes.status}): ${errText.slice(0, 180)}`);
  }

  const putJson = (await putRes.json()) as { commit?: { sha?: string } };
  return {
    ok: true,
    fileName: safeName,
    committedToGitHub: true,
    commitSha: putJson.commit?.sha?.slice(0, 7),
    assetUrl,
    htmlUrl,
    note: `Uploaded ${safeName} directly to ${GITHUB_OWNER}/${GITHUB_REPO}.`,
  };
}

function escapeHtml(text: string): string {
  return text
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function serializeMarkdownSections(input: {
  profileHeadline?: string;
  aboutParagraphs: string[];
  experience: ExperienceItem[];
  education: EducationItem[];
  projects: ProjectItem[];
  certifications: CertificationItem[];
  contact: { email: string; phone: string; location: string; cvFile: string; linkedinUrl: string };
  skills: string[];
  interests: string[];
}): string {
  const parts: string[] = [];
  parts.push('# 👋 Hi, I\'m Joshua Thomas');
  parts.push('');
  parts.push(
    input.profileHeadline?.trim() ||
      'Freelancer · Open to Work | Data & AI Professional | Microsoft Copilot | Power Platform | Power BI · Excel · SQL · Tableau'
  );
  parts.push('');

  // About Me
  parts.push('## 🌟 About Me');
  parts.push('');
  input.aboutParagraphs
    .map((p) => p.trim())
    .filter(Boolean)
    .forEach((p) => {
      parts.push(p);
      parts.push('');
    });
  parts.push('---');
  parts.push('');

  // Work Experience
  parts.push('## 💼 Work Experience');
  parts.push('');
  input.experience.forEach((exp) => {
    const companyPart = exp.company ? ` - ${exp.company}` : '';
    const periodPart = exp.period ? ` (${exp.period})` : '';
    parts.push(`### 🔹${exp.role}${companyPart}${periodPart}`);
    exp.highlights
      .map((h) => h.trim())
      .filter(Boolean)
      .forEach((h) => parts.push(`- ${h}`));
    const certTarget = exp.rawCertificateTarget || exp.certificateUrl;
    if (certTarget) {
      parts.push(`[${exp.certificateLabel || 'Certification'}](${certTarget})`);
    }
    parts.push('');
  });
  parts.push('---');
  parts.push('');

  // Education
  parts.push('## 🎓 Education');
  parts.push('');
  input.education.forEach((edu) => {
    parts.push(`- **${edu.degree}**`);
    const periodSuffix = edu.period ? ` (${edu.period})` : '';
    parts.push(`  *${edu.institution}${periodSuffix}*`);
  });
  parts.push('');
  parts.push('---');
  parts.push('');

  // Projects
  parts.push('## 📊 Projects');
  parts.push('');
  input.projects.forEach((proj) => {
    const toolsList = proj.tools.filter(Boolean);
    const bracketTools = toolsList.slice(0, 2).join(' and ');
    const heading = bracketTools ? `${proj.title} – [${bracketTools}]` : proj.title;
    parts.push(`### ${heading}`);
    if (proj.summary.trim()) {
      parts.push(proj.summary.trim());
    }
    proj.highlights
      .map((h) => h.trim())
      .filter(Boolean)
      .forEach((h) => parts.push(`- ${h}`));
    if (toolsList.length > 0) {
      parts.push(`Tools: ${toolsList.join(', ')}`);
    }
    const artifactTarget = proj.rawArtifactTarget || proj.artifactUrl;
    if (artifactTarget) {
      parts.push(`[🔗 ${proj.artifactLabel || 'View project'}](${artifactTarget})`);
    }
    const imgs = proj.rawImages && proj.rawImages.length > 0 ? proj.rawImages : [];
    imgs.forEach((img) => {
      parts.push(`![image](${img})`);
    });
    parts.push('');
    parts.push('---');
    parts.push('');
  });

  // Certifications
  parts.push('## 📜 Certifications And Courses');
  parts.push('');
  input.certifications.forEach((cert) => {
    const target = cert.rawTarget || cert.url;
    parts.push(`- ✅ [${cert.title}](${target})`);
  });
  parts.push('');
  parts.push('---');
  parts.push('');

  // Tools & Skills
  parts.push('## 🧠 Tools & Skills');
  parts.push('');
  const skillNames = input.skills.length > 0 ? input.skills : ['Power BI', 'MS Excel', 'SQL', 'Tableau', 'Python'];
  parts.push(
    skillNames
      .map((s) => `![${s}](https://img.shields.io/badge/-${encodeURIComponent(s)}-239120)`)
      .join(' ')
  );
  parts.push('');
  parts.push('---');
  parts.push('');

  // Interests
  if (input.interests.length > 0) {
    parts.push('## 🎯 Interests');
    parts.push('');
    input.interests.forEach((item) => parts.push(`- ${item}`));
    parts.push('');
    parts.push('---');
    parts.push('');
  }

  // Contact Details
  parts.push('## 📫 Contact Details');
  parts.push('');
  parts.push('<table><tbody>');
  const safeEmail = escapeHtml(input.contact.email);
  const safePhone = escapeHtml(input.contact.phone);
  const safeLocation = escapeHtml(input.contact.location);
  const safeCvFile = escapeHtml(input.contact.cvFile);
  const safeLinkedin = escapeHtml(input.contact.linkedinUrl);
  parts.push(`<tr><td>📧</td><td><a href="mailto:${safeEmail}">${safeEmail}</a></td></tr>`);
  parts.push(`<tr><td>📞</td><td>${safePhone}</td></tr>`);
  parts.push(`<tr><td>📍</td><td>${safeLocation}</td></tr>`);
  parts.push(`<tr><td>⬇️</td><td><a href="${safeCvFile}">Download my CV</a></td></tr>`);
  parts.push(`<tr><td>🌐</td><td><a href="${safeLinkedin}">Let’s connect on LinkedIn</a></td></tr>`);
  parts.push('</tbody></table>');

  return parts.join('\n');
}

export interface PortfolioEditsInput {
  profileHeadline?: string;
  aboutParagraphs: string[];
  projects: ProjectItem[];
  experience: ExperienceItem[];
  education: EducationItem[];
  certifications: CertificationItem[];
  contact: {
    email: string;
    phone: string;
    location: string;
    cvFile?: string;
    linkedinUrl: string;
  };
  commitMessage?: string;
}

export async function publishPortfolioEditsToGitHub(edits: PortfolioEditsInput): Promise<{
  ok: true;
  committedToGitHub: boolean;
  commitSha?: string;
  readmeMarkdown: string;
  portfolio: PortfolioPayload;
  note: string;
}> {
  const current = await getPortfolioData(false);
  const cvFile = edits.contact.cvFile?.trim() || current.contact.cvFile || 'JOSHUA THOMAS_CV.pdf';

  const normalizedProjects: ProjectItem[] = edits.projects.map((p, idx) => {
    const rawImages = (p.rawImages && p.rawImages.length > 0
      ? p.rawImages
      : (p.images || []).map((img) => {
          const m = img.match(/[?&]file=([^&]+)/);
          return m ? decodeURIComponent(m[1]) : img;
        })
    ).filter(Boolean);

    const rawArtifact = p.rawArtifactTarget?.trim() || '';
    const resolvedArtifactUrl = rawArtifact
      ? resolveRepoLink(rawArtifact)
      : p.artifactUrl
        ? sanitizeExternalUrl(p.artifactUrl)
        : undefined;

    return {
      ...p,
      id: p.id || `proj-${idx}-${slugify(p.title)}`,
      slug: slugify(p.title) || `project-${idx}`,
      rawImages,
      images: rawImages.map((f) => resolveRepoImage(f)).filter(Boolean),
      rawArtifactTarget: rawArtifact || undefined,
      artifactUrl: resolvedArtifactUrl,
      repoUrl: `https://github.com/${GITHUB_OWNER}/${GITHUB_REPO}`,
      source: 'readme',
    };
  });

  const normalizedExperience: ExperienceItem[] = edits.experience.map((e, idx) => {
    const rawCert = e.rawCertificateTarget?.trim() || '';
    return {
      ...e,
      id: e.id || `exp-${idx}-${slugify(e.role)}`,
      rawCertificateTarget: rawCert || undefined,
      certificateUrl: rawCert
        ? resolveRepoLink(rawCert)
        : e.certificateUrl
          ? sanitizeExternalUrl(e.certificateUrl)
          : undefined,
    };
  });

  const normalizedCerts: CertificationItem[] = edits.certifications.map((c, idx) => {
    const rawTarget = c.rawTarget?.trim() || c.url;
    return {
      ...c,
      id: c.id || `cert-${idx}-${slugify(c.title)}`,
      rawTarget,
      url: resolveRepoLink(rawTarget),
      issuer: c.issuer || inferCertIssuer(c.title, rawTarget),
      source: 'readme',
    };
  });

  const readmeMarkdown = serializeMarkdownSections({
    profileHeadline: edits.profileHeadline?.trim() || current.profile.headline,
    aboutParagraphs: edits.aboutParagraphs,
    experience: normalizedExperience,
    education: edits.education,
    projects: normalizedProjects,
    certifications: normalizedCerts,
    contact: {
      email: edits.contact.email.trim(),
      phone: edits.contact.phone.trim(),
      location: edits.contact.location.trim(),
      cvFile,
      linkedinUrl: sanitizeExternalUrl(
        edits.contact.linkedinUrl,
        'https://www.linkedin.com/in/joshuathom27/'
      ),
    },
    skills: current.skills,
    interests: current.interests,
  });

  const updatedPortfolio: PortfolioPayload = {
    ...current,
    profile: {
      ...current.profile,
      headline: edits.profileHeadline?.trim() || current.profile.headline,
      location: edits.contact.location.trim() || current.profile.location,
      aboutParagraphs: edits.aboutParagraphs,
    },
    projects: normalizedProjects,
    experience: normalizedExperience,
    education: edits.education,
    certifications: normalizedCerts,
    contact: {
      ...current.contact,
      email: edits.contact.email.trim(),
      phone: edits.contact.phone.trim(),
      location: edits.contact.location.trim(),
      cvFile,
      cvUrl: buildGithubRawAssetUrl(cvFile),
      cvViewerUrl: buildGithubBlobUrl(cvFile),
      linkedinUrl: sanitizeExternalUrl(
        edits.contact.linkedinUrl,
        'https://www.linkedin.com/in/joshuathom27/'
      ),
    },
  };

  cache.latestReadmeText = readmeMarkdown;

  const token = process.env.GITHUB_TOKEN?.trim();
  if (!token) {
    updatedPortfolio.syncMeta = {
      ...current.syncMeta,
      lastSyncedAt: new Date().toISOString(),
      mode: 'preview-edited',
      latestCommitMessage: 'Updated in preview session',
      autoSeededCount: normalizedProjects.length,
    };
    cache.payload = updatedPortfolio;
    cache.fetchedAt = Date.now();

    return {
      ok: true,
      committedToGitHub: false,
      readmeMarkdown,
      portfolio: updatedPortfolio,
      note: 'Updated live in preview. Add GITHUB_TOKEN (repo scope) in Settings -> Secrets to push commits directly to GitHub.',
    };
  }

  const readmeApiUrl = `https://api.github.com/repos/${GITHUB_OWNER}/${GITHUB_REPO}/contents/README.md`;
  const headers = githubHeaders();
  let readmeSha: string | undefined;
  const checkRes = await fetch(`${readmeApiUrl}?ref=${GITHUB_BRANCH}`, { headers });
  if (checkRes.ok) {
    const existing = (await checkRes.json()) as { sha?: string };
    readmeSha = existing.sha;
  }

  const putRes = await fetch(readmeApiUrl, {
    method: 'PUT',
    headers: {
      ...headers,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({
      message: edits.commitMessage?.trim() || 'Update portfolio via Quick Edit Studio',
      content: Buffer.from(readmeMarkdown, 'utf8').toString('base64'),
      branch: GITHUB_BRANCH,
      ...(readmeSha ? { sha: readmeSha } : {}),
    }),
  });

  if (!putRes.ok) {
    const errText = await putRes.text();
    if (putRes.status === 403 && errText.includes('Resource not accessible by personal access token')) {
      throw new Error(
        `GitHub rejected the update (403): Your GITHUB_TOKEN does not have Contents: Read and write permission for ${GITHUB_OWNER}/${GITHUB_REPO}. Update the token permissions in GitHub and replace GITHUB_TOKEN in Secrets.`
      );
    }
    throw new Error(`GitHub README update failed (${putRes.status}): ${errText.slice(0, 180)}`);
  }

  const putJson = (await putRes.json()) as { commit?: { sha?: string } };
  const commitSha = putJson.commit?.sha?.slice(0, 7) || 'main';
  updatedPortfolio.syncMeta = {
    ...current.syncMeta,
    lastSyncedAt: new Date().toISOString(),
    latestCommitSha: commitSha,
    latestCommitDate: new Date().toISOString(),
    latestCommitMessage: edits.commitMessage?.trim() || 'Update portfolio via Quick Edit Studio',
    mode: 'live-github',
    autoSeededCount: normalizedProjects.length,
  };
  cache.payload = updatedPortfolio;
  cache.fetchedAt = Date.now();

  return {
    ok: true,
    committedToGitHub: true,
    commitSha,
    readmeMarkdown,
    portfolio: updatedPortfolio,
    note: `Committed updated README.md directly to ${GITHUB_OWNER}/${GITHUB_REPO} (${commitSha}).`,
  };
}
