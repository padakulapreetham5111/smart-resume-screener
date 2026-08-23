import express from 'express';
import cors from 'cors';
import multer from 'multer';
import path from 'path';
import fs from 'fs';
import dotenv from 'dotenv';
import { initDatabase, dbQueries } from './db.js';
import { parseResumeFile } from './parser.js';
import { evaluateCandidateMatch } from './llm.js';
import { JobDescription } from './types.js';

dotenv.config();

const app = express();
const PORT = process.env.PORT || 5001;

// Middleware
app.use(cors());
app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true }));

// Upload directory setup
const uploadDir = path.join(process.cwd(), 'uploads');
if (!fs.existsSync(uploadDir)) {
  fs.mkdirSync(uploadDir, { recursive: true });
}

const storage = multer.diskStorage({
  destination: (req, file, cb) => cb(null, uploadDir),
  filename: (req, file, cb) => cb(null, `${Date.now()}-${file.originalname}`)
});

const upload = multer({
  storage,
  limits: { fileSize: 15 * 1024 * 1024 }, // 15MB limit
  fileFilter: (req, file, cb) => {
    const ext = path.extname(file.originalname).toLowerCase();
    if (ext === '.pdf' || ext === '.txt') {
      cb(null, true);
    } else {
      cb(new Error('Only .pdf and .txt resume files are supported!'));
    }
  }
});

// Initialize database
initDatabase();

// --- API ROUTES ---

// Healthcheck
app.get('/api/health', (req, res) => {
  res.json({ status: 'ok', time: new Date().toISOString(), llmProvider: process.env.GEMINI_API_KEY ? 'Gemini API' : 'Local Mock Engine' });
});

// Upload Single or Multiple Resumes
app.post('/api/resumes/upload', upload.array('resumes', 10), async (req, res) => {
  try {
    const files = req.files as Express.Multer.File[];
    if (!files || files.length === 0) {
      return res.status(400).json({ error: 'No resume files uploaded' });
    }

    const parsedCandidates = [];

    for (const file of files) {
      const buffer = fs.readFileSync(file.path);
      const ext = path.extname(file.originalname).toLowerCase();
      const fileType = ext === '.pdf' ? 'pdf' : 'txt';

      const candidate = await parseResumeFile(buffer, file.originalname, fileType);
      dbQueries.insertResume(candidate);
      parsedCandidates.push(candidate);
    }

    res.json({
      message: `Successfully processed ${parsedCandidates.length} resume(s)`,
      candidates: parsedCandidates
    });
  } catch (error: any) {
    console.error('Upload Error:', error);
    res.status(500).json({ error: error.message || 'Failed to parse resume files' });
  }
});

// Get all resumes
app.get('/api/resumes', (req, res) => {
  try {
    const resumes = dbQueries.getAllResumes();
    res.json(resumes);
  } catch (error: any) {
    res.status(500).json({ error: error.message });
  }
});

// Get resume by ID
app.get('/api/resumes/:id', (req, res) => {
  try {
    const candidate = dbQueries.getResumeById(req.params.id);
    if (!candidate) {
      return res.status(404).json({ error: 'Resume candidate not found' });
    }
    res.json(candidate);
  } catch (error: any) {
    res.status(500).json({ error: error.message });
  }
});

// Delete resume
app.delete('/api/resumes/:id', (req, res) => {
  try {
    dbQueries.deleteResume(req.params.id);
    res.json({ message: 'Resume deleted successfully' });
  } catch (error: any) {
    res.status(500).json({ error: error.message });
  }
});

// Get all Job Descriptions
app.get('/api/job-descriptions', (req, res) => {
  try {
    const jds = dbQueries.getAllJobDescriptions();
    res.json(jds);
  } catch (error: any) {
    res.status(500).json({ error: error.message });
  }
});

// Create Job Description
app.post('/api/job-descriptions', (req, res) => {
  try {
    const { title, department, requiredSkills, minExperienceYears, text } = req.body;
    if (!title || !text) {
      return res.status(400).json({ error: 'Title and Job Description text are required' });
    }

    const jd: JobDescription = {
      id: `jd-${Date.now()}`,
      title,
      department: department || 'General',
      requiredSkills: Array.isArray(requiredSkills) 
        ? requiredSkills 
        : (requiredSkills ? requiredSkills.split(',').map((s: string) => s.trim()) : []),
      minExperienceYears: Number(minExperienceYears || 0),
      text,
      createdAt: new Date().toISOString()
    };

    dbQueries.insertJobDescription(jd);
    res.json(jd);
  } catch (error: any) {
    res.status(500).json({ error: error.message });
  }
});

