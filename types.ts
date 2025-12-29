
export enum Priority {
  P1 = 1,
  P2 = 2,
  P3 = 3,
  P4 = 4
}

export enum EisenhowerCategory {
  URGENT_IMPORTANT = 'urgent_important',
  NOT_URGENT_IMPORTANT = 'not_urgent_important',
  URGENT_NOT_IMPORTANT = 'urgent_not_important',
  NOT_URGENT_NOT_IMPORTANT = 'not_urgent_not_important'
}

export interface Label {
  id: string;
  name: string;
  color: string;
}

export interface Section {
  id: string;
  projectId: string;
  title: string;
  orderIndex: number;
}

export interface Project {
  id: string;
  name: string;
  color: string;
  isArchived: boolean;
  sections: Section[];
  description?: string;
  requiredPsychology?: string[];
}

export interface Subtask {
  id: string;
  title: string;
  isCompleted: boolean;
}

export interface Task {
  id: string;
  title: string;
  description?: string;
  projectId?: string;
  sectionId?: string;
  dueDate?: number;
  dueTime?: string;
  priority: Priority;
  labels: string[];
  isCompleted: boolean;
  subtasks: Subtask[];
  recurrence?: string;
  createdAt: number;
  completedAt?: number;
  category: EisenhowerCategory;
  delayedDays: number;
  alignmentScore: number;
  whyDescription?: string;
  motivationalHook?: string;
  timeSpent?: number; // Total seconds spent on this task across all sessions
}

export interface Employee {
  id: string;
  name: string;
  role: string;
  psychology: string;
  completionRate: number;
  workload: number;
  pastTasksCount: number;
}

export interface UserPsychology {
  ikigai: {
    love: string; // Comma separated if multi
    goodAt: string;
    needs: string;
    paidFor: string;
  };
  primaryDrivers: string[];
  quizCompleted: boolean;
  coreFear: string;
  coreAmbition: string;
  lastQuizDate?: number;
  summary?: string;
  archetype?: string;
}

export interface FlowEntry {
  id: string;
  taskId: string;
  taskTitle: string;
  duration: number; // seconds
  timestamp: number;
  mode: 'work' | 'recovery';
}

export interface AppState {
  tasks: Task[];
  projects: Project[];
  labels: Label[];
  employees: Employee[];
  karma: KarmaStats;
  boms: BOM[];
  psychology: UserPsychology;
  integrations: IntegrationStatus;
  timer: TimerState;
  flowHistory: FlowEntry[];
  view: 'priority' | 'inbox' | 'today' | 'upcoming' | 'project' | 'kanban' | 'karma' | 'boms' | 'ikigai' | 'chat' | 'pomodoro' | 'forge' | 'matching' | 'flow_history';
  activeProjectId?: string;
  userTier: 'pro';
  accumulatedTime: number;
}

export interface IntegrationStatus {
  email: 'connected' | 'idle' | 'error';
  todoist: 'connected' | 'idle' | 'error';
  clickup: 'connected' | 'idle' | 'error';
}

export interface KarmaStats {
  points: number;
  level: number;
  streak: number;
  dailyGoal: number;
  weeklyGoal: number;
  history: { date: string; count: number }[];
}

export interface BOMComponent {
  partId: string;
  quantity: number;
  notes?: string;
}

export interface BOM {
  id: string;
  model: string;
  version: string;
  components: BOMComponent[];
  assemblyRequirements?: string[];
}

export interface TimerState {
  isActive: boolean;
  timeLeft: number;
  mode: 'work' | 'recovery';
  currentTaskId?: string;
}

export interface ProjectPlan {
  id: string;
  title: string;
  requirements: string;
  generatedTasks: {
    title: string;
    assignedTo: string;
    motivationWhy: string;
  }[];
}
