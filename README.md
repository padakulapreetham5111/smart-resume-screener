# 🚀 Smart Resume Screener

An AI-powered recruitment platform that intelligently parses PDF and Text resumes, extracts structured candidate data (skills, experience, education), evaluates candidate fit against job descriptions using **Google Gemini LLM**, and displays ranked shortlisted candidates in a modern interactive dashboard.

---

## 🌟 Key Features

- 📄 **Multi-Format Resume Parsing**: Supports PDF (`.pdf`) and Text (`.txt`) resume uploads. Extracts Candidate Name, Email, Phone, Skills array, Experience Years, Education, and Work History.
- 🤖 **LLM Semantic Fit Evaluation**: Evaluates candidates on a **1–10 match rating** scale with 0-100% fit score, detailed skill gap analysis (Matched, Missing, Bonus Skills), experience/degree fit, and concise executive justification.
- 🔑 **Dual Execution Modes (Keyless & Gemini API)**: Integrated with Google Gemini API (`@google/generative-ai`) with automatic fallback to a deterministic local LLM engine when no API key is set—allowing instant out-of-the-box evaluation without setup hurdles.
- 💼 **Job Description Management**: Switch between pre-loaded job roles (Senior Full Stack Engineer, Lead Data Scientist, DevOps Lead) or add custom Job Descriptions dynamically.
- 📊 **Shortlisting & Filtering**: Filter candidates by minimum match score, search by skill/name, and toggle shortlist stars with real-time feedback.
- 🗄️ **Persistent Storage**: Zero-config SQLite database (`screener.db`) ensuring resumes, job roles, and screening reports persist across server restarts.
- 🎨 **Modern Glassmorphism UI**: Built with React, TailwindCSS, Lucide Icons, and smooth animations.

---

## 🏗️ System Architecture

```mermaid
graph TD
    User([User / Recruiter]) -->|Upload PDF/TXT Resumes| Frontend[React + Vite Dashboard]
    User -->|Select / Create Job Description| Frontend
    
    subgraph Backend [Node.js Express Backend]
        API[Express REST API]
        Parser[Resume Text & Entity Parser]
        LLMEngine[LLM Match Engine]
        DB[(SQLite Database)]
    end

    Frontend -->|POST /api/resumes/upload| API
    API --> Parser
    Parser --> DB

    Frontend -->|POST /api/screen| API
    API --> LLMEngine
    
    LLMEngine -->|GEMINI_API_KEY Available| GeminiAPI[Google Gemini API]
    LLMEngine -->|No Key / Fallback| LocalMockEngine[Deterministic Local LLM Engine]

    GeminiAPI -->|Structured JSON Output| API
    LocalMockEngine -->|Calculated Score & Justification| API
    API -->|Save Reports| DB
    API -->|Return Ranked Results| Frontend
```

---

## 🎯 LLM Prompt Engineering & System Guidance

The core evaluation logic utilizes a structured LLM prompt designed to enforce rigorous, unbiased recruitment criteria.

### Prompt Template Used (`backend/src/llm.ts`):

```text
You are an expert AI Technical Recruiter.
Evaluate the following candidate's resume against the target job description.

--- JOB DESCRIPTION ---
Title: {jobTitle}
Department: {department}
Required Skills: {requiredSkills}
Minimum Experience Required: {minExperienceYears} years
Full Text:
{jobDescriptionText}

--- CANDIDATE RESUME ---
Candidate Name: {candidateName}
Email: {email}
Parsed Skills: {skillsList}
Estimated Experience Years: {experienceYears}
Full Text:
{rawResumeText}

--- INSTRUCTIONS ---
Compare the candidate's skills, work experience, and background against the job description.
Compute fit rating on a 1-10 scale with clear justification.

Respond STRICTLY with valid JSON in the exact structure below (no markdown wrappers, no code blocks):
{
  "matchScore": 8.5,
  "matchPercentage": 85,
  "recommendation": "Strong Hire" | "Interview" | "Reconsider" | "Reject",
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
```

---

## 🛠️ Tech Stack & Directory Structure

- **Backend**: Node.js, Express, TypeScript, SQLite (`better-sqlite3`), `pdf-parse`, Multer, `@google/generative-ai`
- **Frontend**: React 18, Vite, TypeScript, TailwindCSS, Lucide Icons, Canvas Confetti
- **Sample Data**: 4 pre-packaged realistic resumes located in `sample_resumes/`

