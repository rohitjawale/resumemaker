
import React, { useRef } from 'react';
import { motion } from 'framer-motion';
import { ResumeData } from '../../types';

interface ResumeListingProps {
  resumes: ResumeData[];
  onEdit: (resume: ResumeData) => void;
  onDelete: (id: string) => void;
  onTailor: (base: ResumeData) => void;
  onImport: (file: File, type: 'standard' | 'linkedin') => void;
  onCreateNew: () => void;
}

const ResumeListing: React.FC<ResumeListingProps> = ({ resumes, onEdit, onDelete, onTailor, onImport, onCreateNew }) => {
  const fileInputRef = useRef<HTMLInputElement>(null);
  const linkedinInputRef = useRef<HTMLInputElement>(null);

  const baseResumes = resumes.filter(r => r.isBase);
  const tailoredResumes = resumes.filter(r => !r.isBase);

  const ResumeCard = ({ resume }: { resume: ResumeData }) => (
    <motion.div 
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      className="bg-white border border-slate-200 rounded-xl p-5 hover:shadow-xl hover:shadow-slate-100 hover:border-blue-200 transition-all group relative"
    >
      <div className="flex justify-between items-start mb-4">
        <div className="p-2 bg-blue-50 rounded-lg text-blue-600 group-hover:bg-blue-600 group-hover:text-white transition-colors">
          <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
          </svg>
        </div>
        <button 
          onClick={() => onDelete(resume.id)}
          className="opacity-0 group-hover:opacity-100 p-1.5 text-slate-400 hover:text-red-500 transition-all"
        >
          <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" /></svg>
        </button>
      </div>

      <h3 className="font-bold text-slate-900 line-clamp-1">{resume.name}</h3>
      {resume.isBase ? (
        <p className="text-[10px] text-slate-400 font-bold uppercase tracking-wider mt-1">Master Resume</p>
      ) : (
        <div className="mt-1">
          <p className="text-[10px] text-amber-600 font-bold uppercase tracking-wider">Tailored: {resume.targetCompany}</p>
          <p className="text-[11px] text-slate-500 line-clamp-1">{resume.targetRole}</p>
        </div>
      )}

      <div className="mt-6 flex gap-2">
        <button 
          onClick={() => onEdit(resume)}
          className="flex-1 py-2 bg-slate-50 text-slate-600 text-[10px] font-bold uppercase rounded-lg hover:bg-slate-100 transition-all"
        >
          Edit
        </button>
        {resume.isBase && (
          <button 
            onClick={() => onTailor(resume)}
            className="flex-1 py-2 bg-blue-600 text-white text-[10px] font-bold uppercase rounded-lg hover:bg-blue-700 transition-all shadow-lg shadow-blue-100"
          >
            Tailor
          </button>
        )}
      </div>
    </motion.div>
  );

  return (
    <div className="max-w-6xl mx-auto p-8 lg:p-12 font-['Inter']">
      <header className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-12">
        <div>
          <h1 className="text-4xl font-extrabold text-slate-900 tracking-tight">Your Resumes</h1>
          <p className="text-slate-500 mt-2">Manage your master profiles and custom job applications.</p>
        </div>
        
        <div className="flex flex-wrap gap-3">
          <input 
            type="file" 
            ref={fileInputRef} 
            className="hidden" 
            accept=".pdf,.docx,.txt" 
            onChange={(e) => e.target.files?.[0] && onImport(e.target.files[0], 'standard')}
          />
          <input 
            type="file" 
            ref={linkedinInputRef} 
            className="hidden" 
            accept=".pdf" 
            onChange={(e) => e.target.files?.[0] && onImport(e.target.files[0], 'linkedin')}
          />
          
          <button 
            onClick={() => fileInputRef.current?.click()}
            className="px-4 py-2.5 bg-white border border-slate-200 rounded-xl text-slate-600 text-xs font-bold uppercase tracking-wider hover:border-blue-400 hover:text-blue-600 transition-all shadow-sm flex items-center gap-2"
          >
            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-8l-4-4m0 0L8 8m4-4v12" strokeWidth={2} /></svg>
            Import PDF
          </button>
          
          <button 
            onClick={() => linkedinInputRef.current?.click()}
            className="px-4 py-2.5 bg-white border border-slate-200 rounded-xl text-[#0077b5] text-xs font-bold uppercase tracking-wider hover:bg-[#0077b5] hover:text-white hover:border-transparent transition-all shadow-sm flex items-center gap-2"
          >
            <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 24 24"><path d="M19 0h-14c-2.761 0-5 2.239-5 5v14c0 2.761 2.239 5 5 5h14c2.762 0 5-2.239 5-5v-14c0-2.761-2.238-5-5-5zm-11 19h-3v-11h3v11zm-1.5-12.268c-.966 0-1.75-.79-1.75-1.764s.784-1.764 1.75-1.764 1.75.79 1.75 1.764-.783 1.764-1.75 1.764zm13.5 12.268h-3v-5.604c0-3.368-4-3.113-4 0v5.604h-3v-11h3v1.765c1.396-2.586 7-2.777 7 2.476v6.759z"/></svg>
            LinkedIn Import
          </button>

          <button 
            onClick={onCreateNew}
            className="px-6 py-2.5 bg-blue-600 text-white text-xs font-bold uppercase tracking-wider rounded-xl hover:bg-blue-700 active:scale-95 transition-all shadow-lg shadow-blue-100 flex items-center gap-2"
          >
            <span className="text-lg">+</span> Create Master
          </button>
        </div>
      </header>

      <section className="mb-16">
        <div className="flex items-center gap-3 mb-6">
          <div className="h-px bg-slate-200 flex-1" />
          <h2 className="text-[10px] font-bold text-slate-400 uppercase tracking-[0.2em] whitespace-nowrap">Master Profiles</h2>
          <div className="h-px bg-slate-200 flex-1" />
        </div>
        {baseResumes.length === 0 ? (
          <div className="bg-slate-50 border-2 border-dashed border-slate-200 rounded-2xl p-12 text-center">
            <p className="text-slate-400 font-medium">No master resumes yet. Start by creating your baseline profile.</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {baseResumes.map(r => <ResumeCard key={r.id} resume={r} />)}
          </div>
        )}
      </section>

      <section>
        <div className="flex items-center gap-3 mb-6">
          <div className="h-px bg-slate-200 flex-1" />
          <h2 className="text-[10px] font-bold text-slate-400 uppercase tracking-[0.2em] whitespace-nowrap">Tailored Applications</h2>
          <div className="h-px bg-slate-200 flex-1" />
        </div>
        {tailoredResumes.length === 0 ? (
          <div className="bg-slate-50 border-2 border-dashed border-slate-200 rounded-2xl p-12 text-center">
            <p className="text-slate-400 font-medium">Tailored resumes for specific jobs will appear here.</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {tailoredResumes.map(r => <ResumeCard key={r.id} resume={r} />)}
          </div>
        )}
      </section>
    </div>
  );
};

export default ResumeListing;
