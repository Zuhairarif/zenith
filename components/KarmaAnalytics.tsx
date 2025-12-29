
import React from 'react';
import { KarmaStats } from '../types';

interface Props {
  stats: KarmaStats;
}

const KarmaAnalytics: React.FC<Props> = ({ stats }) => {
  return (
    <div className="max-w-4xl mx-auto space-y-12 py-8">
      <div className="text-center space-y-2">
        <h1 className="text-4xl font-black tracking-tighter text-white">Karma Engine</h1>
        <p className="text-zinc-500 text-sm">Quantifying your operational momentum and reliability.</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="bg-zinc-950 border border-zinc-900 p-8 rounded-3xl text-center space-y-2">
          <div className="text-[10px] font-black text-zinc-600 uppercase tracking-widest">Total Karma</div>
          <div className="text-5xl font-black text-white">{stats.points}</div>
          <div className="text-xs font-bold text-emerald-500">+12% from last week</div>
        </div>

        <div className="bg-zinc-950 border border-zinc-900 p-8 rounded-3xl text-center space-y-2">
          <div className="text-[10px] font-black text-zinc-600 uppercase tracking-widest">Current Level</div>
          <div className="text-5xl font-black text-white">{stats.level}</div>
          <div className="w-full h-1.5 bg-zinc-900 rounded-full mt-4 overflow-hidden">
            <div className="h-full bg-emerald-500" style={{ width: '75%' }} />
          </div>
          <div className="text-[9px] text-zinc-600 font-bold uppercase mt-2">Next level in 450 pts</div>
        </div>

        <div className="bg-zinc-950 border border-zinc-900 p-8 rounded-3xl text-center space-y-2">
          <div className="text-[10px] font-black text-zinc-600 uppercase tracking-widest">Active Streak</div>
          <div className="text-5xl font-black text-emerald-400">{stats.streak}</div>
          <div className="text-xs font-bold text-zinc-500">Days consistent</div>
        </div>
      </div>

      <div className="bg-zinc-950 border border-zinc-900 rounded-3xl p-8">
        <h3 className="text-xs font-black text-zinc-600 uppercase tracking-widest mb-8">Performance History</h3>
        <div className="flex items-end justify-between h-48 gap-2">
          {[40, 60, 45, 90, 100, 70, 85].map((val, i) => (
            <div key={i} className="flex-1 group relative">
              <div 
                className="w-full bg-emerald-500/20 group-hover:bg-emerald-500 transition-all rounded-t-lg border-x border-t border-emerald-500/10"
                style={{ height: `${val}%` }}
              >
                <div className="absolute -top-6 left-1/2 -translate-x-1/2 text-[10px] font-bold text-white opacity-0 group-hover:opacity-100 transition-opacity whitespace-nowrap">
                  {val}% Efficiency
                </div>
              </div>
              <div className="text-[8px] font-bold text-zinc-700 mt-2 uppercase text-center">
                {['M', 'T', 'W', 'T', 'F', 'S', 'S'][i]}
              </div>
            </div>
          ))}
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div className="p-6 bg-zinc-900/40 border border-zinc-800 rounded-3xl">
          <h4 className="text-[10px] font-bold text-zinc-500 uppercase mb-4 tracking-widest">Productivity Insights</h4>
          <p className="text-xs text-zinc-400 leading-relaxed italic">
            "Your peak performance window is 09:00 - 11:30. Completing high-priority (P1) tasks during this window yields 2x Karma points."
          </p>
        </div>
        <div className="p-6 bg-emerald-500/5 border border-emerald-500/10 rounded-3xl flex items-center justify-between">
          <div>
            <h4 className="text-[10px] font-bold text-emerald-500 uppercase tracking-widest">Active Challenge</h4>
            <p className="text-xs text-emerald-300 font-medium mt-1">Perfect Week: Finish all P1s</p>
          </div>
          <div className="text-xs font-black text-emerald-400">+500 PTS</div>
        </div>
      </div>
    </div>
  );
};

export default KarmaAnalytics;
