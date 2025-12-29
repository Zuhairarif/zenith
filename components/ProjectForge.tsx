
import React, { useState } from 'react';
import { generateProjectRoadmap } from '../geminiService';
import { Employee, ProjectPlan } from '../types';

interface ProjectForgeProps {
  employees: Employee[];
  onAddTasks: (tasks: any[]) => void;
}

const ProjectForge: React.FC<ProjectForgeProps> = ({ employees, onAddTasks }) => {
  const [requirements, setRequirements] = useState('');
  const [isGenerating, setIsGenerating] = useState(false);
  const [currentPlan, setCurrentPlan] = useState<ProjectPlan | null>(null);

  const handleGenerate = async () => {
    if (!requirements.trim()) return;
    setIsGenerating(true);
    try {
      const data = await generateProjectRoadmap(requirements, employees);
      setCurrentPlan({
        id: Math.random().toString(),
        title: 'New Project Roadmap',
        requirements,
        generatedTasks: data.tasks
      });
    } catch (err) {
      console.error(err);
    } finally {
      setIsGenerating(false);
    }
  };

  const deployTasks = () => {
    if (!currentPlan) return;
    onAddTasks(currentPlan.generatedTasks);
    setCurrentPlan(null);
    setRequirements('');
  };

  return (
    <div className="p-8 max-w-6xl mx-auto space-y-8 animate-in fade-in">
      <div className="mb-8">
        <h1 className="text-2xl font-bold tracking-tight">Project Forge</h1>
        <p className="text-muted-foreground text-sm mt-1">Operational blueprint fabrication through employee-mission matching.</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        <div className="space-y-6">
          <div className="rounded-lg border border-border bg-card p-6 shadow-sm">
            <h3 className="text-sm font-semibold mb-4 text-foreground">Fabrication Input</h3>
            <textarea
              value={requirements}
              onChange={(e) => setRequirements(e.target.value)}
              placeholder="Paste requirements, PRD, or vision docs..."
              className="flex min-h-[200px] w-full rounded-md border border-input bg-transparent px-3 py-2 text-sm shadow-sm focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring"
            />
            <button
              onClick={handleGenerate}
              disabled={isGenerating || !requirements}
              className="w-full mt-4 h-9 inline-flex items-center justify-center rounded-md bg-primary px-4 py-2 text-sm font-medium text-primary-foreground shadow transition-colors hover:bg-primary/90 disabled:opacity-50"
            >
              {isGenerating ? 'Processing Logic...' : 'Build Roadmap'}
            </button>
          </div>

          <div className="rounded-lg border border-border bg-card p-6 shadow-sm">
            <h3 className="text-sm font-semibold mb-4">Available Workforce</h3>
            <div className="space-y-3">
              {employees.map(emp => (
                <div key={emp.id} className="flex items-center justify-between p-2 rounded-md border border-border bg-zinc-900/20">
                  <div className="overflow-hidden">
                    <p className="text-xs font-bold truncate">{emp.name}</p>
                    <p className="text-[10px] text-muted-foreground">{emp.role}</p>
                  </div>
                  <div className="text-right">
                    {/* Fixed: Used correct property names completionRate and workload from Employee type */}
                    <span className="text-[10px] font-bold text-emerald-500">{emp.completionRate}%</span>
                    <div className="w-12 h-1 bg-zinc-800 rounded-full mt-1">
                      <div className="h-full bg-primary rounded-full" style={{ width: `${emp.workload}%` }} />
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>

        <div className="lg:col-span-2">
          {currentPlan ? (
            <div className="rounded-lg border border-border bg-card p-8 shadow-sm">
              <div className="flex justify-between items-start mb-8">
                <div>
                  <h2 className="text-lg font-bold">Generated Strategy</h2>
                  <p className="text-xs text-muted-foreground">Requirements converted to assigned actionable units.</p>
                </div>
                <button
                  onClick={deployTasks}
                  className="h-9 inline-flex items-center justify-center rounded-md bg-emerald-600 px-4 py-2 text-sm font-medium text-white shadow-sm hover:bg-emerald-500"
                >
                  Deploy Units
                </button>
              </div>

              <div className="space-y-4">
                {currentPlan.generatedTasks.map((task, i) => (
                  <div key={i} className="p-4 rounded-md border border-border bg-zinc-900/30">
                    <div className="flex justify-between items-start mb-2">
                      <h4 className="text-sm font-bold">{task.title}</h4>
                      <span className="text-[10px] px-2 py-0.5 bg-secondary text-secondary-foreground rounded border border-border font-bold">
                        {employees.find(e => e.id === task.assignedTo)?.name || 'Assigning...'}
                      </span>
                    </div>
                    <p className="text-xs text-muted-foreground italic mb-2">"{task.motivationWhy}"</p>
                  </div>
                ))}
              </div>
            </div>
          ) : (
            <div className="h-full min-h-[400px] flex flex-col items-center justify-center rounded-lg border border-dashed border-border p-12 text-center">
               <div className="w-12 h-12 rounded-full border border-border flex items-center justify-center mb-4 text-xl opacity-50">
                  📋
               </div>
               <h3 className="text-sm font-semibold text-muted-foreground">Awaiting Blueprint</h3>
               <p className="max-w-xs text-xs text-muted-foreground/70 mt-1">Provide project details to generate a team-aligned execution roadmap.</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default ProjectForge;
