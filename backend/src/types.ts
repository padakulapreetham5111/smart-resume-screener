export interface Candidate {
  id: string;
  fileName: string;
  fileType: 'pdf' | 'txt';
  fileSize: number;
  rawText: string;
  candidateName: string;
  email: string;
  phone: string;
  skills: string[];
  experienceYears: number;
  education: Array<{
    degree: string;
    institution: string;
    year?: string;
  }>;
  experience: Array<{
    title: string;
    company: string;
    duration?: string;
    description?: string;
  }>;
  summary: string;
  createdAt: string;
}

export interface JobDescription {
  id: string;
  title: string;
  department: string;
  requiredSkills: string[];
  minExperienceYears: number;
  text: string;
  createdAt: string;
}

export interface ScreeningReport {
  id: string;
  resumeId: string;
  jobDescriptionId: string;
  candidateName: string;
  jobTitle: string;
  matchScore: number; // 1-10 score
  matchPercentage: number; // 0-100%
  recommendation: 'Strong Hire' | 'Interview' | 'Reconsider' | 'Reject';
  skillAnalysis: {
    matched: string[];
    missing: string[];
    bonus: string[];
  };
  experienceFit: string;
  educationFit: string;
  justification: string;
  keyStrengths: string[];
  keyConcerns: string[];
  shortlisted: boolean;
  screenedAt: string;
}

export interface AnalyticsSummary {
  totalCandidates: number;
  totalScreened: number;
  shortlistedCount: number;
  averageScore: number;
  topSkillsFound: Array<{ skill: string; count: number }>;
}
