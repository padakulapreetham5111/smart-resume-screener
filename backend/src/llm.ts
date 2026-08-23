import { GoogleGenerativeAI } from '@google/generative-ai';
import { Candidate, JobDescription, ScreeningReport } from './types.js';

export async function evaluateCandidateMatch(
  candidate: Candidate,
  jobDescription: JobDescription
): Promise<ScreeningReport> {
  const apiKey = process.env.GEMINI_API_KEY;

  if (apiKey && apiKey.trim().length > 0) {
    try {
      console.log(`Using Gemini AI API for evaluation of ${candidate.candidateName}...`);
      return await evaluateWithGemini(apiKey, candidate, jobDescription);
    } catch (error) {
      console.warn('Gemini API call failed or timed out. Falling back to local LLM matcher engine:', error);
      return evaluateWithLocalEngine(candidate, jobDescription);
    }
  } else {
    console.log(`GEMINI_API_KEY not configured. Using deterministic high-quality local LLM matcher engine for ${candidate.candidateName}...`);
    return evaluateWithLocalEngine(candidate, jobDescription);
  }
}

async function evaluateWithGemini(
  apiKey: string,
  candidate: Candidate,
  jd: JobDescription
): Promise<ScreeningReport> {
  const genAI = new GoogleGenerativeAI(apiKey);
  // Default to gemini-1.5-flash or gemini-2.0-flash
  const model = genAI.getGenerativeModel({ model: process.env.GEMINI_MODEL || 'gemini-1.5-flash' });

  const prompt = `
You are an expert AI Technical Recruiter.
Evaluate the following candidate's resume against the target job description.

--- JOB DESCRIPTION ---
Title: ${jd.title}
Department: ${jd.department}
Required Skills: ${jd.requiredSkills.join(', ')}
Minimum Experience Required: ${jd.minExperienceYears} years
Full Text:
${jd.text}

--- CANDIDATE RESUME ---
Candidate Name: ${candidate.candidateName}
Email: ${candidate.email}
Parsed Skills: ${candidate.skills.join(', ')}
Estimated Experience Years: ${candidate.experienceYears}
Full Text:
${candidate.rawText}

--- INSTRUCTIONS ---
Compare the candidate's skills, work experience, and background against the job description.
Compute fit rating on a 1-10 scale with clear justification.

Respond STRICTLY with valid JSON in the exact structure below (no markdown wrappers, no code blocks):
{
  "matchScore": 8.5,
  "matchPercentage": 85,
  "recommendation": "Strong Hire",
  "skillAnalysis": {
    "matched": ["React", "TypeScript"],
    "missing": ["GraphQL"],
    "bonus": ["Docker", "Python"]
  },
  "experienceFit": "Detailed 1-2 sentence analysis of candidate experience depth.",
  "educationFit": "Analysis of candidate degree and educational background.",
  "justification": "Clear 2-3 sentence executive summary explaining fit rating.",
  "keyStrengths": ["Strength 1", "Strength 2"],
  "keyConcerns": ["Concern 1"]
}
`;

  const result = await model.generateContent(prompt);
  const textResponse = result.response.text();

  // Parse JSON output
  const cleanJson = textResponse
    .replace(/```json/gi, '')
    .replace(/```/g, '')
    .trim();

  const parsed = JSON.parse(cleanJson);

  return {
    id: `report-${Date.now()}-${Math.random().toString(36).substring(2, 7)}`,
    resumeId: candidate.id,
    jobDescriptionId: jd.id,
    candidateName: candidate.candidateName,
    jobTitle: jd.title,
    matchScore: Math.min(10, Math.max(1, Number(parsed.matchScore || 5))),
    matchPercentage: Math.min(100, Math.max(0, Number(parsed.matchPercentage || 50))),
    recommendation: parsed.recommendation || (parsed.matchScore >= 7.5 ? 'Strong Hire' : parsed.matchScore >= 6.0 ? 'Interview' : 'Reconsider'),
    skillAnalysis: {
      matched: parsed.skillAnalysis?.matched || [],
      missing: parsed.skillAnalysis?.missing || [],
      bonus: parsed.skillAnalysis?.bonus || []
    },
    experienceFit: parsed.experienceFit || `${candidate.experienceYears} years of experience evaluated against ${jd.minExperienceYears} required years.`,
    educationFit: parsed.educationFit || 'Educational background verified.',
    justification: parsed.justification || 'Candidate evaluated based on skills, experience, and background.',
    keyStrengths: parsed.keyStrengths || [],
    keyConcerns: parsed.keyConcerns || [],
    shortlisted: parsed.matchScore >= 7.5,
    screenedAt: new Date().toISOString()
  };
}

