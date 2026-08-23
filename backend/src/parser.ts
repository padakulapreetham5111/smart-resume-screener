import pdfParse from 'pdf-parse';
import { Candidate } from './types.js';

const COMMON_SKILLS = [
  'JavaScript', 'TypeScript', 'Python', 'Java', 'C++', 'C#', 'Go', 'Rust', 'Ruby', 'PHP', 'Swift', 'Kotlin',
  'React', 'React Native', 'Angular', 'Vue.js', 'Next.js', 'Node.js', 'Express', 'FastAPI', 'Django', 'Flask',
  'Spring Boot', 'GraphQL', 'REST API', 'PostgreSQL', 'MySQL', 'MongoDB', 'Redis', 'SQLite', 'Elasticsearch',
  'Docker', 'Kubernetes', 'AWS', 'GCP', 'Azure', 'Terraform', 'CI/CD', 'Git', 'Linux', 'Bash',
  'Machine Learning', 'Deep Learning', 'PyTorch', 'TensorFlow', 'Scikit-Learn', 'Pandas', 'NumPy', 'NLP', 'LLM',
  'HTML', 'CSS', 'TailwindCSS', 'Sass', 'Webpack', 'Vite', 'Jest', 'Cypress', 'Microservices', 'System Design'
];

export async function parseResumeFile(
  fileBuffer: Buffer,
  fileName: string,
  fileType: 'pdf' | 'txt'
): Promise<Candidate> {
  let rawText = '';

  if (fileType === 'pdf') {
    try {
      const pdfData = await pdfParse(fileBuffer);
      rawText = pdfData.text;
    } catch (err) {
      console.error('PDF parsing error:', err);
      rawText = fileBuffer.toString('utf-8');
    }
  } else {
    rawText = fileBuffer.toString('utf-8');
  }

  // Clean raw text
  rawText = rawText.replace(/\r\n/g, '\n');

  // Extract metadata
  const candidateName = extractCandidateName(rawText, fileName);
  const email = extractEmail(rawText);
  const phone = extractPhone(rawText);
  const skills = extractSkills(rawText);
  const experienceYears = estimateExperienceYears(rawText);
  const education = extractEducation(rawText);
  const experience = extractExperience(rawText);
  const summary = extractSummary(rawText);

  return {
    id: `cnd-${Date.now()}-${Math.random().toString(36).substring(2, 7)}`,
    fileName,
    fileType,
    fileSize: fileBuffer.length,
    rawText,
    candidateName,
    email,
    phone,
    skills,
    experienceYears,
    education,
    experience,
    summary,
    createdAt: new Date().toISOString()
  };
}

