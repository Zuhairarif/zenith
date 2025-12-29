
import React, { useMemo } from 'react';
import { FlowEntry, Task } from '../types';

interface Props {
  history: FlowEntry[];
  tasks: Task[];
}

const FlowHistory: React.FC<Props> = ({ history, tasks }) => {
  const taskTotals = useMemo(() => {
    const totals: Record<string, { title: string, duration: number }> = {};
    history.forEach(entry => {
      if (!totals[entry.taskId]) totals[entry.taskId] = { title: entry.taskTitle, duration: 0 };
      totals[entry.taskId].duration += entry.duration;
    });
    return Object.values(totals).sort((a, b) => b.duration - a.duration);
  }, [history]);

  const formatDuration = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const hrs = Math.floor(mins / 60);
    if (hrs > 0) return `${hrs}h ${mins % 60}m`;
    return `${mins}m ${seconds % 60}s`;
  };

  return (
    <div className="max-w-5xl mx-auto py-12 px-6 space-y-12 animate-in fade-in">
      <header>
        <h1 className="text-4xl font-black tracking-tighter uppercase">Flow Database</h1>
        <p className="text-[10px] font-mono text-zinc-500 uppercase tracking-widest mt-2">Historical Cognitive Energy Expenditure Logs</p>
      </header>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        <div className="lg:col-span-2 space-y-6">
           <div className="bg-zinc-950 border border-zinc-900 rounded-3xl overflow-hidden shadow-2xl">
              <div className="p-6 border-b border-zinc-900 bg-zinc-900/20">
                 <h3 className="text-[10px] font-black uppercase tracking-widest text-zinc-500">Recent Session Log</h3>
              </div>
              <div className="overflow-x-auto">
                 <table className="w-full text-left text-xs">
                    <thead>
                       <tr className="text-zinc-600 border-b border-zinc-900">
                          <th className="px-6 py-4 font-black uppercase tracking-widest">Time</th>
                          <th className="px-6 py-4 font-black uppercase tracking-widest">Unit Title</th>
                          <th className="px-6 py-4 font-black uppercase tracking-widest">Duration</th>
                          <th className="px-6 py-4 font-black uppercase tracking-widest">Mode</th>
                       </tr>
                    </thead>
                    <tbody className="divide-y divide-zinc-900">
                       {history.map(entry => (
                         <tr key={entry.id} className="hover:bg-white/5 transition-all">
                            <td className="px-6 py-4 text-zinc-500 font-mono">{new Date(entry.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</td>
                            <td className="px-6 py-4 font-bold text-zinc-100">{entry.taskTitle}</td>
                            <td className="px-6 py-4 font-mono">{formatDuration(entry.duration)}</td>
                            <td className={`px-6 py-4 font-black uppercase text-[9px] tracking-widest ${entry.mode === 'work' ? 'text-blue-500' : 'text-emerald-500'}`}>{entry.mode}</td>
                         </tr>
                       ))}
                       {history.length === 0 && (
                         <tr>
                            <td colSpan={4} className="px-6 py-20 text-center opacity-20 italic">No historical data available. Engage engine to start logs.</td>
                         </tr>
                       )}
                    </tbody>
                 </table>
              </div>
           </div>
        </div>

        <div className="space-y-6">
           <div className="bg-zinc-950 border border-zinc-900 rounded-3xl p-8 shadow-2xl space-y-6">
              <h3 className="text-[10px] font-black uppercase tracking-widest text-zinc-500">Unit Distribution</h3>
              <div className="space-y-4">
                 {taskTotals.map(item => (
                   <div key={item.title} className="space-y-2">
                      <div className="flex justify-between text-[11px] font-bold">
                         <span className="truncate max-w-[150px] uppercase">{item.title}</span>
                         <span className="text-zinc-500">{formatDuration(item.duration)}</span>
                      </div>
                      <div className="w-full h-1 bg-zinc-900 rounded-full overflow-hidden">
                         <div className="h-full bg-white transition-all" style={{ width: `${Math.min(100, (item.duration / (taskTotals[0].duration || 1)) * 100)}%` }} />
                      </div>
                   </div>
                 ))}
                 {taskTotals.length === 0 && <p className="text-[10px] opacity-20 text-center italic py-10">Data awaiting population...</p>}
              </div>
           </div>

           <div className="p-6 rounded-3xl bg-zinc-900/30 border border-zinc-800 text-[10px] text-zinc-500 leading-relaxed font-mono">
              <p className="uppercase"><span className="text-white font-black">ANALYTICS_NOTE:</span> Patterns in your distribution suggest high affinity for single-unit deep work sessions.</p>
           </div>
        </div>
      </div>
    </div>
  );
};

export default FlowHistory;
