
import { ResumeData, SocialPlatform } from './types';

export const INITIAL_RESUME_DATA: ResumeData = {
  personalInfo: {
    fullName: 'John Doe',
    jobTitle: 'Senior Software Engineer',
    email: 'john.doe@example.com',
    phone: '+1 (555) 000-0000',
    location: 'San Francisco, CA',
    summaryHeadline: 'Full-stack Developer with 8+ years of experience in cloud architecture.',
  },
  socialLinks: [
    { id: '1', platform: SocialPlatform.LINKEDIN, label: 'LinkedIn', url: 'https://linkedin.com/in/johndoe' },
    { id: '2', platform: SocialPlatform.GITHUB, label: 'GitHub', url: 'https://github.com/johndoe' }
  ],
  professionalSummary: 'Accomplished Senior Software Engineer with expertise in building scalable microservices and high-performance frontend applications. Proven track record of reducing operational costs by 30% through automation. Expert in React, Node.js, and AWS.',
  experience: [
    {
      id: 'e1',
      jobTitle: 'Lead Software Engineer',
      companyName: 'TechCorp Solutions',
      location: 'San Francisco, CA',
      startDate: '2020-01',
      endDate: 'Present',
      isCurrent: true,
      descriptionHtml: '<ul><li>Spearheaded the migration of monolithic architecture to AWS microservices, improving deployment frequency by 400%.</li><li>Led a team of 12 engineers in developing a real-time analytics dashboard used by 50,000+ daily active users.</li><li>Implemented rigorous CI/CD pipelines using GitHub Actions, reducing bug reports in production by 25%.</li></ul>'
    },
    {
      id: 'e2',
      jobTitle: 'Full Stack Developer',
      companyName: 'Startup Hub',
      location: 'Austin, TX',
      startDate: '2016-06',
      endDate: '2019-12',
      isCurrent: false,
      descriptionHtml: '<ul><li>Developed cross-platform mobile applications using React Native, achieving 4.8+ stars on App Store.</li><li>Optimized database queries in PostgreSQL, resulting in a 50% reduction in API response latency.</li><li>Collaborated with product designers to implement a design system that increased UI development velocity.</li></ul>'
    }
  ],
  education: [
    {
      id: 'edu1',
      degree: 'B.S. in Computer Science',
      institution: 'University of California, Berkeley',
      location: 'Berkeley, CA',
      startDate: '2012-09',
      endDate: '2016-05',
      gpa: '3.8'
    }
  ],
  skills: [
    'JavaScript', 'TypeScript', 'React', 'Node.js', 'PostgreSQL', 'AWS', 'Docker', 'Kubernetes', 'Python', 'Go', 'Redis', 'Unit Testing'
  ]
};

export const PLATFORM_OPTIONS = Object.values(SocialPlatform);
