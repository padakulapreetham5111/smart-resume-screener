import Database from 'better-sqlite3';
import path from 'path';
import fs from 'fs';
import { Candidate, JobDescription, ScreeningReport } from './types.js';

const dbPath = path.join(process.cwd(), 'screener.db');
const db = new Database(dbPath);

// Enable WAL mode for performance
db.pragma('journal_mode = WAL');

export function initDatabase() {
  db.exec(`
    CREATE TABLE IF NOT EXISTS resumes (
      id TEXT PRIMARY KEY,
      fileName TEXT NOT NULL,
      fileType TEXT NOT NULL,
      fileSize INTEGER NOT NULL,
      rawText TEXT NOT NULL,
      candidateName TEXT NOT NULL,
      email TEXT,
      phone TEXT,
      skills TEXT NOT NULL,
      experienceYears REAL DEFAULT 0,
      education TEXT NOT NULL,
      experience TEXT NOT NULL,
      summary TEXT,
      createdAt TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS job_descriptions (
      id TEXT PRIMARY KEY,
      title TEXT NOT NULL,
      department TEXT NOT NULL,
      requiredSkills TEXT NOT NULL,
      minExperienceYears REAL DEFAULT 0,
      text TEXT NOT NULL,
      createdAt TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS screening_reports (
      id TEXT PRIMARY KEY,
      resumeId TEXT NOT NULL,
      jobDescriptionId TEXT NOT NULL,
      candidateName TEXT NOT NULL,
      jobTitle TEXT NOT NULL,
      matchScore REAL NOT NULL,
      matchPercentage REAL NOT NULL,
      recommendation TEXT NOT NULL,
      skillAnalysis TEXT NOT NULL,
      experienceFit TEXT NOT NULL,
      educationFit TEXT NOT NULL,
      justification TEXT NOT NULL,
      keyStrengths TEXT NOT NULL,
      keyConcerns TEXT NOT NULL,
      shortlisted INTEGER DEFAULT 0,
      screenedAt TEXT NOT NULL,
      FOREIGN KEY(resumeId) REFERENCES resumes(id) ON DELETE CASCADE,
      FOREIGN KEY(jobDescriptionId) REFERENCES job_descriptions(id) ON DELETE CASCADE
    );
  `);

  seedJobDescriptions();
}

function seedJobDescriptions() {
  const count = db.prepare('SELECT count(*) as count FROM job_descriptions').get() as { count: number };
  if (count.count === 0) {
    const defaultJDs: JobDescription[] = [
      {
        id: 'jd-fullstack-sr',
        title: 'Senior Full Stack Engineer',
        department: 'Engineering',
        requiredSkills: ['React', 'TypeScript', 'Node.js', 'PostgreSQL', 'REST API', 'GraphQL', 'Docker', 'AWS'],
        minExperienceYears: 5,
        text: `We are looking for a Senior Full Stack Engineer to lead the design and implementation of complex web applications.

Responsibilities:
- Build scalable backend microservices using Node.js, Express/Fastify, and PostgreSQL.
- Create dynamic, modern web user interfaces using React, TypeScript, and TailwindCSS.
- Work closely with UI/UX designers and product managers to refine feature specifications.
- Deploy and manage services on AWS using Docker and CI/CD pipelines.

Requirements:
- 5+ years of software development experience with React and Node.js.
- Strong proficiency in TypeScript, JavaScript (ES6+), and database design.
- Hands-on experience with RESTful APIs, GraphQL, and microservices architecture.
- Experience with cloud platforms (AWS/GCP), Docker, and automated testing (Jest, Cypress).
- Excellent communication and problem-solving skills.`,
        createdAt: new Date().toISOString()
      },
      {
        id: 'jd-data-scientist',
        title: 'Lead Data Scientist',
        department: 'AI & Analytics',
        requiredSkills: ['Python', 'Machine Learning', 'PyTorch', 'TensorFlow', 'SQL', 'NLP', 'LLM', 'Pandas', 'Scikit-Learn'],
        minExperienceYears: 4,
        text: `Seeking a Lead Data Scientist to build and deploy production Machine Learning and AI solutions.

Responsibilities:
- Design, train, and evaluate predictive ML models and NLP algorithms.
- Implement LLM prompt engineering, fine-tuning, and retrieval-augmented generation (RAG) pipelines.
- Analyze large-scale datasets using SQL, Pandas, and Spark to uncover strategic insights.
- Collaborate with engineering teams to integrate models into high-throughput production services.

Requirements:
- 4+ years of hands-on experience in Data Science & Machine Learning.
- Deep expertise in Python, PyTorch, TensorFlow, Pandas, and Scikit-Learn.
- Demonstrated experience building NLP or Large Language Model (LLM) applications.
- Strong mathematical background in linear algebra, statistics, and optimization.`,
        createdAt: new Date().toISOString()
      },
      {
        id: 'jd-devops-lead',
        title: 'DevOps & Infrastructure Lead',
        department: 'Operations',
        requiredSkills: ['Kubernetes', 'Docker', 'Terraform', 'AWS', 'CI/CD', 'Linux', 'Python', 'Prometheus'],
        minExperienceYears: 4,
        text: `Looking for a DevOps Lead to architect and manage containerized infrastructure and automated CI/CD pipelines.

Responsibilities:
- Manage Kubernetes clusters across multi-cloud infrastructure (AWS/GCP).
- Implement Infrastructure as Code (IaC) using Terraform.
- Build resilient CI/CD pipelines for automated testing, scanning, and deployment.
- Maintain system monitoring, alerting, and logging using Prometheus and Grafana.

Requirements:
- 4+ years experience in DevOps, Cloud Engineering, or System Administration.
- Expert knowledge of Docker, Kubernetes, Terraform, and AWS Services (EKS, EC2, S3, IAM).
- Proficiency in scripting with Python, Bash, or Go.`,
        createdAt: new Date().toISOString()
      }
    ];

    const stmt = db.prepare(`
      INSERT INTO job_descriptions (id, title, department, requiredSkills, minExperienceYears, text, createdAt)
      VALUES (?, ?, ?, ?, ?, ?, ?)
    `);

    for (const jd of defaultJDs) {
      stmt.run(jd.id, jd.title, jd.department, JSON.stringify(jd.requiredSkills), jd.minExperienceYears, jd.text, jd.createdAt);
    }
  }
}

