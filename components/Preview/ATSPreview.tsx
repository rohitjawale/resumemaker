
import React from 'react';
import { ResumeData } from '../../types';

interface ATSPreviewProps {
  data: ResumeData;
}

const ATSPreview: React.FC<ATSPreviewProps> = ({ data }) => {
  const { personalInfo, socialLinks, professionalSummary, experience, education, skills } = data;

  return (
    <div className="bg-white min-h-[1056px] w-full max-w-[816px] mx-auto p-[0.75in] shadow-[0_0_50px_rgba(0,0,0,0.1)] print:shadow-none print:p-0 font-serif-ats text-[10.5pt] leading-tight text-black selection:bg-indigo-100">
      {/* Header */}
      <header className="text-center mb-4">
        <h1 className="text-2xl font-bold uppercase tracking-tight mb-1">{personalInfo.fullName || 'YOUR NAME'}</h1>
        <div className="text-[10pt] flex flex-wrap justify-center gap-x-2 text-gray-900">
          {personalInfo.email && <span>{personalInfo.email}</span>}
          {personalInfo.phone && <span>| {personalInfo.phone}</span>}
          {personalInfo.location && <span>| {personalInfo.location}</span>}
        </div>
        <div className="text-[9pt] flex flex-wrap justify-center gap-x-3 mt-0.5 text-gray-800">
          {socialLinks.map((link, idx) => (
            <span key={link.id}>{link.label}: {link.url}</span>
          ))}
        </div>
      </header>

      {/* Professional Summary */}
      {professionalSummary && (
        <section className="mb-4">
          <h2 className="text-[11pt] font-bold uppercase border-b-[0.5pt] border-black mb-1.5 tracking-wider">Summary</h2>
          <div 
            className="text-justify wysiwyg-content" 
            dangerouslySetInnerHTML={{ __html: professionalSummary }} 
          />
        </section>
      )}

      {/* Experience */}
      <section className="mb-4">
        <h2 className="text-[11pt] font-bold uppercase border-b-[0.5pt] border-black mb-1.5 tracking-wider">Experience</h2>
        {experience.map((exp) => (
          <div key={exp.id} className="mb-3 last:mb-0">
            <div className="flex justify-between items-baseline font-bold">
              <span className="text-[11pt]">{exp.jobTitle}</span>
              <span className="text-[10pt] font-normal italic">{exp.startDate} – {exp.isCurrent ? 'Present' : exp.endDate}</span>
            </div>
            <div className="flex justify-between items-baseline mb-0.5">
              <span className="text-[10pt] italic">{exp.companyName}</span>
              <span className="text-[9pt] italic">{exp.location}</span>
            </div>
            <div 
                className="text-sm wysiwyg-content" 
                dangerouslySetInnerHTML={{ __html: exp.descriptionHtml }} 
            />
          </div>
        ))}
      </section>

      {/* Education */}
      <section className="mb-4">
        <h2 className="text-[11pt] font-bold uppercase border-b-[0.5pt] border-black mb-1.5 tracking-wider">Education</h2>
        {education.map((edu) => (
          <div key={edu.id} className="mb-1.5">
            <div className="flex justify-between items-baseline font-bold">
              <span className="text-[11pt]">{edu.institution}</span>
              <span className="text-[10pt] font-normal italic">{edu.startDate} – {edu.endDate}</span>
            </div>
            <div className="flex justify-between items-baseline">
              <span className="text-[10pt] italic">{edu.degree}</span>
              {edu.gpa && <span className="text-[10pt]">GPA: {edu.gpa}</span>}
            </div>
          </div>
        ))}
      </section>

      {/* Skills */}
      <section>
        <h2 className="text-[11pt] font-bold uppercase border-b-[0.5pt] border-black mb-1.5 tracking-wider">Skills</h2>
        <div className="leading-normal">
          <span className="font-bold">Technical Skills: </span>
          {skills.join(', ')}
        </div>
      </section>

      <style>{`
        .wysiwyg-content ul {
            list-style-type: disc;
            margin-left: 1.25rem;
        }
        .wysiwyg-content ol {
            list-style-type: decimal;
            margin-left: 1.25rem;
        }
        .wysiwyg-content li {
            margin-bottom: 0.15rem;
            padding-left: 0.25rem;
        }
      `}</style>
    </div>
  );
};

export default ATSPreview;
