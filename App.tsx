
import React, { useState, useEffect } from 'react';
import Sidebar from './components/Sidebar';
import TaskListView from './components/TaskListView';
import KanbanView from './components/KanbanView';
import KarmaAnalytics from './components/KarmaAnalytics';
import Dashboard from './components/Dashboard';
import BOMManager from './components/BOMManager';
import IkigaiSection from './components/IkigaiSection';
import AgentChat from './components/AgentChat';
import ReversePomodoro from './components/ReversePomodoro';
import ProjectForge from './components/ProjectForge';
import CompanyMatching from './components/CompanyMatching';
import FlowHistory from './components/FlowHistory';
import { AppState, Task, Project, Priority, EisenhowerCategory, Employee, UserPsychology, FlowEntry } from './types';
import { getMotivationalNudge, decomposeTask } from './geminiService';

const STORAGE_KEY = 'zenith_psychology_profile_v4';

const INITIAL_EMPLOYEES: Employee[] = [
  { id: 'e1', name: 'Hans Miller', role: 'Precision Lead', psychology: 'Driven by mechanical durability and legacy', completionRate: 98, workload: 40, pastTasksCount: 152 },
  { id: 'e2', name: 'Sarah Chen', role: 'System Architect', psychology: 'Seeks elegant, low-entropy software systems', completionRate: 94, workload: 75, pastTasksCount: 89 },
];

const INITIAL_PROJECTS: Project[] = [
  { id: 'p1', name: 'BMW G-Series Logistics Hub', color: '#10b981', isArchived: false, sections: [], description: 'Advanced AI integration for global spare part distribution.' },
  { id: 'p2', name: 'Hydrogen Core Initiative', color: '#3b82f6', isArchived: false, sections: [], description: 'Next-gen sustainable fuel cell architecture and testing.' },
  { id: 'p3', name: 'Digital Twin Factory v4', color: '#8b5cf6', isArchived: false, sections: [], description: 'Cloud-based real-time simulation of industrial robotic lines.' }
];

const loadPsychology = (): UserPsychology => {
  const saved = localStorage.getItem(STORAGE_KEY);
  if (saved) {
    try {
      return JSON.parse(saved);
    } catch (e) {
      console.error("Failed to parse saved psychology", e);
    }
  }
  return {
    ikigai: { love: '', goodAt: '', needs: '', paidFor: '' },
    primaryDrivers: ['Efficiency', 'Innovation'],
    quizCompleted: false,
    coreFear: '',
    coreAmbition: ''
  };
};

