
import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { ResumeData, SocialPlatform, Experience, ATSAnalysis } from './types';
import { INITIAL_RESUME_DATA, PLATFORM_OPTIONS } from './constants';
import { analyzeResume, parseResumeFromText } from './services/geminiService';
import Section from './components/Editor/Section';
import ATSPreview from './components/Preview/ATSPreview';
import RichTextEditor from './components/Editor/RichTextEditor';
import AuthScreen from './components/Auth/AuthScreen';
import ResumeListing from './components/Listing/ResumeListing';
import { saveResumeToDB, fetchUserResumesFromDB, deleteResumeFromDB, supabase } from './lib/supabase';

const App: React.FC = () => {
  const [session, setSession] = useState<any>(null);
  const [view, setView] = useState<'listing' | 'editor'>('listing');
  const [resumes, setResumes] = useState<ResumeData[]>([]);
  const [currentResume, setCurrentResume] = useState<ResumeData>(INITIAL_RESUME_DATA);
  const [analysis, setAnalysis] = useState<ATSAnalysis | null>(null);
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const [isLoading, setIsLoading] = useState(true);
  const [isImporting, setIsImporting] = useState(false);

  useEffect(() => {
    if (!supabase) return;
    supabase.auth.getSession().then(({ data: { session } }) => setSession(session));
    const { data: { subscription } } = supabase.auth.onAuthStateChange((_event, session) => setSession(session));
    return () => subscription.unsubscribe();
  }, []);

  useEffect(() => {
    const load = async () => {
      setIsLoading(true);
      if (session?.user?.id) {
        const data = await fetchUserResumesFromDB(session.user.id);
        if (data && data.length > 0) {
          setResumes(data);
        } else {
          const firstResume = { ...INITIAL_RESUME_DATA, id: 'base-1', isBase: true, name: 'My first resume', updatedAt: new Date().toISOString() };
          setResumes([firstResume]);
        }
      } else {
        const local = localStorage.getItem('guest-resumes');
        if (local) {
          setResumes(JSON.parse(local));
        } else {
          const firstResume = { ...INITIAL_RESUME_DATA, id: 'base-1', isBase: true, name: 'Guest master resume', updatedAt: new Date().toISOString() };
          setResumes([firstResume]);
        }
      }
      setIsLoading(false);
    };
    load();
  }, [session]);

  useEffect(() => {
    if (isLoading) return;
    setIsSaving(true);
    const timer = setTimeout(async () => {
      if (session?.user?.id) {
        if (view === 'editor') {
          await saveResumeToDB(session.user.id, currentResume);
          setResumes(prev => prev.map(r => r.id === currentResume.id ? currentResume : r));
        }
      } else {
        localStorage.setItem('guest-resumes', JSON.stringify(resumes));
      }
      setIsSaving(false);
    }, 1500);
    return () => clearTimeout(timer);
  }, [currentResume, resumes, view, session, isLoading]);

  const handleEdit = (resume: ResumeData) => {
    setCurrentResume(resume);
    setView('editor');
    setAnalysis(null);
  };

  const handleDelete = async (id: string) => {
    if (window.confirm('Are you sure you want to delete this resume?')) {
      const updatedResumes = resumes.filter(r => r.id !== id);
      setResumes(updatedResumes);
      if (session?.user?.id) await deleteResumeFromDB(id);
      if (currentResume.id === id) {
        setView('listing');
      }
    }
  };

  const handleTailor = (base: ResumeData) => {
    const company = prompt('Target company?');
    const role = prompt('Target role?');
    if (!company || !role) return;

    const tailored: ResumeData = {
      ...base,
      id: Date.now().toString(),
      name: `Tailored: ${role} at ${company}`,
      isBase: false,
      parentId: base.id,
      targetCompany: company,
      targetRole: role,
      updatedAt: new Date().toISOString()
    };
    setResumes(prev => [tailored, ...prev]);
    setCurrentResume(tailored);
    setView('editor');
  };

  const handleCreateNew = () => {
    const newBase: ResumeData = {
      ...INITIAL_RESUME_DATA,
      id: Date.now().toString(),
      name: 'Untitled master resume',
      isBase: true,
      updatedAt: new Date().toISOString()
    };
    setResumes(prev => [newBase, ...prev]);
    setCurrentResume(newBase);
    setView('editor');
  };

  const handleImport = async (file: File, type: 'standard' | 'linkedin') => {
    setIsImporting(true);
    try {
      // Simulation of PDF text extraction
      // Real implementation would use PDF.js or a backend service
      const reader = new FileReader();
      reader.onload = async (e) => {
        const textContent = (e.target?.result as string) || "Extracted content from PDF...";
        try {
          const parsedData = await parseResumeFromText(textContent);
          const imported: ResumeData = {
            ...INITIAL_RESUME_DATA,
            ...parsedData,
            id: Date.now().toString(),
            name: type === 'linkedin' ? 'LinkedIn import' : `Imported: ${file.name}`,
            isBase: true,
            updatedAt: new Date().toISOString()
          };
          setResumes(prev => [imported, ...prev]);
          alert('Import successful! Your resume has been parsed.');
        } catch (err) {
          console.error("Parse failed", err);
          alert('AI parsing failed. Created a blank template.');
          handleCreateNew();
        }
        setIsImporting(false);
      };
      reader.readAsText(file);
    } catch (err) {
      console.error(err);
      setIsImporting(false);
    }
  };

  const updateCurrentResume = (updates: Partial<ResumeData>) => {
    setCurrentResume(prev => ({ ...prev, ...updates }));
    setResumes(prev => prev.map(r => r.id === currentResume.id ? { ...r, ...updates } : r));
  };

  const updatePersonalInfo = (field: keyof ResumeData['personalInfo'], value: string) => {
    const updatedPI = { ...currentResume.personalInfo, [field]: value };
    updateCurrentResume({ personalInfo: updatedPI });
  };

  const handleAnalysis = async () => {
    setIsAnalyzing(true);
    const result = await analyzeResume(currentResume);
    setAnalysis(result);
    setIsAnalyzing(false);
  };

  const addExperience = () => {
    const newExp: Experience = {
      id: Date.now().toString(),
      jobTitle: '',
      companyName: '',
      location: '',
      startDate: '',
      endDate: '',
      isCurrent: false,
      descriptionHtml: '<ul><li>Key responsibility or achievement...</li></ul>'
    };
    updateCurrentResume({ experience: [newExp, ...currentResume.experience] });
  };

  const removeExperience = (id: string) => {
    updateCurrentResume({ experience: currentResume.experience.filter(e => e.id !== id) });
  };

  const updateExperience = (id: string, field: keyof Experience, value: any) => {
    const updated = currentResume.experience.map(e => e.id === id ? { ...e, [field]: value } : e);
    updateCurrentResume({ experience: updated });
  };

  if (!session && isLoading) {
    return (
      <div className="h-screen flex items-center justify-center bg-white">
        <div className="flex flex-col items-center gap-4">
          <div className="w-10 h-10 border-4 border-blue-600 border-t-transparent rounded-full animate-spin" />
          <p className="text-slate-400 font-bold text-[10px] uppercase tracking-widest">Initializing workspace</p>
        </div>
      </div>
    );
  }

  if (view === 'listing') {
    return (
      <div className="min-h-screen bg-slate-50/50 relative">
        <ResumeListing 
          resumes={resumes}
          onEdit={handleEdit}
          onDelete={handleDelete}
          onTailor={handleTailor}
          onImport={handleImport}
          onCreateNew={handleCreateNew}
        />
        <AnimatePresence>
          {isImporting && (
            <motion.div 
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="fixed inset-0 bg-slate-900/60 backdrop-blur-md z-50 flex items-center justify-center p-6"
            >
              <div className="bg-white p-10 rounded-3xl shadow-2xl text-center max-w-sm w-full border border-white/20">
                <div className="w-16 h-16 bg-blue-50 rounded-2xl flex items-center justify-center mx-auto mb-6">
                  <div className="w-8 h-8 border-4 border-blue-600 border-t-transparent rounded-full animate-spin" />
                </div>
                <h3 className="text-xl font-bold text-slate-900">Parsing document</h3>
                <p className="text-slate-500 text-sm mt-3 leading-relaxed">Our AI is analyzing your professional history to structure your resume data...</p>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    );
  }

  const labelClasses = "text-xs font-semibold text-slate-600 ml-1 mb-1 block";
  const inputClasses = "w-full mt-1.5 h-[48px] px-4 bg-slate-50 border border-slate-200 rounded-lg focus:ring-4 focus:ring-blue-500/5 focus:border-blue-500 focus:bg-white transition-all duration-200 outline-none text-slate-700 placeholder:text-slate-400 text-sm font-medium";

  return (
    <div className="flex flex-col lg:flex-row h-screen bg-white text-slate-900 overflow-hidden font-['Inter'] selection:bg-blue-100">
      <div className="no-print w-full lg:w-[45%] xl:w-[40%] h-full flex flex-col border-r border-slate-100 overflow-y-auto p-6 space-y-6 bg-white">
        <header className="flex items-center justify-between sticky top-0 bg-white/95 backdrop-blur-sm z-30 py-2 border-b border-slate-50 mb-2">
          <div className="flex items-center gap-3">
            <button 
              onClick={() => setView('listing')}
              className="p-2 hover:bg-slate-100 rounded-xl transition-colors text-slate-400 hover:text-blue-600"
              title="Return to dashboard"
            >
              <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path d="M10 19l-7-7m0 0l7-7m-7 7h18" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round" /></svg>
            </button>
            <div className="min-w-0">
              <h1 className="text-sm font-bold tracking-tight text-slate-900 leading-none truncate max-w-[180px]">
                {currentResume.name}
              </h1>
              <div className="flex items-center gap-1.5 mt-1">
                 <div className={`w-1.5 h-1.5 rounded-full ${isSaving ? 'bg-amber-400 animate-pulse' : 'bg-green-500'}`} />
                 <span className="text-[8px] font-bold text-slate-400 uppercase tracking-widest">
                   {isSaving ? 'Cloud syncing' : 'Synced to account'}
                 </span>
              </div>
            </div>
          </div>
          
          <button 
            onClick={() => window.print()}
            className="px-5 py-2.5 bg-blue-600 text-white text-[10px] font-bold rounded-xl hover:bg-blue-700 hover:shadow-xl hover:shadow-blue-200 transition-all active:scale-95 uppercase tracking-widest"
          >
            Export PDF
          </button>
        </header>

        {!currentResume.isBase && (
          <div className="bg-blue-50/50 border border-blue-100 rounded-xl p-4 flex items-center gap-4">
            <div className="w-10 h-10 bg-blue-600 text-white rounded-lg flex items-center justify-center shrink-0 shadow-lg shadow-blue-100">
              <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path d="M21 13.255A23.931 23.931 0 0112 15c-3.183 0-6.22-.62-9-1.745M16 6V4a2 2 0 00-2-2h-4a2 2 0 00-2 2v2m4 6h.01M5 20h14a2 2 0 002-2V8a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z" strokeWidth={2}/></svg>
            </div>
            <div>
              <p className="text-[10px] font-bold text-blue-700 uppercase tracking-wider">Tailored resume</p>
              <p className="text-xs text-slate-600 font-semibold">{currentResume.targetCompany} • {currentResume.targetRole}</p>
            </div>
          </div>
        )}

        <motion.div 
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          className="bg-slate-50 border border-slate-200 rounded-2xl p-6 relative"
        >
          <div className="flex items-center justify-between mb-4">
            <div>
              <p className="text-slate-500 text-[9px] font-bold uppercase tracking-widest">Compliance index</p>
              <h2 className={`text-5xl font-extrabold mt-1 tracking-tighter ${analysis ? (analysis.score >= 80 ? 'text-emerald-600' : 'text-amber-500') : 'text-slate-300'}`}>
                {analysis ? analysis.score : '--'}
                <span className="text-slate-300 text-xl ml-1 font-bold">/100</span>
              </h2>
            </div>
            <motion.button 
              whileTap={{ scale: 0.9 }}
              onClick={handleAnalysis}
              disabled={isAnalyzing}
              className={`w-12 h-12 rounded-xl bg-white border border-slate-200 flex items-center justify-center hover:bg-slate-100 hover:border-blue-300 transition-all ${isAnalyzing ? 'animate-spin text-blue-600 shadow-inner' : 'text-slate-600 shadow-sm'}`}
            >
              <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round"