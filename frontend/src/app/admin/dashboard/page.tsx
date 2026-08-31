"use client";

import { useEffect, useState } from "react";
import Link from "next/link";

export default function AdminDashboardOverview() {
  const [statsData, setStatsData] = useState<any>(null);
  const [recentActivity, setRecentActivity] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchDashboard = async () => {
      try {
        const token = document.cookie.split('; ').find(row => row.startsWith('session='))?.split('=')[1];
        const headers = { 'Authorization': `Bearer ${token}` };
        const apiUrl = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3001';
        
        const [statsRes, activityRes] = await Promise.all([
          fetch(`${apiUrl}/admin/dashboard/stats`, { headers }),
          fetch(`${apiUrl}/admin/dashboard/activity`, { headers })
        ]);

        if (statsRes.ok) setStatsData(await statsRes.json());
        if (activityRes.ok) setRecentActivity(await activityRes.json());
      } catch (e) {
        console.error(e);
      } finally {
        setLoading(false);
      }
    };
    fetchDashboard();
  }, []);

  const systemHealth = [
    { service: "Database", status: "Operational" },
    { service: "API", status: "Operational" },
    { service: "Authentication", status: "Operational" },
    { service: "AI Service", status: "Operational" },
    { service: "RAG Retrieval", status: "Operational" },
    { service: "Vector Database", status: "Operational" },
  ];

  if (loading) return <div className="p-8 text-center text-slate-500">Loading dashboard...</div>;

  const stats = [
    { label: "Total Students", value: statsData?.totalStudents || 0, trend: `${statsData?.activeStudents || 0} active`, icon: "🎓", color: "bg-blue-50 text-blue-700" },
    { label: "Total Staff", value: statsData?.totalStaff || 0, trend: `${statsData?.activeStaff || 0} active`, icon: "👨‍🏫", color: "bg-purple-50 text-purple-700" },
    { label: "Active Services", value: statsData?.activeServices || 0, trend: "All operational", icon: "🏛️", color: "bg-emerald-50 text-emerald-700" },
    { label: "Pending Requests", value: statsData?.pendingRequests || 0, trend: "In queue", icon: "📋", color: "bg-amber-50 text-amber-700" },
    { label: "Pending Approvals", value: statsData?.pendingApprovals || 0, trend: "Requires attention", icon: "✅", color: "bg-rose-50 text-rose-700" },
    { label: "Active Policies", value: statsData?.activePolicies || 0, trend: "Indexed in RAG", icon: "📄", color: "bg-slate-100 text-slate-700" },
    { label: "Knowledge Chunks", value: statsData?.knowledgeChunks || 0, trend: "Vectorized", icon: "🧠", color: "bg-indigo-50 text-indigo-700" },
    { label: "Overdue Tasks", value: statsData?.overdueTasks || 0, trend: "Escalated", icon: "⚠️", color: "bg-red-50 text-red-700" },
  ];

  return (
    <div className="space-y-8 max-w-7xl mx-auto">
      <div>
        <h1 className="text-3xl font-bold text-slate-900 tracking-tight">Dashboard Overview</h1>
        <p className="text-slate-500 mt-2">Welcome to the SAHAYAK Institutional Administration Portal.</p>
      </div>

      {/* Stats Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        {stats.map((stat, idx) => (
          <div key={idx} className="bg-white rounded-2xl p-6 border border-slate-200 shadow-sm flex flex-col hover:border-blue-200 transition-colors">
            <div className="flex justify-between items-start mb-4">
              <div className={`w-12 h-12 rounded-xl flex items-center justify-center text-2xl ${stat.color}`}>
                {stat.icon}
              </div>
            </div>
            <div className="mt-auto">
              <h3 className="text-slate-500 text-sm font-semibold uppercase tracking-wider">{stat.label}</h3>
              <p className="text-4xl font-bold text-slate-900 mt-1">{stat.value}</p>
              <p className="text-xs text-slate-500 font-medium mt-2">{stat.trend}</p>
            </div>
          </div>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Recent Activity */}
        <div className="lg:col-span-2 bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden flex flex-col">
          <div className="px-6 py-5 border-b border-slate-100 flex justify-between items-center">
            <h2 className="text-lg font-bold text-slate-900">Recent Activity</h2>
            <Link href="/admin/audit" className="text-sm font-semibold text-blue-600 hover:text-blue-800">
              View Audit Logs →
            </Link>
          </div>
          <div className="p-6 flex-1">
            <div className="space-y-6 relative before:absolute before:inset-0 before:ml-5 before:-translate-x-px md:before:mx-auto md:before:translate-x-0 before:h-full before:w-0.5 before:bg-gradient-to-b before:from-transparent before:via-slate-200 before:to-transparent">
              {recentActivity.length === 0 && <div className="text-center text-slate-500 py-4">No recent activity.</div>}
              {recentActivity.map((activity, idx) => (
                <div key={idx} className="relative flex items-center justify-between md:justify-normal md:odd:flex-row-reverse group is-active">
                  <div className="flex items-center justify-center w-10 h-10 rounded-full border border-white bg-slate-100 group-[.is-active]:bg-blue-50 text-slate-500 group-[.is-active]:text-blue-600 shadow shrink-0 md:order-1 md:group-odd:-translate-x-1/2 md:group-even:translate-x-1/2">
                    <span className="text-[10px] font-bold">{activity.user.substring(0,3).toUpperCase()}</span>
                  </div>
                  <div className="w-[calc(100%-4rem)] md:w-[calc(50%-2.5rem)] p-4 rounded-xl border border-slate-200 bg-white shadow-sm">
                    <div className="flex items-center justify-between space-x-2 mb-1">
                      <div className="font-bold text-slate-900 text-sm">{activity.user}</div>
                      <time className="font-medium text-xs text-slate-500">{new Date(activity.time).toLocaleTimeString()}</time>
                    </div>
                    <div className="text-slate-600 text-sm">{activity.action.replace(/_/g, ' ').toLowerCase()} {activity.type}</div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* System Health */}
        <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden flex flex-col">
          <div className="px-6 py-5 border-b border-slate-100">
            <h2 className="text-lg font-bold text-slate-900">System Health</h2>
          </div>
          <div className="p-6">
            <ul className="space-y-4">
              {systemHealth.map((health, idx) => (
                <li key={idx} className="flex justify-between items-center p-3 rounded-lg hover:bg-slate-50 transition-colors">
                  <span className="text-sm font-semibold text-slate-700">{health.service}</span>
                  <div className="flex items-center gap-2">
                    <span className="w-2.5 h-2.5 rounded-full bg-emerald-500 animate-pulse"></span>
                    <span className="text-xs font-bold text-emerald-700 uppercase tracking-wider">{health.status}</span>
                  </div>
                </li>
              ))}
            </ul>
            
            <div className="mt-8 p-4 bg-slate-50 rounded-xl border border-slate-200">
              <h3 className="text-xs font-bold text-slate-500 uppercase tracking-wider mb-2">AI Agent Status</h3>
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-full bg-indigo-100 flex items-center justify-center text-xl">🤖</div>
                <div>
                  <p className="text-sm font-bold text-slate-900">SAHAYAK Gemini Agent</p>
                  <p className="text-xs text-slate-500 font-medium">Online & Processing</p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
