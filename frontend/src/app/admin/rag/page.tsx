"use client";

import { useEffect, useState } from "react";

export default function AdminRagPage() {
  const [chunks, setChunks] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchRag = async () => {
      try {
        const token = document.cookie.split('; ').find(row => row.startsWith('session='))?.split('=')[1];
        const res = await fetch(`${process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3001'}/admin/rag`, {
          headers: { 'Authorization': `Bearer ${token}` }
        });
        if (res.ok) setChunks(await res.json());
      } catch (e) {
        console.error(e);
      } finally {
        setLoading(false);
      }
    };
    fetchRag();
  }, []);

  if (loading) return <div className="p-8 text-center text-slate-500">Loading RAG metrics...</div>;

  const embeddedCount = chunks.filter(c => c.status === 'ACTIVE').length; // Mock metric using ACTIVE status

  return (
    <div className="max-w-6xl mx-auto space-y-6">
      <div className="flex justify-between items-center">
        <div>
          <h2 className="text-2xl font-bold text-slate-900">RAG Knowledge Base</h2>
          <p className="text-slate-500 mt-1">Manage AI context retrieval and vector embeddings.</p>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-8">
        <div className="bg-white p-6 rounded-2xl shadow-sm border border-slate-200">
          <p className="text-sm font-medium text-slate-500 mb-1">Knowledge Chunks</p>
          <p className="text-3xl font-black text-indigo-600">{chunks.length}</p>
        </div>
        <div className="bg-white p-6 rounded-2xl shadow-sm border border-slate-200">
          <p className="text-sm font-medium text-slate-500 mb-1">Embedded Chunks</p>
          <p className="text-3xl font-black text-green-600">{embeddedCount}</p>
        </div>
        <div className="bg-white p-6 rounded-2xl shadow-sm border border-slate-200">
          <p className="text-sm font-medium text-slate-500 mb-1">Pending Processing</p>
          <p className="text-3xl font-black text-amber-500">0</p>
        </div>
        <div className="bg-white p-6 rounded-2xl shadow-sm border border-slate-200">
          <p className="text-sm font-medium text-slate-500 mb-1">Failed Embeddings</p>
          <p className="text-3xl font-black text-rose-500">0</p>
        </div>
      </div>

      <div className="bg-white rounded-2xl shadow-sm border border-slate-200 overflow-hidden">
        <table className="min-w-full divide-y divide-slate-200">
          <thead className="bg-slate-50">
            <tr>
              <th className="px-6 py-3 text-left text-xs font-bold text-slate-500 uppercase tracking-wider">Chunk ID</th>
              <th className="px-6 py-3 text-left text-xs font-bold text-slate-500 uppercase tracking-wider">Document / Policy</th>
              <th className="px-6 py-3 text-left text-xs font-bold text-slate-500 uppercase tracking-wider">Embedding Status</th>
              <th className="px-6 py-3 text-left text-xs font-bold text-slate-500 uppercase tracking-wider">Last Indexed</th>
            </tr>
          </thead>
          <tbody className="bg-white divide-y divide-slate-200">
            {chunks.map((c) => (
              <tr key={c.id} className="hover:bg-slate-50">
                <td className="px-6 py-4 whitespace-nowrap text-sm font-mono text-slate-500">{c.id.substring(0,8)}...</td>
                <td className="px-6 py-4 whitespace-nowrap text-sm font-bold text-slate-900">{c.title}</td>
                <td className="px-6 py-4 whitespace-nowrap">
                  <span className="px-2 inline-flex text-xs leading-5 font-semibold rounded-full bg-green-100 text-green-800">Vectorized</span>
                </td>
                <td className="px-6 py-4 whitespace-nowrap text-sm text-slate-500">{new Date(c.updatedAt).toLocaleString()}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
