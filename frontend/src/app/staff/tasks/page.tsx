"use client";

import { useEffect, useState } from "react";
import Link from "next/link";

export default function StaffTasksPage() {
  const [tasks, setTasks] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  const fetchTasks = async () => {
    try {
      const token = document.cookie.split('; ').find(row => row.startsWith('session='))?.split('=')[1];
      const res = await fetch(`${process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3001'}/staff/tasks/department`, {
        headers: { 'Authorization': `Bearer ${token}` }
      });
      if (res.ok) {
        setTasks(await res.json());
      }
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchTasks();
  }, []);

  const updateTaskStatus = async (taskId: string, newStatus: string) => {
    try {
      const token = document.cookie.split('; ').find(row => row.startsWith('session='))?.split('=')[1];
      const res = await fetch(`${process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3001'}/staff/tasks/${taskId}/status`, {
        method: 'PATCH',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify({ status: newStatus })
      });
      
      if (res.ok) {
        // Optimistically update
        setTasks(tasks.map(t => t.id === taskId ? { ...t, status: newStatus } : t));
      } else {
        alert("Failed to update task status");
      }
    } catch (e) {
      console.error(e);
      alert("System error updating task");
    }
  };

  const todoTasks = tasks.filter(t => ['PENDING', 'ASSIGNED'].includes(t.status));
  const inProgressTasks = tasks.filter(t => t.status === 'IN_PROGRESS');
  const completedTasks = tasks.filter(t => t.status === 'COMPLETED');

  if (loading) return <div className="p-8 text-center text-slate-500">Loading tasks...</div>;

  return (
    <div className="max-w-6xl mx-auto space-y-6">
      
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h2 className="text-2xl font-bold text-slate-900">Department Tasks</h2>
          <p className="text-slate-500 mt-1">Manage operational duties and backend verification steps.</p>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        
        {/* To Do Column */}
        <div className="bg-slate-100 rounded-2xl p-4 flex flex-col h-full">
          <h3 className="font-bold text-slate-700 mb-4 px-2 uppercase tracking-wider text-xs">To Do</h3>
          <div className="space-y-3">
            {todoTasks.length === 0 && <p className="text-sm text-slate-500 text-center py-4">No tasks.</p>}
            {todoTasks.map(task => (
              <div key={task.id} className="bg-white p-4 rounded-xl shadow-sm border border-slate-200 cursor-pointer hover:border-indigo-400 transition-colors">
                <div className="flex justify-between items-start mb-2">
                  <span className="text-[10px] font-bold text-indigo-700 bg-indigo-50 px-2 py-0.5 rounded uppercase">{task.id.substring(0,8)}</span>
                </div>
                <h4 className="font-bold text-slate-900 text-sm mb-1">{task.title}</h4>
                <p className="text-xs text-slate-500 mb-3">{task.description}</p>
                <div className="flex justify-between items-center border-t border-slate-100 pt-3">
                  <button onClick={() => updateTaskStatus(task.id, 'IN_PROGRESS')} className="text-xs font-bold text-indigo-600 hover:text-indigo-800 transition-colors">Start→</button>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* In Progress Column */}
        <div className="bg-slate-100 rounded-2xl p-4 flex flex-col h-full">
          <h3 className="font-bold text-slate-700 mb-4 px-2 uppercase tracking-wider text-xs flex justify-between">
            In Progress <span className="text-blue-500">{inProgressTasks.length}</span>
          </h3>
          <div className="space-y-3">
            {inProgressTasks.length === 0 && <p className="text-sm text-slate-500 text-center py-4">No active tasks.</p>}
            {inProgressTasks.map(task => (
              <div key={task.id} className="bg-white p-4 rounded-xl shadow-sm border border-blue-300 cursor-pointer">
                <div className="flex justify-between items-start mb-2">
                  <span className="text-[10px] font-bold text-blue-700 bg-blue-50 px-2 py-0.5 rounded uppercase">{task.id.substring(0,8)}</span>
                  <span className="w-2 h-2 rounded-full bg-blue-500 animate-pulse mt-1"></span>
                </div>
                <h4 className="font-bold text-slate-900 text-sm mb-1">{task.title}</h4>
                <p className="text-xs text-slate-500 mb-3">{task.description}</p>
                <div className="flex justify-between items-center border-t border-slate-100 pt-3">
                  <button onClick={() => updateTaskStatus(task.id, 'COMPLETED')} className="text-xs font-bold text-blue-600 hover:text-blue-800 transition-colors">Complete ✓</button>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Completed Column */}
        <div className="bg-slate-100/50 rounded-2xl p-4 flex flex-col h-full opacity-75">
          <h3 className="font-bold text-slate-500 mb-4 px-2 uppercase tracking-wider text-xs">Completed</h3>
          <div className="space-y-3">
            {completedTasks.length === 0 && <p className="text-sm text-slate-500 text-center py-4">None.</p>}
            {completedTasks.map(task => (
              <div key={task.id} className="bg-white p-4 rounded-xl shadow-sm border border-slate-200 cursor-pointer">
                <div className="flex justify-between items-start mb-2">
                  <span className="text-[10px] font-bold text-green-700 bg-green-50 px-2 py-0.5 rounded uppercase">{task.id.substring(0,8)}</span>
                  <span className="text-xs text-green-600 font-bold">✓</span>
                </div>
                <h4 className="font-bold text-slate-900 text-sm mb-1 line-through">{task.title}</h4>
              </div>
            ))}
          </div>
        </div>

      </div>
    </div>
  );
}
