"use client";

import { useEffect, useState } from "react";

export default function AdminPoliciesPage() {
  const [policies, setPolicies] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchPolicies = async () => {
      try {
        const token = document.cookie.split('; ').find(row => row.startsWith('session='))?.split('=')[1];
        const res = await fetch(`${process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3001'}/admin/policies`, {
          headers: { 'Authorization': `Bearer ${token}` }
        });
        if (res.ok) setPolicies(await res.json());
      } catch (e) {
        console.error(e);
      } finally {
        setLoading(false);
      }
    };
    fetchPolicies();
  }, []);

  if (loading) return <div className="p-8 text-center text-slate-500">Loading policies...</div>;

  return (
    <div className="max-w-6xl mx-auto space-y-6">
      <div className="flex justify-between items-center">
        <div>
          <h2 className="text-2xl font-bold text-slate-900">Policy Documents</h2>
          <p className="text-slate-500 mt-1">Manage institutional guidelines and rules.</p>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {policies.map((p) => (
          <div key={p.id} className="bg-white rounded-2xl p-6 shadow-sm border border-slate-200">
            <div className="flex justify-between items-start mb-2">
              <span className="px-2.5 py-1 rounded-md text-[10px] font-bold bg-indigo-100 text-indigo-700 uppercase tracking-wider">
                {p.source || 'General'}
              </span>
              <span className="px-2.5 py-1 rounded-md text-[10px] font-bold bg-green-100 text-green-700 uppercase tracking-wider">
                {p.status}
              </span>
            </div>
            <h3 className="font-bold text-lg text-slate-900 mb-2">{p.title}</h3>
            <div className="text-sm text-slate-600 bg-slate-50 p-4 rounded-lg font-mono text-xs border border-slate-100 h-24 overflow-y-auto mb-4">
              {p.content}
            </div>
            <div className="text-xs text-slate-500 flex justify-between">
              <span>v{p.version || '1.0'}</span>
              <span>Updated: {new Date(p.updatedAt).toLocaleDateString()}</span>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
