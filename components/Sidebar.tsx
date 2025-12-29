
import React from 'react';
import { AppState } from '../types';

interface Props {
  state: AppState;
  collapsed: boolean;
  onToggleCollapse: () => void;
  onViewChange: (view: any, projectId?: string) => void;
}

const Sidebar: React.FC<Props> = ({ state, collapsed, onToggleCollapse, onViewChange }) => {
  const mainItems = [
    { id: 'priority', label: 'Strategic Matrix', icon: '🎯' },
    { id: 'inbox', label: 'Universal Inbox', icon: '📥' },
    { id: 'today', label: 'Active Goals', icon: '📅' },
    { id: 'upcoming', label: 'Strategic Timeline', icon: '🚀' },
    { id: 'kanban', label: 'Flow Board', icon: '📋' },
  ];

  const agentItems = [
    { id: 'chat', label: 'Vocal Agent', icon: '🎙️' },
    { id: 'forge', label: 'Project Forge', icon: '⚒️' },
    { id: 'matching', label: 'Vocational Matching', icon: '🤝' },
    { id: 'flow_history', label: 'Flow Database', icon: '📜' },
    { id: 'pomodoro', label: 'Reverse Flow', icon: '⏳' },
    { id: 'ikigai', label: 'Psych Core', icon: '💮' },
  ];

  const industrialItems = [
    { id: 'boms', label: 'Technical BOM', icon: '🔩' },
    { id: 'karma', label: 'Efficiency Analytics', icon: '📈' },
  ];

  const renderNavGroup = (title: string, items: typeof mainItems) => (
    <nav className="space-y-1">
      {!collapsed && <h3 className="text-[10px] font-black text-zinc-700 uppercase tracking-[0.2em] px-3 mb-2">{title}</h3>}
      {items.map(item => (
        <button
          key={item.id}
          onClick={() => onViewChange(item.id)}
          title={collapsed ? item.label : undefined}
          className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-xl transition-all duration-200 group relative ${
            state.view === item.id ? 'bg-zinc-900 text-white border border-zinc-800 shadow-xl' : 'text-zinc-500 hover:bg-zinc-900/50 hover:text-zinc-300'
          }`}
        >
          <span className="text-sm grayscale group-hover:grayscale-0 transition-all">{item.icon}</span>
          {!collapsed && <span className="text-xs font-bold truncate">{item.label}</span>}
          {collapsed && state.view === item.id && <div className="absolute left-0 w-1 h-4 bg-white rounded-full" />}
        </button>
      ))}
    </nav>
  );

  return (
    <aside className={`${collapsed ? 'w-20' : 'w-72'} bg-zinc-950 border-r border-border flex flex-col p-4 transition-all duration-300 z-30 select-none overflow-hidden h-full`}>
      <div className="flex items-center justify-between mb-8 px-2">
        <div className={`flex items-center gap-3 group cursor-pointer overflow-hidden transition-all duration-300 ${collapsed ? 'opacity-0 w-0' : 'opacity-100 w-auto'}`} onClick={() => onViewChange('priority')}>
          <div className="min-w-[36px] min-h-[36px] bg-white rounded-lg flex items-center justify-center font-black text-black shadow-2xl group-hover:scale-110 transition-transform">Z</div>
          {!collapsed && (
            <div className="whitespace-nowrap">
              <h1 className="text-lg font-black tracking-tighter leading-none">ZENITH OS</h1>
              <span className="text-[9px] font-mono text-zinc-600 uppercase tracking-widest">Industrial Agentic</span>
            </div>
          )}
        </div>
        <button 
          onClick={onToggleCollapse} 
          className="p-2 hover:bg-zinc-900 rounded-lg text-zinc-500 hover:text-white transition-colors"
        >
          {collapsed ? '→' : '←'}
        </button>
      </div>

      <div className="flex-1 overflow-y-auto custom-scrollbar space-y-8 pr-1 pb-20">
        {renderNavGroup('Workspace', mainItems)}
        {renderNavGroup('Agentic Engine', agentItems)}
        {renderNavGroup('Industrial Units', industrialItems)}
      </div>

      {!collapsed ? (
        <div className="mt-auto pt-4 p-5 bg-zinc-900/30 border border-zinc-900 rounded-3xl group cursor-pointer hover:border-emerald-500/30 transition-all">
          <div className="flex justify-between items-center mb-2">
             <span className="text-[9px] font-black text-zinc-600 uppercase tracking-widest">Efficiency Karma</span>
             <span className="text-[10px] font-bold text-emerald-500">Lvl {state.karma.level}</span>
          </div>
          <div className="text-3xl font-black text-white">{state.karma.points}</div>
          <div className="w-full h-1 bg-zinc-800 rounded-full mt-3 overflow-hidden">
             <div className="h-full bg-emerald-500 w-[65%]" />
          </div>
        </div>
      ) : (
        <div className="mt-auto flex flex-col items-center gap-4 py-4 border-t border-zinc-900">
           <div className="w-10 h-10 rounded-full border border-zinc-800 flex items-center justify-center text-[10px] font-black text-emerald-500">{state.karma.level}</div>
        </div>
      )}
    </aside>
  );
};

export default Sidebar;
