
import React from 'react';
import { Task } from '../types';

interface TaskCardProps {
  task: Task;
  onSelect: (task: Task) => void;
}

const TaskCard: React.FC<TaskCardProps> = ({ task, onSelect }) => {
  const getDifficultyColor = (difficulty: string) => {
    switch(difficulty.toLowerCase()) {
      case 'easy': return 'text-emerald-400 bg-emerald-400/10';
      case 'medium': return 'text-amber-400 bg-amber-400/10';
      case 'hard': return 'text-rose-400 bg-rose-400/10';
      default: return 'text-slate-400 bg-slate-400/10';
    }
  };

  return (
    <div 
      onClick={() => !task.isCompleted && onSelect(task)}
      className={`glass-morphism rounded-2xl p-5 border border-slate-800 hover:border-amber-500/30 transition-all cursor-pointer group relative overflow-hidden ${task.isCompleted ? 'opacity-50 grayscale' : ''}`}
    >
      <div className="flex justify-between items-start mb-4">
        <span className={`text-[10px] uppercase tracking-wider font-bold px-2 py-0.5 rounded-full ${getDifficultyColor(task.difficulty)}`}>
          {task.difficulty}
        </span>
        <div className="flex items-center space-x-1 text-amber-500 font-bold bg-amber-500/10 px-3 py-1 rounded-lg">
          <span>🪙</span>
          <span>{task.reward}</span>
        </div>
      </div>
      <h3 className="text-lg font-bold mb-2 group-hover:text-amber-400 transition-colors">{task.title}</h3>
      <p className="text-slate-400 text-sm line-clamp-2 mb-4 leading-relaxed">
        {task.description}
      </p>
      <div className="flex items-center justify-between mt-auto">
        <span className="text-xs text-slate-500 font-medium px-2 py-1 bg-slate-800 rounded-md">
          {task.category}
        </span>
        {task.isCompleted ? (
          <span className="text-emerald-500 text-sm font-bold flex items-center">
             <span className="mr-1">✓</span> Completed
          </span>
        ) : (
          <button className="text-xs font-bold text-amber-500 group-hover:underline">
            Start Task →
          </button>
        )}
      </div>
      
      {/* Decorative background element */}
      <div className="absolute -right-4 -bottom-4 w-16 h-16 bg-amber-500/5 rounded-full blur-2xl group-hover:bg-amber-500/20 transition-all" />
    </div>
  );
};

export default TaskCard;
