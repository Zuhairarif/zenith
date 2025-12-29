
import React, { useState } from 'react';
import { Task, EisenhowerCategory, Priority, Subtask } from '../types';

interface DashboardProps {
  tasks: Task[];
  onTaskToggle: (id: string) => void;
  onToggleSubtask: (taskId: string, subtaskId: string) => void;
  onDecompose: (id: string) => void;
  onPlayTask: (id: string) => void;
  onAddTask: (task: Partial<Task>) => void;
}

const Dashboard: React.FC<DashboardProps> = ({ 
  tasks, 
  onTaskToggle, 
  onToggleSubtask, 
  onDecompose, 
  onPlayTask, 
  onAddTask 
}) => {
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [expandedTaskId, setExpandedTaskId] = useState<string | null>(null);
  const [newTask, setNewTask] = useState({ title: '', description: '', priority: Priority.P3, category: EisenhowerCategory.URGENT_IMPORTANT });

  const renderMatrixQuadrant = (category: EisenhowerCategory, mainLabel: string, bgColor: string, textColor: string) => {
    const quadrantTasks = tasks.filter(t => t.category === category);
    
    return (
      <div className={`flex flex-col h-full border-border relative overflow-hidden group shadow-inner ${bgColor}`}>
        <div className="p-6 flex flex-col items-center text-center space-y-1 pointer-events-none select-none">
          <h3 className={`text-lg font-bold tracking-tight ${textColor}`}>{mainLabel}</h3>
          <span className="text-[10px] uppercase font-black opacity-60">Impact Analysis: Active</span>
        </div>
        <div className="flex-1 overflow-y-auto p-4 space-y-2 custom-scrollbar pb-8">
          {quadrantTasks.length > 0 ? (
            quadrantTasks.map(task => {
              const isExpanded = expandedTaskId === task.id;
              return (
                <div 
                  key={task.id} 
                  className={`rounded-lg border border-white/10 bg-black/20 backdrop-blur-sm hover:bg-black/30 transition-all ${isExpanded ? 'ring-1 ring-white/30 mb-4' : ''}`}
                >
                  <div 
                    className="p-3 flex items-start gap-2 cursor-pointer"
                    onClick={() => setExpandedTaskId(isExpanded ? null : task.id)}
                  >
                    <button
                      onClick={(e) => { e.stopPropagation(); onTaskToggle(task.id); }}
                      className={`mt-0.5 w-4 h-4 rounded border flex items-center justify-center transition-colors shrink-0 ${
                        task.isCompleted ? 'bg-white border-white text-black' : 'border-white/20 hover:border-white'
                      }`}
                    >
                      {task.isCompleted && <span className="text-[10px]">✓</span>}
                    </button>
                    
                    <div className="flex-1 overflow-hidden">
                      <h4 className={`text-xs font-semibold truncate ${task.isCompleted ? 'line-through opacity-50' : 'text-white'}`}>
                        {task.title}
                      </h4>
                      <div className="flex items-center gap-2 mt-1">
                        {task.alignmentScore > 0 && (
                          <span className="text-[8px] font-bold text-zinc-500">SYNC {task.alignmentScore}%</span>
                        )}
                        {task.subtasks.length > 0 && (
                          <span className="text-[8px] font-bold text-zinc-500 uppercase">
                            {task.subtasks.filter(s => s.isCompleted).length}/{task.subtasks.length} STEPS
                          </span>
                        )}
                      </div>
                    </div>

                    <div className="flex items-center gap-2">
                       <button 
                         onClick={(e) => { e.stopPropagation(); onPlayTask(task.id); }}
                         className="p-1.5 rounded-full bg-white/5 hover:bg-white/20 transition-colors text-[10px]"
                         title="Engage Focus Engine"
                       >
                         ▶
                       </button>
                       {!task.isCompleted && task.subtasks.length === 0 && (
                         <button 
                           onClick={(e) => { e.stopPropagation(); onDecompose(task.id); }} 
                           className="text-[10px] text-white/40 hover:text-white"
                         >
                           ⚡
                         </button>
                       )}
                    </div>
                  </div>

                  {isExpanded && (
                    <div className="px-3 pb-4 pt-1 space-y-2 border-t border-white/5 animate-in slide-in-from-top-2">
                       {task.description && (
                         <p className="text-[10px] text-zinc-400 leading-relaxed mb-4">{task.description}</p>
                       )}
                       
                       {task.subtasks.map(st => (
                         <div 
                           key={st.id} 
                           className="group/sub flex items-center gap-2 p-2 rounded-md hover:bg-white/5 cursor-pointer"
                           onClick={() => onToggleSubtask(task.id, st.id)}
                         >
                            <div className={`w-3 h-3 rounded-sm border ${st.isCompleted ? 'bg-emerald-500 border-emerald-500' : 'border-zinc-700'}`}>
                              {st.isCompleted && <span className="text-[8px] text-black flex items-center justify-center">✓</span>}
                            </div>
                            <span className={`text-[11px] flex-1 ${st.isCompleted ? 'line-through text-zinc-600' : 'text-zinc-300'}`}>
                              {st.title}
                            </span>
                            <button 
                              onClick={(e) => { e.stopPropagation(); onPlayTask(task.id); }}
                              className="opacity-0 group-hover/sub:opacity-100 text-[8px] text-zinc-500 hover:text-white"
                            >
                              ▶ PLAY
                            </button>
                         </div>
                       ))}

                       {task.subtasks.length === 0 && (
                         <div className="text-[10px] text-zinc-600 italic text-center py-2">
                            No micro-steps generated. Use ⚡ to decompose.
                         </div>
                       )}
                    </div>
                  )}
                </div>
              );
            })
          ) : (
             <div className="h-full flex items-center justify-center opacity-10 italic text-white text-[10px] uppercase tracking-widest font-bold">
               Zero Load
             </div>
          )}
        </div>
      </div>
    );
  };

  const handleAddSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onAddTask({
      ...newTask,
      id: Math.random().toString(36).substr(2, 9),
      isCompleted: false,
      subtasks: [],
      createdAt: Date.now(),
      delayedDays: 0,
      alignmentScore: 0,
      labels: []
    });
    setIsModalOpen(false);
    setNewTask({ title: '', description: '', priority: Priority.P3, category: EisenhowerCategory.URGENT_IMPORTANT });
  };

  return (
    <div className="max-w-7xl mx-auto space-y-8 py-8 px-6 animate-in fade-in">
      <div className="flex justify-between items-end">
        <div>
          <h1 className="text-3xl font-black tracking-tighter uppercase">Zenith Priority Matrix</h1>
          <p className="text-muted-foreground text-xs mt-1 font-mono tracking-widest uppercase opacity-60">Psychological Alignment: Operational</p>
        </div>
        <button
          onClick={() => setIsModalOpen(true)}
          className="inline-flex h-10 items-center justify-center rounded-lg bg-white px-6 py-2 text-xs font-black text-black shadow-lg transition-all hover:scale-105 active:scale-95"
        >
          + NEW OBJECTIVE
        </button>
      </div>

      <div className="relative">
        <div className="grid grid-cols-[40px_1fr_1fr] grid-rows-[40px_1fr_1fr] h-[650px] border border-zinc-900 bg-background rounded-2xl overflow-hidden shadow-2xl">
          <div className="col-start-2 flex items-center justify-center border-b border-r border-zinc-900 font-black text-[10px] text-zinc-600 uppercase tracking-widest bg-zinc-950">Urgent</div>
          <div className="col-start-3 flex items-center justify-center border-b border-zinc-900 font-black text-[10px] text-zinc-600 uppercase tracking-widest bg-zinc-950">Not urgent</div>
          <div className="row-start-2 flex items-center justify-center border-r border-b border-zinc-900 font-black text-[10px] text-zinc-600 uppercase tracking-widest bg-zinc-950 [writing-mode:vertical-lr] rotate-180">Important</div>
          <div className="row-start-3 flex items-center justify-center border-r border-zinc-900 font-black text-[10px] text-zinc-600 uppercase tracking-widest bg-zinc-950 [writing-mode:vertical-lr] rotate-180">Not important</div>

          <div className="row-start-2 col-start-2 border-r border-b border-zinc-900">
            {renderMatrixQuadrant(EisenhowerCategory.URGENT_IMPORTANT, "EXECUTE", "bg-[#162a22]", "text-emerald-400")}
          </div>
          <div className="row-start-2 col-start-3 border-b border-zinc-900">
            {renderMatrixQuadrant(EisenhowerCategory.NOT_URGENT_IMPORTANT, "SCHEDULE", "bg-[#2a1d16]", "text-orange-400")}
          </div>
          <div className="row-start-3 col-start-2 border-r border-zinc-900">
            {renderMatrixQuadrant(EisenhowerCategory.URGENT_NOT_IMPORTANT, "DELEGATE", "bg-[#161d2a]", "text-blue-400")}
          </div>
          <div className="row-start-3 col-start-3">
            {renderMatrixQuadrant(EisenhowerCategory.NOT_URGENT_NOT_IMPORTANT, "ELIMINATE", "bg-[#2a1616]", "text-red-400")}
          </div>
        </div>
      </div>

      {isModalOpen && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center bg-black/80 backdrop-blur-md p-4">
          <div className="w-full max-w-sm rounded-2xl border border-zinc-800 bg-zinc-900 p-8 shadow-2xl animate-in zoom-in-95 duration-200">
            <h2 className="text-xl font-bold mb-6 tracking-tight">Industrial Entry</h2>
            <form onSubmit={handleAddSubmit} className="space-y-4">
              <div className="space-y-2">
                <label className="text-[10px] font-black uppercase text-zinc-500 tracking-widest">Title</label>
                <input
                  autoFocus
                  required
                  value={newTask.title}
                  onChange={e => setNewTask({...newTask, title: e.target.value})}
                  className="w-full h-10 rounded-lg border border-zinc-800 bg-zinc-950 px-4 text-sm focus:border-zinc-600 outline-none"
                  placeholder="Task title..."
                />
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <label className="text-[10px] font-black uppercase text-zinc-500 tracking-widest">Quadrant</label>
                  <select
                    value={newTask.category}
                    onChange={e => setNewTask({...newTask, category: e.target.value as EisenhowerCategory})}
                    className="w-full h-10 rounded-lg border border-zinc-800 bg-zinc-950 px-3 text-[10px] uppercase font-bold"
                  >
                    <option value={EisenhowerCategory.URGENT_IMPORTANT}>Execute</option>
                    <option value={EisenhowerCategory.NOT_URGENT_IMPORTANT}>Schedule</option>
                    <option value={EisenhowerCategory.URGENT_NOT_IMPORTANT}>Delegate</option>
                    <option value={EisenhowerCategory.NOT_URGENT_NOT_IMPORTANT}>Eliminate</option>
                  </select>
                </div>
                <div className="space-y-2">
                  <label className="text-[10px] font-black uppercase text-zinc-500 tracking-widest">Priority</label>
                  <select
                    value={newTask.priority}
                    onChange={e => setNewTask({...newTask, priority: parseInt(e.target.value) as Priority})}
                    className="w-full h-10 rounded-lg border border-zinc-800 bg-zinc-950 px-3 text-[10px] uppercase font-bold"
                  >
                    <option value={Priority.P4}>Low</option>
                    <option value={Priority.P3}>Med</option>
                    <option value={Priority.P2}>High</option>
                    <option value={Priority.P1}>Crit</option>
                  </select>
                </div>
              </div>
              <div className="flex gap-3 pt-6">
                <button type="button" onClick={() => setIsModalOpen(false)} className="flex-1 h-10 rounded-lg border border-zinc-800 text-[10px] font-black uppercase hover:bg-zinc-800">Cancel</button>
                <button type="submit" className="flex-1 h-10 rounded-lg bg-white text-black text-[10px] font-black uppercase">Create</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default Dashboard;
