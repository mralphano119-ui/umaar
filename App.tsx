
import React, { useState, useEffect, useCallback } from 'react';
import { Task, User, Transaction, AppTab } from './types';
import Layout from './components/Layout';
import TaskCard from './components/TaskCard';
import { generateNewTasks, verifyTaskSubmission } from './services/geminiService';

const INITIAL_TASKS: Task[] = [
  {
    id: 't1',
    title: 'Daily Check-in',
    description: 'Keep your streak alive! Log in daily to claim your bonus coins.',
    reward: 50,
    category: 'Social',
    type: 'action',
    difficulty: 'Easy'
  },
  {
    id: 't2',
    title: 'Write a Slogan',
    description: 'Create a catchy 5-word slogan for an eco-friendly water bottle brand.',
    reward: 150,
    category: 'Creative',
    type: 'text',
    difficulty: 'Medium'
  }
];

const App: React.FC = () => {
  const [activeTab, setActiveTab] = useState<AppTab>(AppTab.DASHBOARD);
  const [user, setUser] = useState<User>(() => {
    const saved = localStorage.getItem('cq_user');
    return saved ? JSON.parse(saved) : {
      username: 'User123',
      balance: 1000,
      completedTaskCount: 0,
      history: []
    };
  });
  
  const [tasks, setTasks] = useState<Task[]>(() => {
    const saved = localStorage.getItem('cq_tasks');
    return saved ? JSON.parse(saved) : INITIAL_TASKS;
  });

  const [selectedTask, setSelectedTask] = useState<Task | null>(null);
  const [submission, setSubmission] = useState('');
  const [isVerifying, setIsVerifying] = useState(false);
  const [isLoadingTasks, setIsLoadingTasks] = useState(false);

  useEffect(() => {
    localStorage.setItem('cq_user', JSON.stringify(user));
  }, [user]);

  useEffect(() => {
    localStorage.setItem('cq_tasks', JSON.stringify(tasks));
  }, [tasks]);

  const handleRefreshTasks = async () => {
    setIsLoadingTasks(true);
    try {
      const newTasks = await generateNewTasks();
      setTasks(prev => [...newTasks, ...prev.filter(t => t.isCompleted)]);
    } catch (error) {
      console.error(error);
    } finally {
      setIsLoadingTasks(false);
    }
  };

  const handleTaskSubmit = async () => {
    if (!selectedTask || !submission.trim()) return;

    setIsVerifying(true);
    try {
      const result = await verifyTaskSubmission(selectedTask, submission);
      
      if (result.success) {
        const newTransaction: Transaction = {
          id: Math.random().toString(36).substr(2, 9),
          taskId: selectedTask.id,
          amount: selectedTask.reward,
          timestamp: Date.now(),
          description: `Completed: ${selectedTask.title}`
        };

        setUser(prev => ({
          ...prev,
          balance: prev.balance + selectedTask.reward,
          completedTaskCount: prev.completedTaskCount + 1,
          history: [newTransaction, ...prev.history]
        }));

        setTasks(prev => prev.map(t => 
          t.id === selectedTask.id ? { ...t, isCompleted: true } : t
        ));

        alert(`Success! You earned ${selectedTask.reward} coins. ${result.feedback}`);
        setSelectedTask(null);
        setSubmission('');
      } else {
        alert(`Verification Failed: ${result.feedback}`);
      }
    } catch (error) {
      alert("Something went wrong during verification.");
    } finally {
      setIsVerifying(false);
    }
  };

  const renderDashboard = () => (
    <div className="space-y-8 animate-in fade-in duration-500">
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="glass-morphism rounded-3xl p-6 border border-amber-500/20 shadow-xl shadow-amber-500/5">
          <p className="text-slate-500 text-sm font-semibold uppercase tracking-wider">Total Balance</p>
          <h2 className="text-4xl font-black text-amber-500 mt-2">🪙 {user.balance.toLocaleString()}</h2>
          <div className="mt-4 flex items-center text-xs text-emerald-400 bg-emerald-400/10 w-fit px-2 py-1 rounded-md">
            <span>↑ 12% from last week</span>
          </div>
        </div>
        <div className="glass-morphism rounded-3xl p-6 border border-slate-800">
          <p className="text-slate-500 text-sm font-semibold uppercase tracking-wider">Tasks Done</p>
          <h2 className="text-4xl font-black text-slate-100 mt-2">{user.completedTaskCount}</h2>
          <p className="text-slate-500 text-xs mt-4">Average 2.4 tasks per day</p>
        </div>
        <div className="glass-morphism rounded-3xl p-6 border border-slate-800">
          <p className="text-slate-500 text-sm font-semibold uppercase tracking-wider">Rank</p>
          <h2 className="text-4xl font-black text-indigo-400 mt-2">#1,402</h2>
          <p className="text-slate-500 text-xs mt-4">Top 15% of all users</p>
        </div>
      </div>

      <div>
        <div className="flex justify-between items-center mb-6">
          <h3 className="text-2xl font-bold">Featured Tasks</h3>
          <button 
            onClick={() => setActiveTab(AppTab.TASKS)}
            className="text-amber-500 font-bold hover:underline"
          >
            View All
          </button>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          {tasks.filter(t => !t.isCompleted).slice(0, 4).map(task => (
            <TaskCard key={task.id} task={task} onSelect={setSelectedTask} />
          ))}
        </div>
      </div>
    </div>
  );

  const renderTasks = () => (
    <div className="space-y-6">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-8">
        <div>
          <h2 className="text-3xl font-bold">Task Marketplace</h2>
          <p className="text-slate-400">Complete micro-tasks to earn real-time rewards.</p>
        </div>
        <button 
          onClick={handleRefreshTasks}
          disabled={isLoadingTasks}
          className="bg-amber-500 hover:bg-amber-600 disabled:bg-slate-800 text-slate-950 font-bold px-6 py-3 rounded-xl transition-all shadow-lg shadow-amber-500/20"
        >
          {isLoadingTasks ? 'Refreshing...' : 'Generate AI Tasks'}
        </button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {tasks.map(task => (
          <TaskCard key={task.id} task={task} onSelect={setSelectedTask} />
        ))}
      </div>
    </div>
  );

  const renderHistory = () => (
    <div className="glass-morphism rounded-3xl border border-slate-800 overflow-hidden">
      <div className="p-6 border-b border-slate-800">
        <h2 className="text-2xl font-bold">Earning History</h2>
        <p className="text-slate-400 text-sm">Review your past task completions and payouts.</p>
      </div>
      <div className="overflow-x-auto">
        <table className="w-full text-left">
          <thead className="bg-slate-900/50 text-slate-500 uppercase text-xs font-bold">
            <tr>
              <th className="px-6 py-4">Task</th>
              <th className="px-6 py-4">Date</th>
              <th className="px-6 py-4">Status</th>
              <th className="px-6 py-4 text-right">Amount</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-800">
            {user.history.length === 0 ? (
              <tr>
                <td colSpan={4} className="px-6 py-12 text-center text-slate-500 italic">
                  No earnings yet. Start completing tasks!
                </td>
              </tr>
            ) : (
              user.history.map(tx => (
                <tr key={tx.id} className="hover:bg-slate-800/30 transition-colors">
                  <td className="px-6 py-4 font-medium">{tx.description}</td>
                  <td className="px-6 py-4 text-slate-400 text-sm">
                    {new Date(tx.timestamp).toLocaleDateString()}
                  </td>
                  <td className="px-6 py-4">
                    <span className="text-emerald-400 bg-emerald-400/10 px-2 py-0.5 rounded text-[10px] uppercase font-bold">Paid</span>
                  </td>
                  <td className="px-6 py-4 text-right text-amber-500 font-bold">
                    + 🪙 {tx.amount}
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </div>
  );

  return (
    <Layout activeTab={activeTab} setActiveTab={setActiveTab} balance={user.balance}>
      {activeTab === AppTab.DASHBOARD && renderDashboard()}
      {activeTab === AppTab.TASKS && renderTasks()}
      {activeTab === AppTab.HISTORY && renderHistory()}
      {activeTab === AppTab.LEADERBOARD && (
         <div className="text-center py-20 bg-slate-900/50 rounded-3xl border border-dashed border-slate-800">
            <span className="text-4xl mb-4 block">🏆</span>
            <h2 className="text-2xl font-bold">Global Leaderboard</h2>
            <p className="text-slate-400 max-w-sm mx-auto mt-2">Coming soon! Compete with thousands of users and win seasonal rewards.</p>
         </div>
      )}

      {/* Task Completion Modal */}
      {selectedTask && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-sm animate-in fade-in duration-200">
          <div className="glass-morphism w-full max-w-lg rounded-3xl border border-slate-700 shadow-2xl overflow-hidden scale-in-95 animate-in">
            <div className="p-6 md:p-8">
              <div className="flex justify-between items-start mb-6">
                <div>
                  <h3 className="text-2xl font-bold text-white mb-1">{selectedTask.title}</h3>
                  <span className="text-xs text-amber-500 font-bold uppercase tracking-widest">{selectedTask.category}</span>
                </div>
                <button 
                  onClick={() => setSelectedTask(null)}
                  className="text-slate-500 hover:text-white transition-colors text-2xl"
                >
                  &times;
                </button>
              </div>
              
              <div className="bg-slate-900/80 rounded-2xl p-4 mb-6 border border-slate-800">
                <p className="text-slate-300 leading-relaxed text-sm">
                  {selectedTask.description}
                </p>
              </div>

              <div className="space-y-4">
                <label className="block text-sm font-medium text-slate-400">Your Submission</label>
                <textarea 
                  value={submission}
                  onChange={(e) => setSubmission(e.target.value)}
                  placeholder="Type your answer or paste the required proof here..."
                  className="w-full h-32 bg-slate-800/50 border border-slate-700 rounded-xl p-4 text-white focus:outline-none focus:ring-2 focus:ring-amber-500/50 resize-none transition-all"
                />
              </div>

              <div className="flex items-center justify-between mt-8 pt-6 border-t border-slate-800">
                <div className="text-slate-400">
                   Reward: <span className="text-amber-500 font-bold">🪙 {selectedTask.reward}</span>
                </div>
                <button 
                  onClick={handleTaskSubmit}
                  disabled={isVerifying || !submission.trim()}
                  className="bg-amber-500 hover:bg-amber-600 disabled:bg-slate-800 text-slate-950 font-bold px-8 py-3 rounded-xl transition-all shadow-lg shadow-amber-500/20"
                >
                  {isVerifying ? 'Verifying...' : 'Submit Task'}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </Layout>
  );
};

export default App;