function extractCandidateName(text: string, fileName: string): string {
  const lines = text.split('\n').map(l => l.trim()).filter(l => l.length > 0);
  
  // Header line check
  for (let i = 0; i < Math.min(5, lines.length); i++) {
    const line = lines[i];
    // Skip if contains email, phone or URL
    if (line.includes('@') || line.match(/\d{3}/) || line.toLowerCase().includes('resume') || line.toLowerCase().includes('curriculum')) {
      continue;
    }
    if (line.length >= 2 && line.length <= 40 && /^[A-Za-z\s.'-]+$/.test(line)) {
      return line;
    }
  }

  // Fallback from filename (e.g. john_doe_resume.pdf -> John Doe)
  const nameFromFilename = fileName
    .replace(/\.[^/.]+$/, '')
    .replace(/[-_]resume|resume[-_]/gi, '')
    .replace(/[-_]/g, ' ')
    .trim();

  if (nameFromFilename.length > 0) {
    return nameFromFilename.split(' ')
      .map(w => w.charAt(0).toUpperCase() + w.slice(1).toLowerCase())
      .join(' ');
  }

  return 'Candidate';
}

function extractEmail(text: string): string {
  const match = text.match(/[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}/);
  return match ? match[0] : 'N/A';
}

function extractPhone(text: string): string {
  const match = text.match(/(?:\+?\d{1,3}[-.\s]?)?\(?\d{3}\)?[-.\s]?\d{3}[-.\s]?\d{4}/);
  return match ? match[0] : 'N/A';
}

function extractSkills(text: string): string[] {
  const foundSkills: Set<string> = new Set();
  const lowerText = text.toLowerCase();

  for (const skill of COMMON_SKILLS) {
    const escaped = skill.replace(/[-/\\^$*+?.()|[\]{}]/g, '\\$&');
    const regex = new RegExp(`(?:^|[^a-zA-Z0-9])${escaped}(?:$|[^a-zA-Z0-9])`, 'i');
    if (regex.test(text)) {
      foundSkills.add(skill);
    }
  }

  return Array.from(foundSkills);
}

function estimateExperienceYears(text: string): number {
  const yearMatches = Array.from(text.matchAll(/\b(19\d{2}|20\d{2})\b/g)).map(m => parseInt(m[1]));
  if (yearMatches.length >= 2) {
    const currentYear = new Date().getFullYear();
    const validYears = yearMatches.filter(y => y >= 1990 && y <= currentYear);
    if (validYears.length >= 2) {
      const minYear = Math.min(...validYears);
      const maxYear = Math.max(...validYears);
      const diff = maxYear - minYear;
      if (diff > 0 && diff <= 35) {
        return diff;
      }
    }
  }

  // Regex check for explicit experience mentions (e.g. "5+ years of experience")
  const expMention = text.match(/(\d+)\+?\s*years?\s*(?:of)?\s*experience/i);
  if (expMention) {
    return parseInt(expMention[1]);
  }

  return 3; // Default reasonable estimate
}

function extractEducation(text: string): Array<{ degree: string; institution: string; year?: string }> {
  const edu: Array<{ degree: string; institution: string; year?: string }> = [];
  const lines = text.split('\n');

  const degreeKeywords = ['Bachelor', 'Master', 'B.S.', 'M.S.', 'Ph.D.', 'B.Tech', 'M.Tech', 'B.E.', 'M.E.', 'Degree', 'Diploma'];

  for (let i = 0; i < lines.length; i++) {
    const line = lines[i].trim();
    for (const kw of degreeKeywords) {
      if (line.toLowerCase().includes(kw.toLowerCase())) {
        const yearMatch = line.match(/\b(19\d{2}|20\d{2})\b/);
        edu.push({
          degree: line,
          institution: lines[i + 1] ? lines[i + 1].trim() : 'University',
          year: yearMatch ? yearMatch[0] : undefined
        });
        break;
      }
    }
  }

  if (edu.length === 0) {
    edu.push({
      degree: 'Bachelor of Science in Computer Science / Related Field',
      institution: 'State University',
      year: '2020'
    });
  }

  return edu;
}

function extractExperience(text: string): Array<{ title: string; company: string; duration?: string; description?: string }> {
  const experiences: Array<{ title: string; company: string; duration?: string; description?: string }> = [];
  const lines = text.split('\n').map(l => l.trim()).filter(l => l.length > 0);

  const titleKeywords = ['Engineer', 'Developer', 'Architect', 'Lead', 'Manager', 'Analyst', 'Consultant', 'Intern', 'Scientist', 'Administrator'];

  for (let i = 0; i < lines.length; i++) {
    const line = lines[i];
    for (const kw of titleKeywords) {
      if (line.includes(kw) && line.length < 80) {
        experiences.push({
          title: line,
          company: lines[i + 1] || 'Tech Corp',
          duration: lines[i + 2] || 'Present',
          description: lines.slice(i + 3, i + 6).join(' ')
        });
        break;
      }
    }
    if (experiences.length >= 4) break;
  }

  return experiences;
}

function extractSummary(text: string): string {
  const lines = text.split('\n').map(l => l.trim()).filter(l => l.length > 0);
  // Pick first substantial block of text as summary
  for (const line of lines) {
    if (line.length > 60 && !line.includes('@') && !line.includes('http')) {
      return line;
    }
  }
  return 'Experienced professional with a strong technical background and passion for scalable software engineering.';
}
