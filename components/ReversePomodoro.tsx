
import React from 'react';
import { Task, TimerState } from '../types';

interface PomodoroProps {
  timer: TimerState;
  tasks: Task[];
  onToggle: () => void;
  onReset: () => void;
  onSelectTask: (id: string) => void;
}

const ReversePomodoro: React.FC<PomodoroProps> = ({ timer, tasks, onToggle, onReset, onSelectTask }) => {
  const formatTime = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins}:${secs.toString().padStart(2, '0')}`;
  };

  const stalledTasks = tasks.filter(t => t.delayedDays >= 1 && !t.isCompleted);

  return (
    <div className="p-8 max-w-4xl mx-auto space-y-12 py-16">
      <div className="flex flex-col items-center text-center space-y-2">
        <h1 className="text-4xl font-black tracking-tighter uppercase">Reverse Flow Engine</h1>
        <p className="text-muted-foreground text-xs font-mono uppercase tracking-widest opacity-60">
          STALL_BREAK_LOGIC: 5M_WORK / 20M_REST
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 items-center">
        <div className="rounded-3xl border border-zinc-800 bg-zinc-950 p-12 flex flex-col items-center justify-center space-y-8 shadow-2xl relative overflow-hidden">
          <div className={`absolute inset-0 opacity-10 ${timer.mode === 'work' ? 'bg-blue-500' : 'bg-emerald-500'}`} />
          
          <div className="flex flex-col items-center space-y-2 relative z-10">
             <span className={`text-[10px] font-black uppercase tracking-[0.3em] ${timer.mode === 'work' ? 'text-blue-500' : 'text-emerald-500'}`}>
               {timer.mode} MODE ACTIVE
             </span>
             <h2 className="text-8xl font-black tracking-tighter tabular-nums">{formatTime(timer.timeLeft)}</h2>
          </div>
          
          <div className="flex gap-4 relative z-10">
             <button
               onClick={onToggle}
               className={`h-12 px-10 rounded-xl text-xs font-black uppercase tracking-widest transition-all shadow-lg ${
                 timer.isActive 
                   ? 'bg-zinc-800 text-white' 
                   : 'bg-white text-black hover:scale-105 active:scale-95'
               }`}
             >
               {timer.isActive ? 'SUSPEND' : 'ENGAGE ENGINE'}
             </button>
             <button
               onClick={onReset}
               className="h-12 px-6 rounded-xl border border-zinc-800 bg-zinc-950 text-xs font-black uppercase tracking-widest hover:bg-zinc-900"
             >
               RESET
             </button>
          </div>
        </div>

        <div className="space-y-6">
          <div className="rounded-2xl border border-zinc-800 bg-zinc-900/50 p-6 shadow-sm">
            <h3 className="text-[10px] font-black uppercase text-zinc-500 tracking-widest mb-4">Stalled Objective Units</h3>
            <div className="space-y-2 max-h-72 overflow-y-auto pr-2 custom-scrollbar">
              {stalledTasks.length === 0 ? (
                <div className="text-center py-8 opacity-30 italic text-[10px] uppercase font-bold">No stalled units detected in perimeter.</div>
              ) : (
                stalledTasks.map(task => (
                  <button
                    key={task.id}
                    onClick={() => onSelectTask(task.id)}
                    className={`w-full text-left p-4 rounded-xl border text-[11px] transition-all font-bold ${
                      timer.currentTaskId === task.id 
                      ? 'border-white bg-white text-black' 
                      : 'border-zinc-800 bg-zinc-950 hover:border-zinc-600'
                    }`}
                  >
                    <div className="flex justify-between">
                      <span className="truncate pr-4 uppercase tracking-tight">{task.title}</span>
                      <span className="text-[8px] opacity-60">DELAYED {task.delayedDays}D</span>
                    </div>
                  </button>
                ))
              )}
            </div>
          </div>
          
          <div className="p-6 rounded-2xl bg-zinc-950 border border-zinc-800 text-[10px] text-zinc-500 leading-relaxed font-mono">
            <p className="uppercase"><span className="text-white font-black">Protocol Reverse-5-20:</span> High-burst cognitive engagement is designed to bypass the procrastination barrier of units stalled for >24 hours.</p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ReversePomodoro;