// Database helper functions
export const dbQueries = {
  // Resumes
  insertResume(candidate: Candidate) {
    const stmt = db.prepare(`
      INSERT INTO resumes (id, fileName, fileType, fileSize, rawText, candidateName, email, phone, skills, experienceYears, education, experience, summary, createdAt)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    `);
    stmt.run(
      candidate.id,
      candidate.fileName,
      candidate.fileType,
      candidate.fileSize,
      candidate.rawText,
      candidate.candidateName,
      candidate.email,
      candidate.phone,
      JSON.stringify(candidate.skills),
      candidate.experienceYears,
      JSON.stringify(candidate.education),
      JSON.stringify(candidate.experience),
      candidate.summary,
      candidate.createdAt
    );
  },

  getAllResumes(): Candidate[] {
    const rows = db.prepare('SELECT * FROM resumes ORDER BY createdAt DESC').all() as any[];
    return rows.map(row => ({
      ...row,
      skills: JSON.parse(row.skills),
      education: JSON.parse(row.education),
      experience: JSON.parse(row.experience)
    }));
  },

  getResumeById(id: string): Candidate | null {
    const row = db.prepare('SELECT * FROM resumes WHERE id = ?').get(id) as any;
    if (!row) return null;
    return {
      ...row,
      skills: JSON.parse(row.skills),
      education: JSON.parse(row.education),
      experience: JSON.parse(row.experience)
    };
  },

  deleteResume(id: string) {
    db.prepare('DELETE FROM resumes WHERE id = ?').run(id);
  },

  // Job Descriptions
  insertJobDescription(jd: JobDescription) {
    const stmt = db.prepare(`
      INSERT INTO job_descriptions (id, title, department, requiredSkills, minExperienceYears, text, createdAt)
      VALUES (?, ?, ?, ?, ?, ?, ?)
    `);
    stmt.run(jd.id, jd.title, jd.department, JSON.stringify(jd.requiredSkills), jd.minExperienceYears, jd.text, jd.createdAt);
  },

  getAllJobDescriptions(): JobDescription[] {
    const rows = db.prepare('SELECT * FROM job_descriptions ORDER BY createdAt DESC').all() as any[];
    return rows.map(row => ({
      ...row,
      requiredSkills: JSON.parse(row.requiredSkills)
    }));
  },

  getJobDescriptionById(id: string): JobDescription | null {
    const row = db.prepare('SELECT * FROM job_descriptions WHERE id = ?').get(id) as any;
    if (!row) return null;
    return {
      ...row,
      requiredSkills: JSON.parse(row.requiredSkills)
    };
  },

  // Screening Reports
  saveScreeningReport(report: ScreeningReport) {
    // Delete existing report if exists for same resume + jd
    db.prepare('DELETE FROM screening_reports WHERE resumeId = ? AND jobDescriptionId = ?').run(report.resumeId, report.jobDescriptionId);

    const stmt = db.prepare(`
      INSERT INTO screening_reports (
        id, resumeId, jobDescriptionId, candidateName, jobTitle, matchScore, matchPercentage,
        recommendation, skillAnalysis, experienceFit, educationFit, justification,
        keyStrengths, keyConcerns, shortlisted, screenedAt
      )
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    `);

    stmt.run(
      report.id,
      report.resumeId,
      report.jobDescriptionId,
      report.candidateName,
      report.jobTitle,
      report.matchScore,
      report.matchPercentage,
      report.recommendation,
      JSON.stringify(report.skillAnalysis),
      report.experienceFit,
      report.educationFit,
      report.justification,
      JSON.stringify(report.keyStrengths),
      JSON.stringify(report.keyConcerns),
      report.shortlisted ? 1 : 0,
      report.screenedAt
    );
  },

  getScreeningReports(filters?: { jobDescriptionId?: string; shortlisted?: boolean; minScore?: number }): ScreeningReport[] {
    let query = 'SELECT * FROM screening_reports WHERE 1=1';
    const params: any[] = [];

    if (filters?.jobDescriptionId) {
      query += ' AND jobDescriptionId = ?';
      params.push(filters.jobDescriptionId);
    }
    if (filters?.shortlisted) {
      query += ' AND shortlisted = 1';
    }
    if (filters?.minScore !== undefined) {
      query += ' AND matchScore >= ?';
      params.push(filters.minScore);
    }

    query += ' ORDER BY matchScore DESC, screenedAt DESC';
    const rows = db.prepare(query).all(...params) as any[];

    return rows.map(row => ({
      ...row,
      skillAnalysis: JSON.parse(row.skillAnalysis),
      keyStrengths: JSON.parse(row.keyStrengths),
      keyConcerns: JSON.parse(row.keyConcerns),
      shortlisted: Boolean(row.shortlisted)
    }));
  },

  getScreeningReportByResumeAndJd(resumeId: string, jdId: string): ScreeningReport | null {
    const row = db.prepare('SELECT * FROM screening_reports WHERE resumeId = ? AND jobDescriptionId = ?').get(resumeId, jdId) as any;
    if (!row) return null;
    return {
      ...row,
      skillAnalysis: JSON.parse(row.skillAnalysis),
      keyStrengths: JSON.parse(row.keyStrengths),
      keyConcerns: JSON.parse(row.keyConcerns),
      shortlisted: Boolean(row.shortlisted)
    };
  },

  toggleShortlist(reportId: string, shortlisted: boolean) {
    db.prepare('UPDATE screening_reports SET shortlisted = ? WHERE id = ?').run(shortlisted ? 1 : 0, reportId);
  },

  getAnalytics(): any {
    const totalCandidates = (db.prepare('SELECT count(*) as c FROM resumes').get() as any).c;
    const totalScreened = (db.prepare('SELECT count(*) as c FROM screening_reports').get() as any).c;
    const shortlistedCount = (db.prepare('SELECT count(*) as c FROM screening_reports WHERE shortlisted = 1').get() as any).c;
    const avgObj = db.prepare('SELECT avg(matchScore) as avgScore FROM screening_reports').get() as any;
    const averageScore = avgObj.avgScore ? Number(avgObj.avgScore.toFixed(1)) : 0;

    // Top skills aggregate
    const allResumes = dbQueries.getAllResumes();
    const skillCounts: Record<string, number> = {};
    for (const r of allResumes) {
      for (const s of r.skills) {
        const cleanSkill = s.trim();
        if (cleanSkill) {
          skillCounts[cleanSkill] = (skillCounts[cleanSkill] || 0) + 1;
        }
      }
    }

    const topSkillsFound = Object.entries(skillCounts)
      .map(([skill, count]) => ({ skill, count }))
      .sort((a, b) => b.count - a.count)
      .slice(0, 10);

    return {
      totalCandidates,
      totalScreened,
      shortlistedCount,
      averageScore,
      topSkillsFound
    };
  }
};
