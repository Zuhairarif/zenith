
import React from 'react';
import { Task, Priority } from '../types';

interface Props {
  tasks: Task[];
  onToggle: (id: string) => void;
  onPlayTask: (id: string) => void;
  viewMode?: string;
  projectName?: string;
}

const TaskListView: React.FC<Props> = ({ tasks, onToggle, onPlayTask, viewMode, projectName }) => {
  const sortedTasks = [...tasks].sort((a, b) => {
    if (viewMode === 'upcoming') {
      return (a.dueDate || 0) - (b.dueDate || 0);
    }
    return (a.priority || 4) - (b.priority || 4);
  });

  const getPriorityColor = (p: Priority) => {
    switch (p) {
      case 1: return 'border-red-500 text-red-500';
      case 2: return 'border-amber-500 text-amber-500';
      case 3: return 'border-blue-500 text-blue-500';
      default: return 'border-zinc-700 text-zinc-500';
    }
  };

  return (
    <div className="max-w-4xl mx-auto space-y-12 pb-24 py-8 px-6 animate-in fade-in">
      <div className="flex justify-between items-end border-b border-zinc-900 pb-8">
        <div>
          <h1 className="text-4xl font-black tracking-tighter uppercase">{projectName || viewMode?.replace('_', ' ')}</h1>
          <p className="text-[10px] font-mono text-zinc-500 uppercase tracking-widest mt-2">Active Perimeter Units: {tasks.length}</p>
        </div>
      </div>

      <div className="space-y-1">
        {tasks.length === 0 ? (
          <div className="h-64 flex flex-col items-center justify-center border border-dashed border-zinc-900 rounded-3xl opacity-20">
            <p className="font-black text-[10px] uppercase tracking-widest">Zone Clear</p>
          </div>
        ) : (
          sortedTasks.map(task => (
            <div 
              key={task.id} 
              className={`group flex items-center gap-4 p-4 rounded-xl transition-all border border-transparent ${
                task.isCompleted ? 'opacity-40 grayscale' : 'hover:bg-zinc-900/50 hover:border-zinc-800'
              }`}
            >
              <button 
                onClick={() => onToggle(task.id)}
                className={`w-5 h-5 rounded-full border-2 flex items-center justify-center transition-all ${getPriorityColor(task.priority)} ${task.isCompleted ? 'bg-current' : 'hover:scale-110'}`}
              >
                {task.isCompleted && <span className="text-[10px] text-black font-black">✓</span>}
              </button>

              <div className="flex-1 min-w-0">
                <h4 className={`font-bold text-sm tracking-tight truncate ${task.isCompleted ? 'line-through text-zinc-600' : 'text-zinc-100'}`}>
                  {task.title}
                </h4>
                <div className="flex items-center gap-3 mt-1">
                  {task.alignmentScore > 0 && <span className="text-[8px] font-black text-emerald-500/60 uppercase">SYNC {task.alignmentScore}%</span>}
                  {task.timeSpent && <span className="text-[8px] font-black text-zinc-600 uppercase">TIME: {Math.floor(task.timeSpent / 60)}M</span>}
                </div>
              </div>

              <div className="flex items-center gap-4 opacity-0 group-hover:opacity-100 transition-opacity">
                 {!task.isCompleted && (
                   <button 
                     onClick={() => onPlayTask(task.id)}
                     className="p-2 rounded-full bg-white/5 hover:bg-white/20 transition-all text-xs text-white"
                   >
                     ▶
                   </button>
                 )}
                 <button className="text-[9px] font-black uppercase text-zinc-600 hover:text-white">Edit</button>
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );
};

export default TaskListView;
