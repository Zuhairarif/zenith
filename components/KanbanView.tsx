
import React from 'react';
import { Task, Section, Priority } from '../types';

interface Props {
  tasks: Task[];
  sections: Section[];
  onPlayTask: (id: string) => void;
}

const KanbanView: React.FC<Props> = ({ tasks, sections, onPlayTask }) => {
  const getPriorityColor = (p: Priority) => {
    switch (p) {
      case 1: return 'bg-red-500';
      case 2: return 'bg-amber-500';
      case 3: return 'bg-blue-500';
      default: return 'bg-zinc-700';
    }
  };

  const getTasksBySection = (sectionId: string) => {
    return tasks.filter(t => t.sectionId === sectionId || (!t.sectionId && sectionId === 'unassigned'));
  };

  const allSections = sections.length > 0 
    ? sections 
    : [{ id: 'unassigned', title: 'To Do', projectId: '', orderIndex: 0 }];

  return (
    <div className="flex gap-6 h-full overflow-x-auto pb-8 custom-scrollbar px-6 py-8">
      {allSections.map(section => (
        <div key={section.id} className="w-80 flex-shrink-0 flex flex-col gap-4">
          <div className="flex items-center justify-between px-2">
            <h3 className="text-sm font-bold text-zinc-100 flex items-center gap-2">
              {section.title}
              <span className="text-[10px] font-mono text-zinc-600 bg-zinc-900 px-1.5 py-0.5 rounded">
                {getTasksBySection(section.id).length}
              </span>
            </h3>
            <button className="text-zinc-600 hover:text-white transition-colors text-xs font-black uppercase tracking-widest">Options</button>
          </div>

          <div className="flex-1 bg-zinc-950/40 border border-zinc-900/50 rounded-2xl p-3 space-y-3 min-h-[400px]">
            {getTasksBySection(section.id).map(task => (
              <div 
                key={task.id} 
                className={`bg-zinc-900/80 border border-zinc-800 p-4 rounded-xl shadow-sm hover:border-zinc-700 transition-all cursor-grab group active:cursor-grabbing ${task.isCompleted ? 'opacity-50 grayscale' : ''}`}
              >
                <div className="flex justify-between items-start mb-2">
                  <div className={`w-6 h-1 rounded-full ${getPriorityColor(task.priority)}`} />
                  <div className="flex items-center gap-2">
                    {!task.isCompleted && (
                      <button 
                        onClick={(e) => { e.stopPropagation(); onPlayTask(task.id); }}
                        className="opacity-0 group-hover:opacity-100 p-1 rounded-full bg-white/5 hover:bg-white/20 transition-all text-[8px]"
                        title="Focus Engine"
                      >
                        ▶
                      </button>
                    )}
                    {task.dueTime && <span className="text-[9px] font-bold text-zinc-600 uppercase">{task.dueTime}</span>}
                  </div>
                </div>
                <h4 className={`text-xs font-bold text-zinc-100 leading-snug ${task.isCompleted ? 'line-through' : ''}`}>{task.title}</h4>
                {task.description && <p className="text-[10px] text-zinc-500 mt-2 line-clamp-2">{task.description}</p>}
                
                <div className="flex items-center justify-between mt-4">
                  <div className="flex items-center gap-2 flex-wrap">
                    {task.labels.map(l => (
                      <span key={l} className="text-[8px] font-black text-zinc-500 uppercase tracking-widest bg-zinc-950 px-1.5 py-0.5 rounded border border-zinc-900">
                        #{l}
                      </span>
                    ))}
                  </div>
                  {task.alignmentScore > 0 && (
                    <span className="text-[8px] font-black text-emerald-500 uppercase opacity-60">SYNC {task.alignmentScore}%</span>
                  )}
                </div>
              </div>
            ))}
            
            <button className="w-full py-3 border border-dashed border-zinc-900 rounded-xl text-[10px] font-bold text-zinc-700 uppercase tracking-widest hover:border-zinc-700 hover:text-zinc-500 transition-all">
              + New Unit
            </button>
          </div>
        </div>
      ))}
    </div>
  );
};

export default KanbanView;
