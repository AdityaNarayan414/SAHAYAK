"use client";

import { useEffect, useState } from "react";
import Link from "next/link";

export default function StaffDashboard() {
  const [stats, setStats] = useState<any>({ pendingApprovals: 0, assignedRequests: 0, overdueTasks: 0, completedToday: 0 });
  const [approvals, setApprovals] = useState<any[]>([]);
  const [tasks, setTasks] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchData = async () => {
      try {
        const token = document.cookie.split('; ').find(row => row.startsWith('session='))?.split('=')[1];
        const headers = { 'Authorization': `Bearer ${token}` };
        const apiUrl = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3001';
        
        const [statsRes, requestsRes, tasksRes] = await Promise.all([
          fetch(`${apiUrl}/staff/requests/stats`, { headers }),
          fetch(`${apiUrl}/staff/requests`, { headers }),
          fetch(`${apiUrl}/staff/tasks/department`, { headers })
        ]);

        if (statsRes.ok) setStats(await statsRes.json());
        
        if (requestsRes.ok) {
          const reqs = await requestsRes.json();
          setApprovals(reqs.filter((r: any) => r.status === 'PENDING_APPROVAL').slice(0, 2));
        }

        if (tasksRes.ok) {
          const ts = await tasksRes.json();
          setTasks(ts.filter((t: any) => t.status === 'ASSIGNED' || t.status === 'PENDING').slice(0, 2));
        }
      } catch (e) {
        console.error("Dashboard error:", e);
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, []);

  if (loading) {
    return <div className="p-8 text-center text-slate-500">Loading Dashboard...</div>;
  }

  return (
    <div className="max-w-6xl mx-auto space-y-6">
      
      {/* Welcome Section */}
      <div className="bg-white rounded-2xl p-8 shadow-sm border border-slate-200 flex justify-between items-center">
        <div>
          <h2 className="text-2xl font-bold text-slate-900">Staff Dashboard</h2>
          <p className="text-slate-500 mt-1">Department Overview.</p>
        </div>
      </div>

      {/* Stats Grid */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <div className="bg-white p-6 rounded-2xl shadow-sm border border-slate-200">
          <p className="text-sm font-medium text-slate-500 mb-1">Pending Approvals</p>
          <p className="text-3xl font-black text-amber-500">{stats.pendingApprovals}</p>
        </div>
        <div className="bg-white p-6 rounded-2xl shadow-sm border border-slate-200">
          <p className="text-sm font-medium text-slate-500 mb-1">Assigned Requests</p>
          <p className="text-3xl font-black text-slate-900">{stats.assignedRequests}</p>
        </div>
        <div className="bg-white p-6 rounded-2xl shadow-sm border border-slate-200">
          <p className="text-sm font-medium text-slate-500 mb-1">Overdue Tasks</p>
          <p className="text-3xl font-black text-rose-500">{stats.overdueTasks}</p>
        </div>
        <div className="bg-white p-6 rounded-2xl shadow-sm border border-slate-200">
          <p className="text-sm font-medium text-slate-500 mb-1">Completed Today</p>
          <p className="text-3xl font-black text-green-600">{stats.completedToday}</p>
        </div>
      </div>

      {/* Actionable Lists */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        
        {/* Pending Approvals */}
        <div className="space-y-4">
          <div className="flex justify-between items-center px-1">
            <h3 className="text-lg font-bold text-slate-900">Action Required: Approvals</h3>
            <Link href="/staff/approvals" className="text-sm font-medium text-indigo-600 hover:underline">View All Queue</Link>
          </div>
          <div className="bg-white rounded-2xl shadow-sm border border-slate-200 overflow-hidden divide-y divide-slate-100">
            {approvals.length === 0 && <div className="p-4 text-sm text-slate-500">No pending approvals.</div>}
            {approvals.map(req => (
              <div key={req.id} className="p-4 flex items-center justify-between hover:bg-slate-50 transition-colors">
                <div>
                  <div className="flex items-center gap-2 mb-1">
                    <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-amber-100 text-amber-700">{req.service?.riskLevel || 'MEDIUM'} RISK</span>
                    <span className="text-xs text-slate-500 font-mono">{req.id.substring(0,8)}</span>
                  </div>
                  <p className="font-bold text-slate-900 text-sm">{req.service?.name}</p>
                  <p className="text-xs text-slate-500 mt-0.5">Student: {req.user?.name}</p>
                </div>
                <Link href={`/staff/requests/${req.id}`} className="px-4 py-2 bg-indigo-600 hover:bg-indigo-700 text-white rounded-lg text-xs font-bold shadow-sm transition-colors">
                  Review
                </Link>
              </div>
            ))}
          </div>
        </div>

        {/* Department Tasks */}
        <div className="space-y-4">
          <div className="flex justify-between items-center px-1">
            <h3 className="text-lg font-bold text-slate-900">Department Tasks</h3>
            <Link href="/staff/tasks" className="text-sm font-medium text-indigo-600 hover:underline">View Task Board</Link>
          </div>
          <div className="bg-white rounded-2xl shadow-sm border border-slate-200 overflow-hidden divide-y divide-slate-100">
            {tasks.length === 0 && <div className="p-4 text-sm text-slate-500">No active tasks.</div>}
            {tasks.map(task => (
              <div key={task.id} className="p-4 flex items-center justify-between hover:bg-slate-50 transition-colors">
                <div>
                  <span className="text-xs text-slate-500 font-mono mb-1 block">{task.id.substring(0,8)}</span>
                  <p className="font-bold text-slate-900 text-sm">{task.title}</p>
                  <p className="text-xs text-slate-500 mt-0.5">Due: {task.dueDate ? new Date(task.dueDate).toLocaleDateString() : 'N/A'}</p>
                </div>
                <Link href="/staff/tasks" className="px-4 py-2 bg-white border border-slate-200 hover:border-slate-300 text-slate-700 rounded-lg text-xs font-bold shadow-sm transition-colors">
                  Open Board
                </Link>
              </div>
            ))}
          </div>
        </div>

      </div>
    </div>
  );
}