const App: React.FC = () => {
  const [isSidebarCollapsed, setIsSidebarCollapsed] = useState(false);
  const [state, setState] = useState<AppState>(() => ({
    tasks: [
      { id: 't1', title: 'Inventory Audit: G-Series Hub', isCompleted: false, priority: Priority.P1, labels: [], createdAt: Date.now(), category: EisenhowerCategory.URGENT_IMPORTANT, delayedDays: 2, alignmentScore: 0, subtasks: [] }
    ],
    projects: INITIAL_PROJECTS,
    labels: [{ id: 'l1', name: 'Urgent', color: '#ef4444' }],
    employees: INITIAL_EMPLOYEES,
    karma: { points: 1250, level: 14, streak: 8, dailyGoal: 5, weeklyGoal: 30, history: [] },
    boms: [
      { id: 'b1', model: 'G-Series Engine Hub', version: 'v4.2.1-STABLE', components: [{ partId: 'H-901', quantity: 4, notes: 'Main bearing housing' }], assemblyRequirements: ['Torque to 120Nm', 'Check alignment via laser'] }
    ],
    psychology: loadPsychology(),
    integrations: { email: 'connected', todoist: 'connected', clickup: 'idle' },
    timer: { isActive: false, timeLeft: 300, mode: 'work' },
    flowHistory: [],
    view: 'priority',
    userTier: 'pro',
    accumulatedTime: 0
  }));

  const [notification, setNotification] = useState<string | null>(null);

  // Persistence
  useEffect(() => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state.psychology));
  }, [state.psychology]);

  // Main system clock and focus timer
  useEffect(() => {
    const interval = window.setInterval(() => {
      setState(prev => {
        if (!prev.timer.isActive) return prev;

        let nextTimeLeft = prev.timer.timeLeft;
        let nextIsActive = prev.timer.isActive;
        let nextMode = prev.timer.mode;
        let nextFlowHistory = [...prev.flowHistory];
        let nextTasks = [...prev.tasks];

        if (nextTimeLeft > 0) {
          nextTimeLeft -= 1;
        } else {
          // Auto-switch mode or finish session
          if (prev.timer.currentTaskId) {
            const task = prev.tasks.find(t => t.id === prev.timer.currentTaskId);
            const duration = prev.timer.mode === 'work' ? 300 : 1200; // Simplified
            
            nextFlowHistory.unshift({
              id: Math.random().toString(36).substr(2, 9),
              taskId: prev.timer.currentTaskId,
              taskTitle: task?.title || 'Unknown Task',
              duration: duration,
              timestamp: Date.now(),
              mode: prev.timer.mode
            });

            nextTasks = nextTasks.map(t => t.id === prev.timer.currentTaskId ? {
              ...t,
              timeSpent: (t.timeSpent || 0) + duration
            } : t);
          }

          nextMode = prev.timer.mode === 'work' ? 'recovery' : 'work';
          nextTimeLeft = nextMode === 'work' ? 300 : 1200;
          nextIsActive = false;
        }

        return {
          ...prev,
          tasks: nextTasks,
          flowHistory: nextFlowHistory,
          timer: {
            ...prev.timer,
            timeLeft: nextTimeLeft,
            isActive: nextIsActive,
            mode: nextMode
          }
        };
      });
    }, 1000);
    return () => clearInterval(interval);
  }, []);

  const toggleTask = (id: string) => {
    setState(prev => ({
      ...prev,
      tasks: prev.tasks.map(t => t.id === id ? { 
        ...t, 
        isCompleted: !t.isCompleted,
        completedAt: !t.isCompleted ? Date.now() : undefined 
      } : t)
    }));
  };

  const toggleSubtask = (taskId: string, subtaskId: string) => {
    setState(prev => ({
      ...prev,
      tasks: prev.tasks.map(t => t.id === taskId ? {
        ...t,
        subtasks: t.subtasks.map(st => st.id === subtaskId ? { ...st, isCompleted: !st.isCompleted } : st)
      } : t)
    }));
  };

  const setTimerTask = (taskId: string) => {
    setState(prev => ({
      ...prev,
      timer: { 
        ...prev.timer, 
        currentTaskId: taskId, 
        isActive: true,
        timeLeft: prev.timer.mode === 'work' ? 300 : 1200
      }
    }));
  };

  const handleDecompose = async (taskId: string) => {
    const task = state.tasks.find(t => t.id === taskId);
    if (!task) return;
    const steps = await decomposeTask(task);
    const subtasks = steps.map(s => ({ id: Math.random().toString(36).substr(2, 9), title: s, isCompleted: false }));
    setState(prev => ({
      ...prev,
      tasks: prev.tasks.map(t => t.id === taskId ? { ...t, subtasks: [...t.subtasks, ...subtasks] } : t)
    }));
  };

  const formatTime = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins}:${secs.toString().padStart(2, '0')}`;
  };

  return (
    <div className="flex h-screen bg-background text-foreground overflow-hidden font-sans selection:bg-white selection:text-black">
      <Sidebar 
        state={state} 
        collapsed={isSidebarCollapsed}
        onToggleCollapse={() => setIsSidebarCollapsed(!isSidebarCollapsed)}
        onViewChange={(v, pId) => setState(prev => ({ ...prev, view: v, activeProjectId: pId }))} 
      />
      
      <main className="flex-1 flex flex-col relative overflow-hidden transition-all duration-300">
        <header className="h-16 border-b border-border flex items-center justify-between px-8 bg-zinc-950/20 backdrop-blur-xl z-20 shrink-0">
          <div className="flex items-center gap-4">
             <h2 className="text-lg font-black uppercase tracking-tighter">
               {state.view === 'priority' ? 'Strategic Focus Matrix' : state.view.replace('_', ' ')}
             </h2>
          </div>
          <div className="flex items-center gap-6">
             <div className="flex items-center gap-2">
                <span className="text-[10px] font-bold text-zinc-500 uppercase tracking-widest">Karma</span>
                <span className="text-sm font-black text-emerald-400">{state.karma.points}</span>
             </div>
          </div>
        </header>

        <div className="flex-1 overflow-y-auto custom-scrollbar pb-24">
          {!state.psychology.quizCompleted && state.view !== 'ikigai' ? (
             <div className="h-full flex flex-col items-center justify-center p-12 text-center space-y-6">
                <div className="w-24 h-24 rounded-full border-2 border-dashed border-zinc-800 flex items-center justify-center text-4xl animate-pulse">🧩</div>
                <div className="max-w-md">
                   <h3 className="text-2xl font-black uppercase tracking-tighter text-white">Neural Baseline Required</h3>
                   <p className="text-sm text-zinc-500 mt-2 leading-relaxed">Zenith requires your identity map to prioritize units effectively.</p>
                </div>
                <button 
                  onClick={() => setState(p => ({...p, view: 'ikigai'}))} 
                  className="px-10 h-12 bg-white text-black text-[10px] font-black uppercase tracking-widest rounded-xl hover:scale-105 shadow-xl"
                >
                  Calibrate Identity
                </button>
             </div>
          ) : (
            <>
              {state.view === 'priority' && (
                <Dashboard 
                  tasks={state.tasks} 
                  onTaskToggle={toggleTask} 
                  onToggleSubtask={toggleSubtask}
                  onDecompose={handleDecompose} 
                  onPlayTask={setTimerTask}
                  onAddTask={(t) => setState(p => ({...p, tasks: [...p.tasks, t as Task]}))} 
                />
              )}
              {state.view === 'karma' && <KarmaAnalytics stats={state.karma} />}
              {state.view === 'kanban' && <KanbanView tasks={state.tasks} sections={[]} onPlayTask={setTimerTask} />}
              {state.view === 'ikigai' && <IkigaiSection psychology={state.psychology} onUpdate={(p) => setState(prev => ({ ...prev, psychology: p, view: 'ikigai' }))} />}
              {state.view === 'chat' && <AgentChat tasks={state.tasks} />}
              {state.view === 'matching' && <CompanyMatching psychology={state.psychology} availableProjects={state.projects} />}
              {state.view === 'flow_history' && <FlowHistory history={state.flowHistory} tasks={state.tasks} />}
              {state.view === 'pomodoro' && (
                <ReversePomodoro 
                  timer={state.timer} 
                  tasks={state.tasks} 
                  onToggle={() => setState(p => ({...p, timer: {...p.timer, isActive: !p.timer.isActive}}))} 
                  onReset={() => setState(p => ({...p, timer: {...p.timer, timeLeft: 300, isActive: false}}))} 
                  onSelectTask={(id) => setState(p => ({...p, timer: {...p.timer, currentTaskId: id}}))} 
                />
              )}
              {state.view === 'forge' && (
                <ProjectForge 
                  employees={state.employees} 
                  onAddTasks={(ts) => setState(prev => ({
                    ...prev, 
                    tasks: [
                      ...prev.tasks, 
                      ...ts.map(t => ({
                        id: Math.random().toString(36).substr(2, 9),
                        title: t.title,
                        description: t.motivationWhy,
                        priority: Priority.P3,
                        category: EisenhowerCategory.NOT_URGENT_IMPORTANT,
                        isCompleted: false,
                        subtasks: [],
                        createdAt: Date.now(),
                        delayedDays: 0,
                        alignmentScore: 0,
                        labels: [],
                        whyDescription: t.motivationWhy
                      }))
                    ]
                  }))} 
                />
              )}
              {['inbox', 'today', 'upcoming', 'project'].includes(state.view) && (
                <TaskListView 
                  tasks={state.tasks.filter(t => {
                    if (state.view === 'project') return t.projectId === state.activeProjectId;
                    if (state.view === 'today') return t.dueDate && new Date(t.dueDate).toDateString() === new Date().toDateString();
                    if (state.view === 'upcoming') return t.dueDate && t.dueDate > Date.now() && !t.isCompleted;
                    if (state.view === 'inbox') return !t.projectId && !t.dueDate;
                    return true;
                  })} 
                  onToggle={toggleTask} 
                  onPlayTask={setTimerTask}
                  viewMode={state.view}
                  projectName={state.view === 'project' ? state.projects.find(p => p.id === state.activeProjectId)?.name : undefined}
                />
              )}
              {state.view === 'boms' && <BOMManager state={state} onUpdate={(boms) => setState(p => ({...p, boms}))} />}
            </>
          )}
        </div>

        {/* PERSISTENT GLOBAL TIMER BAR */}
        <div className="absolute bottom-0 left-0 right-0 h-20 bg-zinc-950/80 backdrop-blur-2xl border-t border-zinc-800 z-50 flex items-center px-12 justify-between">
           <div className="flex items-center gap-10">
              <div className="flex flex-col">
                 <span className={`text-[9px] font-black uppercase tracking-widest ${state.timer.mode === 'work' ? 'text-blue-400' : 'text-emerald-400'}`}>
                   {state.timer.mode} Mode
                 </span>
                 <div className="flex items-center gap-3">
                    <span className="text-2xl font-black tabular-nums tracking-tighter">{formatTime(state.timer.timeLeft)}</span>
                    <div className="w-32 h-1.5 bg-zinc-800 rounded-full overflow-hidden">
                       <div 
                         className={`h-full transition-all duration-1000 ${state.timer.mode === 'work' ? 'bg-blue-500' : 'bg-emerald-500'}`} 
                         style={{ width: `${(state.timer.timeLeft / (state.timer.mode === 'work' ? 300 : 1200)) * 100}%` }} 
                       />
                    </div>
                 </div>
              </div>

              {state.timer.currentTaskId && (
                 <div className="hidden md:flex flex-col border-l border-zinc-800 pl-8">
                    <span className="text-[9px] font-black uppercase text-zinc-600 tracking-widest">Active Unit</span>
                    <span className="text-xs font-bold text-zinc-300 truncate max-w-[200px]">
                       {state.tasks.find(t => t.id === state.timer.currentTaskId)?.title}
                    </span>
                 </div>
              )}
           </div>

           <div className="flex items-center gap-4">
              <button 
                onClick={() => setState(p => ({...p, timer: {...p.timer, isActive: !p.timer.isActive}}))}
                className={`h-10 px-8 rounded-xl text-[10px] font-black uppercase tracking-widest transition-all ${
                  state.timer.isActive 
                  ? 'bg-zinc-800 text-white' 
                  : 'bg-white text-black shadow-xl hover:scale-105 active:scale-95'
                }`}
              >
                {state.timer.isActive ? 'Suspend' : 'Engage'}
              </button>
           </div>
        </div>
      </main>
    </div>
  );
};

export default App;
