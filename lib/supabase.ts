
import { createClient } from '@supabase/supabase-js';
import { ResumeData } from '../types';

const getEnv = (key: string) => {
  try {
    return (window as any).process?.env?.[key] || (process as any).env?.[key] || '';
  } catch {
    return '';
  }
};

const supabaseUrl = getEnv('SUPABASE_URL') || 'https://ngpkmgdlzxxkyblmpudn.supabase.co';
const supabaseAnonKey = getEnv('SUPABASE_ANON_KEY') || 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6Im5ncGttZ2Rsenh4a3libG1wdWRuIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NjgyMzY1OTUsImV4cCI6MjA4MzgxMjU5NX0.9ae5rMja2U7wPvVLjv3i02LVeDjK6L9mLnAA4bvQSSs';

export const supabase = createClient(supabaseUrl, supabaseAnonKey);

/**
 * Persists resume data to Supabase.
 */
export const saveResumeToDB = async (userId: string, data: ResumeData) => {
  if (!supabase) return;
  
  try {
    const { error } = await supabase
      .from('resumes')
      .upsert({ 
        id: data.id,
        user_id: userId,
        content: data, 
        is_base: data.isBase,
        parent_id: data.parentId,
        company: data.targetCompany,
        updated_at: new Date().toISOString() 
      }, { onConflict: 'id' });
      
    if (error) console.error('Supabase Save Error:', error.message);
  } catch (err) {
    console.error('Supabase save operation failed:', err);
  }
};

/**
 * Fetches all resumes for a specific user.
 */
export const fetchUserResumesFromDB = async (userId: string): Promise<ResumeData[]> => {
  if (!supabase) return [];

  try {
    const { data, error } = await supabase
      .from('resumes')
      .select('content')
      .eq('user_id', userId)
      .order('updated_at', { ascending: false });
      
    if (error) {
      console.error('Supabase Fetch Error:', error.message);
      return [];
    }
    return (data || []).map(r => r.content);
  } catch (err) {
    console.error('Supabase fetch operation failed:', err);
    return [];
  }
};

/**
 * Delete a resume.
 */
export const deleteResumeFromDB = async (resumeId: string) => {
  if (!supabase) return;
  try {
    await supabase.from('resumes').delete().eq('id', resumeId);
  } catch (err) {
    console.error('Supabase delete failed:', err);
  }
};
