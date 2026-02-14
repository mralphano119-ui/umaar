
export type TaskCategory = 'Creative' | 'Logic' | 'Knowledge' | 'Social' | 'Feedback';

export interface Task {
  id: string;
  title: string;
  description: string;
  reward: number;
  category: TaskCategory;
  type: 'text' | 'action' | 'survey';
  difficulty: 'Easy' | 'Medium' | 'Hard';
  isCompleted?: boolean;
}

export interface User {
  username: string;
  balance: number;
  completedTaskCount: number;
  history: Transaction[];
}

export interface Transaction {
  id: string;
  taskId: string;
  amount: number;
  timestamp: number;
  description: string;
}

export enum AppTab {
  DASHBOARD = 'dashboard',
  TASKS = 'tasks',
  LEADERBOARD = 'leaderboard',
  HISTORY = 'history'
}
