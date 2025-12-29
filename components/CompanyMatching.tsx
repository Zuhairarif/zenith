
import React, { useState, useEffect } from 'react';
import { UserPsychology, Project } from '../types';
import { matchUserToProjects } from '../geminiService';

interface Props {
  psychology: UserPsychology;
  availableProjects: Project[];
}

const CompanyMatching: React.FC<Props> = ({ psychology, availableProjects }) => {
  const [matches, setMatches] = useState<any[]>([]);
  const [isLoading, setIsLoading] = useState(false);

  const performMatching = async () => {
    setIsLoading(true);
    try {
      const results = await matchUserToProjects(psychology, availableProjects);
      setMatches(results);
    } catch (e) {
      console.error(e);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    if (psychology.quizCompleted && availableProjects.length > 0) {
      performMatching();
    }
  }, [psychology.quizCompleted]);

  return (
    <div className="max-w-6xl mx-auto py-16 px-6 animate-in fade-in">
      <div className="mb-12">
        <h1 className="text-3xl font-black uppercase tracking-tighter">Vocational Matching</h1>
        <p className="text-zinc-500 text-sm mt-1">Simulating company selection logic based on your Neural Identity Map.</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        <div className="lg:col-span-1">
          <div className="p-8 bg-zinc-950 border border-zinc-900 rounded-3xl sticky top-24">
             <span className="text-[9px] font-black text-emerald-500 uppercase tracking-widest">Current Profile</span>
             <h2 className="text-2xl font-black text-white mt-1 uppercase leading-tight">{psychology.archetype || 'Operator'}</h2>
             <p className="text-xs text-zinc-500 mt-4 leading-relaxed line-clamp-4">{psychology.summary}</p>
             <div className="mt-8 pt-8 border-t border-zinc-900">
                <div className="flex justify-between items-center mb-4">
                   <span className="text-[10px] font-black uppercase text-zinc-600">Sync Status</span>
                   <span className="text-[10px] font-black text-emerald-500">ACTIVE</span>
                </div>
                <button 
                   onClick={performMatching}
                   disabled={isLoading}
                   className="w-full h-10 bg-white text-black text-[10px] font-black uppercase tracking-widest rounded-xl hover:scale-105 transition-all disabled:opacity-50"
                >
                   {isLoading ? 'Processing Neural Fit...' : 'Re-Run Matching'}
                </button>
             </div>
          </div>
        </div>

        <div className="lg:col-span-2 space-y-6">
          {isLoading ? (
            <div className="space-y-4">
              {[1, 2, 3].map(i => (
                <div key={i} className="h-32 bg-zinc-900/50 rounded-2xl animate-pulse" />
              ))}
            </div>
          ) : matches.length > 0 ? (
            matches.map(match => {
              const project = availableProjects.find(p => p.id === match.projectId);
              if (!project) return null;
              return (
                <div key={match.projectId} className="p-8 bg-zinc-950 border border-zinc-800 rounded-3xl hover:border-emerald-500/30 transition-all group">
                  <div className="flex justify-between items-start mb-6">
                    <div>
                       <h3 className="text-xl font-black text-white uppercase group-hover:text-emerald-400 transition-colors">{project.name}</h3>
                       <p className="text-xs text-zinc-500 mt-1 uppercase font-bold tracking-widest">Project ID: {match.projectId}</p>
                    </div>
                    <div className="text-right">
                       <span className="text-3xl font-black text-white">{match.fitScore}%</span>
                       <p className="text-[9px] font-black text-zinc-600 uppercase tracking-widest">Neural Fit Score</p>
                    </div>
                  </div>
                  <div className="p-4 bg-zinc-900/40 rounded-xl border border-zinc-800/50 italic text-sm text-zinc-300 leading-relaxed">
                     "{match.rationale}"
                  </div>
                  <div className="mt-6 flex justify-end">
                     <button className="text-[10px] font-black uppercase text-white px-6 py-2 bg-emerald-600 rounded-lg shadow-xl hover:bg-emerald-500 transition-all">Accept Offer</button>
                  </div>
                </div>
              );
            })
          ) : (
            <div className="h-64 flex flex-col items-center justify-center border-2 border-dashed border-zinc-900 rounded-3xl opacity-20 text-center p-12">
               <p className="font-black text-[10px] uppercase tracking-widest">No Active Matchings Found</p>
               <p className="text-xs mt-2">Ensure your Neural Identity Map is fully calibrated.</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default CompanyMatching;
