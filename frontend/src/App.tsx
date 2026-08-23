import { useState, useEffect } from 'react';
import { Navbar } from './components/Navbar';
import { StatsBanner } from './components/StatsBanner';
import { JobSelector } from './components/JobSelector';
import { UploadZone } from './components/UploadZone';
import { CandidateCard } from './components/CandidateCard';
import { CandidateDetailModal } from './components/CandidateDetailModal';
import type { Candidate, JobDescription, ScreeningReport, Analytics } from './types';
import { Search, Star, Sparkles } from 'lucide-react';
import confetti from 'canvas-confetti';

const API_BASE = '/api';

export function App() {
  const [llmProvider, setLlmProvider] = useState('Local Engine');
  const [candidates, setCandidates] = useState<Candidate[]>([]);
  const [jobDescriptions, setJobDescriptions] = useState<JobDescription[]>([]);
  const [selectedJd, setSelectedJd] = useState<JobDescription | null>(null);
  const [screeningReports, setScreeningReports] = useState<ScreeningReport[]>([]);
  const [analytics, setAnalytics] = useState<Analytics>({
    totalCandidates: 0,
    totalScreened: 0,
    shortlistedCount: 0,
    averageScore: 0,
    topSkillsFound: []
  });

  const [isScreening, setIsScreening] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [filterShortlistedOnly, setFilterShortlistedOnly] = useState(false);
  const [minScoreFilter, setMinScoreFilter] = useState(0);

  const [activeModalCandidate, setActiveModalCandidate] = useState<{
    candidate: Candidate;
    report?: ScreeningReport;
  } | null>(null);

  // Initial Data Fetch
  useEffect(() => {
    fetchInitialData();
  }, []);

  const fetchInitialData = async () => {
    try {
      // Health check
      const healthRes = await fetch(`${API_BASE}/health`);
      if (healthRes.ok) {
        const hData = await healthRes.json();
        setLlmProvider(hData.llmProvider);
      }

      // JDs
      const jdRes = await fetch(`${API_BASE}/job-descriptions`);
      if (jdRes.ok) {
        const jds = await jdRes.json();
        setJobDescriptions(jds);
        if (jds.length > 0 && !selectedJd) {
          setSelectedJd(jds[0]);
        }
      }

      // Resumes
      await reloadResumes();

      // Reports
      await reloadReports();

      // Analytics
      await reloadAnalytics();
    } catch (err) {
      console.error('Data loading error:', err);
    }
  };

  const reloadResumes = async () => {
    const res = await fetch(`${API_BASE}/resumes`);
    if (res.ok) {
      const data = await res.json();
      setCandidates(data);
    }
  };

  const reloadReports = async (jdId?: string) => {
    const targetJd = jdId || selectedJd?.id;
    const url = targetJd ? `${API_BASE}/screening-reports?jobDescriptionId=${targetJd}` : `${API_BASE}/screening-reports`;
    const res = await fetch(url);
    if (res.ok) {
      const data = await res.json();
      setScreeningReports(data);
    }
  };

  const reloadAnalytics = async () => {
    const res = await fetch(`${API_BASE}/analytics`);
    if (res.ok) {
      const data = await res.json();
      setAnalytics(data);
    }
  };

  // Switch JD
  const handleSelectJd = (jd: JobDescription) => {
    setSelectedJd(jd);
    reloadReports(jd.id);
  };

  // Add Custom JD
  const handleCreateJd = async (newJd: Partial<JobDescription>) => {
    const res = await fetch(`${API_BASE}/job-descriptions`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(newJd)
    });
    if (res.ok) {
      const created = await res.json();
      setJobDescriptions(prev => [created, ...prev]);
      setSelectedJd(created);
      reloadReports(created.id);
    }
  };

  // Upload Files
  const handleUploadFiles = async (files: FileList) => {
    const formData = new FormData();
    for (let i = 0; i < files.length; i++) {
      formData.append('resumes', files[i]);
    }

    const res = await fetch(`${API_BASE}/resumes/upload`, {
      method: 'POST',
      body: formData
    });

    if (res.ok) {
      await reloadResumes();
      await reloadAnalytics();
    }
  };

  // Seed Sample Resumes
  const handleSeedSamples = async () => {
    const res = await fetch(`${API_BASE}/seed-samples`, { method: 'POST' });
    if (res.ok) {
      await reloadResumes();
      await reloadAnalytics();
    }
  };

  // Run AI Screening
  const handleScreenAll = async () => {
    if (!selectedJd) return;
    setIsScreening(true);

    try {
      const res = await fetch(`${API_BASE}/screen`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          jobDescriptionId: selectedJd.id
        })
      });

      if (res.ok) {
        await reloadReports(selectedJd.id);
        await reloadAnalytics();

        confetti({
          particleCount: 80,
          spread: 70,
          origin: { y: 0.6 }
        });
      }
    } catch (err) {
      console.error('Screening error:', err);
    } finally {
      setIsScreening(false);
    }
  };

  // Toggle Shortlist
  const handleToggleShortlist = async (reportId: string, current: boolean) => {
    const res = await fetch(`${API_BASE}/screening-reports/${reportId}/shortlist`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ shortlisted: !current })
    });

    if (res.ok) {
      setScreeningReports(prev =>
        prev.map(r => (r.id === reportId ? { ...r, shortlisted: !current } : r))
      );
      if (!current) {
        confetti({
          particleCount: 40,
          spread: 50,
          origin: { y: 0.7 }
        });
      }
      reloadAnalytics();
    }
  };

  // Delete Resume
  const handleDeleteResume = async (id: string) => {
    const res = await fetch(`${API_BASE}/resumes/${id}`, { method: 'DELETE' });
    if (res.ok) {
      setCandidates(prev => prev.filter(c => c.id !== id));
      setScreeningReports(prev => prev.filter(r => r.resumeId !== id));
      reloadAnalytics();
    }
  };

  // Map candidates to their report for the current selected JD
  const candidateWithReports = candidates.map(c => {
    const rep = screeningReports.find(r => r.resumeId === c.id);
    return { candidate: c, report: rep };
  });

  // Filtering
  const filteredCandidates = candidateWithReports.filter(({ candidate, report }) => {
    const matchesSearch =
      candidate.candidateName.toLowerCase().includes(searchQuery.toLowerCase()) ||
      candidate.skills.some(s => s.toLowerCase().includes(searchQuery.toLowerCase()));

    const matchesShortlist = filterShortlistedOnly ? (report?.shortlisted ?? false) : true;
    const matchesScore = report ? report.matchScore >= minScoreFilter : (minScoreFilter === 0);

    return matchesSearch && matchesShortlist && matchesScore;
  });

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 flex flex-col">
      <Navbar llmProvider={llmProvider} totalCandidates={candidates.length} />

      <main className="flex-1 max-w-7xl w-full mx-auto px-6 py-8">
        
        {/* Banner Stats */}
        <StatsBanner analytics={analytics} />

        {/* Job Description Selector */}
        <JobSelector
          jobDescriptions={jobDescriptions}
          selectedJd={selectedJd}
          onSelectJd={handleSelectJd}
          onCreateJd={handleCreateJd}
        />

        {/* Upload & Action Zone */}
        <UploadZone
          onUploadFiles={handleUploadFiles}
          onSeedSamples={handleSeedSamples}
          onScreenAll={handleScreenAll}
          candidateCount={candidates.length}
          isScreening={isScreening}
        />

        {/* Filter Controls Bar */}
        <div className="flex flex-col sm:flex-row items-center justify-between gap-4 mb-6">
          <div className="relative w-full sm:w-80">
            <Search className="absolute left-3.5 top-3 h-4 w-4 text-slate-400 pointer-events-none" />
            <input
              type="text"
              placeholder="Search by candidate name or skill..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full bg-slate-900 border border-slate-800 rounded-xl pl-10 pr-4 py-2.5 text-xs text-white placeholder-slate-500 focus:outline-none focus:border-indigo-500 transition"
            />
          </div>

          <div className="flex flex-wrap items-center gap-3 w-full sm:w-auto justify-end">
            <button
              onClick={() => setFilterShortlistedOnly(!filterShortlistedOnly)}
              className={`px-3.5 py-2 rounded-xl text-xs font-semibold flex items-center gap-1.5 border transition ${
                filterShortlistedOnly
                  ? 'bg-amber-500/20 text-amber-300 border-amber-500/40'
                  : 'bg-slate-900 text-slate-400 border-slate-800 hover:text-white'
              }`}
            >
              <Star className={`h-3.5 w-3.5 ${filterShortlistedOnly ? 'fill-amber-400 text-amber-400' : ''}`} />
              Shortlisted Only ({screeningReports.filter(r => r.shortlisted).length})
            </button>

            <select
              value={minScoreFilter}
              onChange={(e) => setMinScoreFilter(Number(e.target.value))}
              className="bg-slate-900 border border-slate-800 rounded-xl px-3 py-2 text-xs text-slate-300 focus:outline-none focus:border-indigo-500"
            >
              <option value={0}>All Scores (0+)</option>
              <option value={8}>Strong Fit (8.0+ / 10)</option>
              <option value={6.5}>Interview Fit (6.5+ / 10)</option>
              <option value={5}>Potential Fit (5.0+ / 10)</option>
            </select>
          </div>
        </div>

        {/* Candidate Cards Grid */}
        {filteredCandidates.length > 0 ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {filteredCandidates.map(({ candidate, report }) => (
              <CandidateCard
                key={candidate.id}
                candidate={candidate}
                report={report}
                onViewDetail={(c, r) => setActiveModalCandidate({ candidate: c, report: r })}
                onToggleShortlist={handleToggleShortlist}
                onDeleteResume={handleDeleteResume}
              />
            ))}
          </div>
        ) : (
          <div className="glass-panel p-12 text-center my-8">
            <Sparkles className="h-10 w-10 text-slate-600 mx-auto mb-3" />
            <h3 className="text-base font-bold text-slate-300">No candidates match your current filter</h3>
            <p className="text-xs text-slate-500 mt-1">Upload resumes or click "Load 4 Pre-built Sample Resumes" above to get started instantly.</p>
          </div>
        )}
      </main>

      {/* Candidate Detail Modal */}
      {activeModalCandidate && (
        <CandidateDetailModal
          candidate={activeModalCandidate.candidate}
          report={activeModalCandidate.report}
          onClose={() => setActiveModalCandidate(null)}
          onToggleShortlist={handleToggleShortlist}
        />
      )}
    </div>
  );
}
