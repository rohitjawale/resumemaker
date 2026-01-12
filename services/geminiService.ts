
import { GoogleGenAI, Type } from "@google/genai";
import { ResumeData, ATSAnalysis, SocialPlatform } from "../types";

const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

export const analyzeResume = async (resumeData: ResumeData): Promise<ATSAnalysis> => {
  const prompt = `Analyze this resume data for ATS (Applicant Tracking System) optimization. 
  Check for:
  1. Use of action verbs in experience bullets.
  2. Quantitative metrics (numbers, percentages) in achievements.
  3. Clarity and structure of the professional summary.
  4. Completeness of contact info.
  5. Keyword density based on the job title: ${resumeData.personalInfo.jobTitle}.
  
  Resume Content:
  ${JSON.stringify(resumeData)}
  
  Provide a score from 0-100, specific feedback items, and suggested keywords.`;

  try {
    const response = await ai.models.generateContent({
      model: "gemini-3-flash-preview",
      contents: prompt,
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            score: { type: Type.NUMBER },
            feedback: {
              type: Type.ARRAY,
              items: {
                type: Type.OBJECT,
                properties: {
                  category: { type: Type.STRING },
                  message: { type: Type.STRING },
                  impact: { type: Type.STRING, enum: ['positive', 'neutral', 'negative'] }
                },
                required: ['category', 'message', 'impact']
              }
            },
            suggestedKeywords: {
              type: Type.ARRAY,
              items: { type: Type.STRING }
            }
          },
          required: ['score', 'feedback', 'suggestedKeywords']
        }
      }
    });

    return JSON.parse(response.text);
  } catch (error) {
    console.error("Analysis failed", error);
    return {
      score: 0,
      feedback: [{ category: 'System', message: 'Failed to analyze resume. Please try again.', impact: 'neutral' }],
      suggestedKeywords: []
    };
  }
};

export const parseResumeFromText = async (text: string): Promise<Partial<ResumeData>> => {
  const prompt = `Extract resume information from the following text. 
  Text: ${text}
  
  Format as a JSON object matching this structure:
  {
    "personalInfo": { "fullName": "", "jobTitle": "", "email": "", "phone": "", "location": "" },
    "professionalSummary": "",
    "experience": [ { "jobTitle": "", "companyName": "", "location": "", "startDate": "", "endDate": "", "isCurrent": false, "descriptionHtml": "<ul><li>...</li></ul>" } ],
    "education": [ { "degree": "", "institution": "", "startDate": "", "endDate": "" } ],
    "skills": []
  }`;

  try {
    const response = await ai.models.generateContent({
      model: "gemini-3-flash-preview",
      contents: prompt,
      config: {
        responseMimeType: "application/json"
      }
    });
    return JSON.parse(response.text);
  } catch (error) {
    console.error("Parsing failed", error);
    throw error;
  }
};

export const improveBullet = async (bullet: string, role: string): Promise<string> => {
  const prompt = `Rewrite the following resume bullet point for a ${role} role using the STAR (Situation, Task, Action, Result) method. 
  Focus on high-impact action verbs and quantitative results. Keep it to one concise sentence.
  
  Original: ${bullet}`;

  try {
    const response = await ai.models.generateContent({
      model: "gemini-3-flash-preview",
      contents: prompt
    });
    return response.text.trim();
  } catch (error) {
    return bullet;
  }
};
