
export enum SocialPlatform {
  LINKEDIN = 'LinkedIn',
  GITHUB = 'GitHub',
  PORTFOLIO = 'Portfolio',
  WEBSITE = 'Website',
  TWITTER = 'Twitter',
  OTHER = 'Other'
}

export interface SocialLink {
  id: string;
  platform: SocialPlatform;
  label: string;
  url: string;
}

export interface Experience {
  id: string;
  jobTitle: string;
  companyName: string;
  location: string;
  startDate: string;
  endDate: string;
  isCurrent: boolean;
  descriptionHtml: string;
}

export interface Education {
  id: string;
  degree: string;
  institution: string;
  location: string;
  startDate: string;
  endDate: string;
  gpa?: string;
}

export interface ResumeData {
  id: string;
  name: string;
  isBase: boolean;
  parentId?: string; // For tailored resumes
  targetCompany?: string;
  targetRole?: string;
  personalInfo: {
    fullName: string;
    jobTitle: string;
    email: string;
    phone: string;
    location: string;
    summaryHeadline: string;
  };
  socialLinks: SocialLink[];
  professionalSummary: string;
  experience: Experience[];
  education: Education[];
  skills: string[];
  updatedAt: string;
}

export interface ATSAnalysis {
  score: number;
  feedback: {
    category: string;
    message: string;
    impact: 'positive' | 'neutral' | 'negative';
  }[];
  suggestedKeywords: string[];
}
