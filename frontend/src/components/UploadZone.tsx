import React, { useState } from 'react';
import { UploadCloud, Sparkles, Database, Loader2 } from 'lucide-react';

interface UploadZoneProps {
  onUploadFiles: (files: FileList) => Promise<void>;
  onSeedSamples: () => Promise<void>;
  onScreenAll: () => Promise<void>;
  candidateCount: number;
  isScreening: boolean;
}

export const UploadZone: React.FC<UploadZoneProps> = ({
  onUploadFiles,
  onSeedSamples,
  onScreenAll,
  candidateCount,
  isScreening
}) => {
  const [isUploading, setIsUploading] = useState(false);
  const [isSeeding, setIsSeeding] = useState(false);

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files.length > 0) {
      setIsUploading(true);
      try {
        await onUploadFiles(e.target.files);
      } finally {
        setIsUploading(false);
        e.target.value = '';
      }
    }
  };

  const handleSeedClick = async () => {
    setIsSeeding(true);
    try {
      await onSeedSamples();
    } finally {
      setIsSeeding(false);
    }
  };

  return (
    <div className="glass-panel p-6 mb-8">
      <div className="flex flex-col md:flex-row items-center justify-between gap-6">
        
        {/* Upload Box */}
        <div className="w-full md:w-2/3 border-2 border-dashed border-slate-700/80 hover:border-indigo-500/80 rounded-2xl p-6 text-center bg-slate-900/40 hover:bg-slate-900/60 transition group cursor-pointer relative">
          <input
            type="file"
            multiple
            accept=".pdf,.txt"
            onChange={handleFileChange}
            disabled={isUploading}
            className="absolute inset-0 opacity-0 cursor-pointer w-full h-full z-10"
          />
          
          <div className="flex flex-col items-center justify-center gap-2">
            <div className="p-3 rounded-full bg-indigo-500/10 text-indigo-400 group-hover:scale-110 transition">
              {isUploading ? <Loader2 className="h-6 w-6 animate-spin" /> : <UploadCloud className="h-6 w-6" />}
            </div>
            <div>
              <p className="text-sm font-semibold text-white">
                {isUploading ? 'Parsing uploaded resume(s)...' : 'Click to Upload Resumes or Drag & Drop'}
              </p>
              <p className="text-xs text-slate-400 mt-1">Supports PDF and TXT files (up to 15MB each)</p>
            </div>
          </div>
        </div>

        {/* Quick Actions */}
        <div className="w-full md:w-1/3 flex flex-col gap-3 justify-center">
          <button
            onClick={onScreenAll}
            disabled={isScreening || candidateCount === 0}
            className={`btn-primary justify-center py-3.5 ${isScreening ? 'scanning-active opacity-90' : ''}`}
          >
            {isScreening ? (
              <>
                <Loader2 className="h-5 w-5 animate-spin" />
                Screening Candidates...
              </>
            ) : (
              <>
                <Sparkles className="h-5 w-5" />
                Run AI Screening ({candidateCount})
              </>
            )}
          </button>

          <button
            onClick={handleSeedClick}
            disabled={isSeeding}
            className="btn-secondary justify-center py-2.5 text-xs text-slate-300"
          >
            {isSeeding ? <Loader2 className="h-4 w-4 animate-spin" /> : <Database className="h-4 w-4 text-teal-400" />}
            Load 4 Pre-built Sample Resumes
          </button>
        </div>

      </div>
    </div>
  );
};
