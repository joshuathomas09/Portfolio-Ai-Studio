import type { ProjectItem } from '../types/portfolio.ts';

const GENERATED_COVERS: Record<string, string> = {
  powerAutomate: '/src/assets/images/project_power_automate_1795954826437.jpg',
  healthcareMl: '/src/assets/images/project_healthcare_ml_1795954826130.jpg',
  fraudDetection: '/src/assets/images/project_fraud_detection_1795954826623.jpg',
  bankruptcyRisk: '/src/assets/images/project_bankruptcy_risk_1795954827444.jpg',
  excelAnalytics: '/src/assets/images/project_excel_analytics_1795954828015.jpg',
};

export function getProjectGalleryImages(project: ProjectItem): string[] {
  const titleLower = project.title.toLowerCase();
  const repoImages = project.images.filter(Boolean);

  if (repoImages.length > 0) {
    return repoImages;
  }

  if (titleLower.includes('attendance') || titleLower.includes('power automate') || project.category === 'AI & Automation') {
    return [GENERATED_COVERS.powerAutomate];
  }
  if (titleLower.includes('insurance premium') || titleLower.includes('health')) {
    return [GENERATED_COVERS.healthcareMl];
  }
  if (titleLower.includes('fraud') || titleLower.includes('car insurance')) {
    return [GENERATED_COVERS.fraudDetection];
  }
  if (titleLower.includes('bankruptcy')) {
    return [GENERATED_COVERS.bankruptcyRisk];
  }
  if (project.category === 'Python & ML') {
    return [GENERATED_COVERS.healthcareMl];
  }
  if (project.category === 'BI & Dashboards') {
    return [GENERATED_COVERS.fraudDetection];
  }
  return [GENERATED_COVERS.excelAnalytics];
}

export function getProjectCoverImage(project: ProjectItem): string {
  return getProjectGalleryImages(project)[0] || GENERATED_COVERS.excelAnalytics;
}