// Screen Candidates against a Job Description using LLM
app.post('/api/screen', async (req, res) => {
  try {
    const { jobDescriptionId, resumeIds } = req.body;
    if (!jobDescriptionId) {
      return res.status(400).json({ error: 'jobDescriptionId is required' });
    }

    const jd = dbQueries.getJobDescriptionById(jobDescriptionId);
    if (!jd) {
      return res.status(404).json({ error: 'Job description not found' });
    }

    let candidates = [];
    if (Array.isArray(resumeIds) && resumeIds.length > 0) {
      for (const id of resumeIds) {
        const c = dbQueries.getResumeById(id);
        if (c) candidates.push(c);
      }
    } else {
      candidates = dbQueries.getAllResumes();
    }

    if (candidates.length === 0) {
      return res.status(400).json({ error: 'No candidates available to screen' });
    }

    const reports = [];
    for (const candidate of candidates) {
      const report = await evaluateCandidateMatch(candidate, jd);
      dbQueries.saveScreeningReport(report);
      reports.push(report);
    }

    res.json({
      message: `Successfully screened ${reports.length} candidate(s)`,
      jobTitle: jd.title,
      reports
    });
  } catch (error: any) {
    console.error('Screening Error:', error);
    res.status(500).json({ error: error.message || 'Screening failed' });
  }
});

// Get Screening Reports
app.get('/api/screening-reports', (req, res) => {
  try {
    const { jobDescriptionId, shortlisted, minScore } = req.query;
    const reports = dbQueries.getScreeningReports({
      jobDescriptionId: jobDescriptionId as string,
      shortlisted: shortlisted === 'true',
      minScore: minScore ? Number(minScore) : undefined
    });
    res.json(reports);
  } catch (error: any) {
    res.status(500).json({ error: error.message });
  }
});

// Toggle Candidate Shortlist
app.patch('/api/screening-reports/:id/shortlist', (req, res) => {
  try {
    const { shortlisted } = req.body;
    dbQueries.toggleShortlist(req.params.id, Boolean(shortlisted));
    res.json({ message: 'Shortlist status updated' });
  } catch (error: any) {
    res.status(500).json({ error: error.message });
  }
});

// Get Dashboard Analytics
app.get('/api/analytics', (req, res) => {
  try {
    const analytics = dbQueries.getAnalytics();
    res.json(analytics);
  } catch (error: any) {
    res.status(500).json({ error: error.message });
  }
});

// Seed sample resumes automatically
app.post('/api/seed-samples', async (req, res) => {
  try {
    const sampleFolder = path.join(process.cwd(), '..', 'sample_resumes');
    if (!fs.existsSync(sampleFolder)) {
      return res.status(404).json({ error: 'sample_resumes folder not found' });
    }

    const files = fs.readdirSync(sampleFolder);
    const addedCandidates = [];

    for (const fileName of files) {
      const filePath = path.join(sampleFolder, fileName);
      if (fs.statSync(filePath).isFile()) {
        const ext = path.extname(fileName).toLowerCase();
        if (ext === '.pdf' || ext === '.txt') {
          const buffer = fs.readFileSync(filePath);
          const fileType = ext === '.pdf' ? 'pdf' : 'txt';
          const candidate = await parseResumeFile(buffer, fileName, fileType);
          dbQueries.insertResume(candidate);
          addedCandidates.push(candidate);
        }
      }
    }

    res.json({
      message: `Seeded ${addedCandidates.length} sample candidate resume(s)`,
      candidates: addedCandidates
    });
  } catch (error: any) {
    res.status(500).json({ error: error.message });
  }
});

// Serve frontend static build if available
const frontendDist = path.join(process.cwd(), '..', 'frontend', 'dist');
if (fs.existsSync(frontendDist)) {
  app.use(express.static(frontendDist));
  app.get('*', (req, res) => {
    if (!req.path.startsWith('/api')) {
      res.sendFile(path.join(frontendDist, 'index.html'));
    }
  });
}

app.listen(PORT, () => {
  console.log(`Smart Resume Screener Backend running on http://localhost:${PORT}`);
});