```
smart-resume-screener/
├── backend/
│   ├── src/
│   │   ├── server.ts       # Express routes & REST API
│   │   ├── db.ts           # SQLite database schema & queries
│   │   ├── parser.ts       # PDF/TXT resume text extraction
│   │   ├── llm.ts          # Gemini API & local LLM engine
│   │   └── types.ts        # Shared TypeScript interfaces
│   ├── .env.example
│   └── package.json
├── frontend/
│   ├── src/
│   │   ├── App.tsx         # Dashboard orchestrator
│   │   ├── components/     # React UI components
│   │   └── index.css       # Design tokens & glassmorphism
│   ├── index.html
│   └── package.json
├── sample_resumes/         # Pre-built sample PDF/TXT resumes
│   ├── john_doe_fullstack.txt
│   ├── jane_smith_data_scientist.txt
│   ├── alex_chen_frontend.txt
│   └── sarah_connor_devops.txt
├── package.json            # Monorepo root scripts
├── .gitignore              # Clean submission filters
└── README.md
```

---

## 💻 Quick Start & Installation

### Prerequisites
- Node.js (v18 or higher)
- npm (v9 or higher)

### 1. Installation
Clone the repository and install all dependencies:
```bash
# Install dependencies for both backend and frontend
npm run setup
```

### 2. Configure Environment (Optional)
Create `.env` file in `backend/`:
```bash
cp backend/.env.example backend/.env
```
*(Optionally add your `GEMINI_API_KEY`. If left blank, the app uses its built-in local LLM engine!)*

### 3. Build & Run
```bash
# Build both frontend and backend
npm run build

# Start production server
npm start
```
Open **`http://localhost:5001`** in your web browser.

---

## 📡 API Endpoints Summary

| Method | Endpoint | Description |
| :--- | :--- | :--- |
| `GET` | `/api/health` | System health check & active LLM engine status |
| `GET` | `/api/job-descriptions` | Retrieve all job descriptions |
| `POST` | `/api/job-descriptions` | Create custom job description |
| `POST` | `/api/resumes/upload` | Upload `.pdf` or `.txt` resumes |
| `GET` | `/api/resumes` | Get all parsed resumes |
| `POST` | `/api/screen` | Execute AI candidate evaluation for selected JD |
| `GET` | `/api/screening-reports` | Retrieve screening reports with filters |
| `PATCH` | `/api/screening-reports/:id/shortlist` | Toggle shortlist star for candidate |
| `POST` | `/api/seed-samples` | Automatically seed pre-built sample resumes |

---

## 📹 2–3 Minute Demo Video Script & Walkthrough Guide

Use this walkthrough guide to record your 2-3 minute demo video:

1. **Introduction (0:00 - 0:30)**
   - Welcome the viewer. Introduce the **Smart Resume Screener** as an end-to-end recruitment platform that automates resume parsing and semantic candidate-to-job fit scoring using Gemini LLM.
2. **Dashboard Overview & Preset Roles (0:30 - 1:00)**
   - Highlight the Stats Banner and the Target Job Description selector.
   - Show the pre-configured job roles (Senior Full Stack Engineer, Lead Data Scientist, DevOps Lead).
3. **Resume Ingestion & 1-Click Seeding (1:00 - 1:30)**
   - Demonstrate dragging and dropping a PDF/TXT resume or clicking **"Load 4 Pre-built Sample Resumes"**.
   - Show parsed candidate cards appearing instantly with extracted key skills and experience years.
4. **AI Screening Execution & Match Breakdown (1:30 - 2:15)**
   - Click **"Run AI Screening"**. Show the screening progress animation.
   - View ranked candidate scores out of 10. Click **"View Full AI Breakdown"** on John Doe or Jane Smith.
   - Walk through the Matched Skills (green), Missing Skills (red), Bonus Skills (purple), Experience Fit analysis, and AI Executive Justification.
5. **Shortlisting & Filtering (2:15 - 3:00)**
   - Demonstrate toggling the **Shortlist Star** on top candidates.
   - Use the **Shortlisted Only** filter and Minimum Score filter to instantly narrow down candidates.
   - Wrap up by emphasizing code structure, clean submission, and zero-config setup.

---

## 📜 License
MIT License