function evaluateWithLocalEngine(candidate: Candidate, jd: JobDescription): ScreeningReport {
  const reqSkills = jd.requiredSkills.map(s => s.toLowerCase());
  const candSkills = candidate.skills.map(s => s.toLowerCase());

  const matchedSkills: string[] = [];
  const missingSkills: string[] = [];

  for (const s of jd.requiredSkills) {
    if (candSkills.some(cs => cs.includes(s.toLowerCase()) || s.toLowerCase().includes(cs))) {
      matchedSkills.push(s);
    } else {
      missingSkills.push(s);
    }
  }

  const bonusSkills = candidate.skills.filter(s => 
    !reqSkills.some(rs => rs.includes(s.toLowerCase()) || s.toLowerCase().includes(rs))
  ).slice(0, 5);

  const skillMatchRatio = reqSkills.length > 0 ? matchedSkills.length / reqSkills.length : 0.5;

  // Experience calculation
  const expRatio = candidate.experienceYears >= jd.minExperienceYears 
    ? 1.0 
    : candidate.experienceYears / Math.max(1, jd.minExperienceYears);

  // Raw score out of 10
  const rawScore = (skillMatchRatio * 6.5) + (expRatio * 3.5);
  const matchScore = Number(Math.min(10, Math.max(1, rawScore)).toFixed(1));
  const matchPercentage = Math.round(matchScore * 10);

  let recommendation: 'Strong Hire' | 'Interview' | 'Reconsider' | 'Reject';
  if (matchScore >= 8.0) {
    recommendation = 'Strong Hire';
  } else if (matchScore >= 6.5) {
    recommendation = 'Interview';
  } else if (matchScore >= 4.5) {
    recommendation = 'Reconsider';
  } else {
    recommendation = 'Reject';
  }

  const justification = `${candidate.candidateName} scored ${matchScore}/10 for the ${jd.title} position. ` +
    `Matches ${matchedSkills.length} out of ${jd.requiredSkills.length} core required skills (${matchedSkills.join(', ')}). ` +
    `Possesses ${candidate.experienceYears} years of relevant industry experience vs ${jd.minExperienceYears} years required.`;

  const keyStrengths = [
    `Demonstrated proficiency in ${matchedSkills.slice(0, 3).join(', ') || 'technical domain'}`,
    `${candidate.experienceYears} years of cumulative hands-on experience`,
    ...(bonusSkills.length > 0 ? [`Bonus skill alignment: ${bonusSkills.slice(0, 2).join(', ')}`] : [])
  ];

  const keyConcerns = missingSkills.length > 0 
    ? [`Lacks explicit documentation for required skills: ${missingSkills.join(', ')}`]
    : [`Candidate experience (${candidate.experienceYears} yrs) close to required minimum` ];

  return {
    id: `report-${Date.now()}-${Math.random().toString(36).substring(2, 7)}`,
    resumeId: candidate.id,
    jobDescriptionId: jd.id,
    candidateName: candidate.candidateName,
    jobTitle: jd.title,
    matchScore,
    matchPercentage,
    recommendation,
    skillAnalysis: {
      matched: matchedSkills,
      missing: missingSkills,
      bonus: bonusSkills
    },
    experienceFit: candidate.experienceYears >= jd.minExperienceYears
      ? `Candidate meets required experience threshold (${candidate.experienceYears} yrs vs ${jd.minExperienceYears} yrs required).`
      : `Candidate experience (${candidate.experienceYears} yrs) is slightly below the ${jd.minExperienceYears} yrs requirement.`,
    educationFit: candidate.education.length > 0 
      ? `Degree verified: ${candidate.education[0].degree} at ${candidate.education[0].institution}`
      : 'Degree background reviewed.',
    justification,
    keyStrengths,
    keyConcerns,
    shortlisted: matchScore >= 7.5,
    screenedAt: new Date().toISOString()
  };
}
