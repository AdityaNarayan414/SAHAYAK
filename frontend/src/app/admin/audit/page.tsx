"use client";

import { useEffect, useState } from "react";

export default function AuditLogsPage() {
  const [logs, setLogs] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [page, setPage] = useState(1);
  const itemsPerPage = 10;

  useEffect(() => {
    const fetchLogs = async () => {
      try {
        const token = document.cookie.split('; ').find(row => row.startsWith('session='))?.split('=')[1];
        const res = await fetch(`${process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3001'}/admin/audit`, {
          headers: { 'Authorization': `Bearer ${token}` }
        });
        if (res.ok) setLogs(await res.json());
      } catch (e) {
        console.error(e);
      } finally {
        setLoading(false);
      }
    };
    fetchLogs();
  }, []);

  const handleExport = () => {
    if (logs.length === 0) return alert("No logs to export.");
    const header = Object.keys(logs[0]).join(",");
    const csvRows = logs.map(row => Object.values(row).map(v => JSON.stringify(v)).join(","));
    const csvContent = [header, ...csvRows].join("\n");
    const blob = new Blob([csvContent], { type: 'text/csv' });
    const url = window.URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `audit_logs_${new Date().toISOString()}.csv`;
    a.click();
    window.URL.revokeObjectURL(url);
  };

  const handleInspect = (log: any) => {
    alert(JSON.stringify(log, null, 2));
  };

  if (loading) return <div className="p-8 text-center text-slate-500">Loading audit logs...</div>;

  const totalPages = Math.ceil(logs.length / itemsPerPage);
  const currentLogs = logs.slice((page - 1) * itemsPerPage, page * itemsPerPage);

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-end">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">Audit Logs</h1>
          <p className="text-slate-500 mt-1">Immutable record of system, human, and AI operations.</p>
        </div>
        <button onClick={handleExport} className="px-4 py-2 bg-white border border-slate-300 text-slate-700 font-medium text-sm rounded-lg shadow-sm hover:bg-slate-50 transition-colors flex gap-2 items-center">
          <span>⬇️</span> Export Logs (CSV)
        </button>
      </div>

      <div className="bg-white rounded-xl shadow-sm border border-slate-200 overflow-hidden flex flex-col">
        {/* Filters Bar */}
        <div className="px-6 py-4 border-b border-slate-200 bg-slate-50 flex flex-wrap gap-4 items-center">
          <input type="text" placeholder="Search by ID, Resource, Actor..." className="px-3 py-2 text-sm border border-slate-300 rounded-lg min-w-[250px] outline-none focus:ring-2 focus:ring-blue-500" />
        </div>

        {/* Audit Table */}
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse whitespace-nowrap">
            <thead>
              <tr className="bg-white text-xs font-semibold text-slate-500 uppercase tracking-wider border-b border-slate-200">
                <th className="px-6 py-4">Timestamp</th>
                <th className="px-6 py-4">Actor</th>
                <th className="px-6 py-4">Action</th>
                <th className="px-6 py-4">Resource</th>
                <th className="px-6 py-4">Result</th>
                <th className="px-6 py-4 text-right">Details</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 font-mono text-sm">
              {currentLogs.length === 0 && (
                <tr>
                  <td colSpan={6} className="px-6 py-8 text-center font-sans text-slate-500">No logs found.</td>
                </tr>
              )}
              {currentLogs.map((log) => (
                <tr key={log.id} className="hover:bg-slate-50 transition-colors group">
                  <td className="px-6 py-4 text-slate-500 font-sans">{new Date(log.createdAt).toLocaleString()}</td>
                  <td className="px-6 py-4">
                    <div className="flex items-center gap-2">
                      <span className={`px-2 py-0.5 rounded text-[10px] font-bold ${
                        log.actorRole === 'ADMIN' ? 'bg-purple-100 text-purple-700' :
                        log.actorRole === 'SYSTEM' ? 'bg-indigo-100 text-indigo-700' :
                        'bg-blue-100 text-blue-700'
                      }`}>{log.actorRole}</span>
                      <span className="text-slate-700">{log.actor?.name || log.actorId}</span>
                    </div>
                  </td>
                  <td className="px-6 py-4 text-slate-700 font-semibold">{log.action}</td>
                  <td className="px-6 py-4 text-slate-600">{log.resourceType}: {log.resourceId}</td>
                  <td className="px-6 py-4">
                    {log.result === 'SUCCESS' ? (
                      <span className="text-emerald-600 font-bold flex items-center gap-1"><span>✓</span> SUCCESS</span>
                    ) : (
                      <span className="text-rose-600 font-bold flex items-center gap-1"><span>✕</span> {log.result}</span>
                    )}
                  </td>
                  <td className="px-6 py-4 text-right">
                    <button onClick={() => handleInspect(log)} className="text-blue-600 font-sans text-sm font-semibold hover:text-blue-800 transition-opacity">
                      Inspect
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        
        {/* Pagination Footer */}
        <div className="px-6 py-4 border-t border-slate-200 bg-white flex justify-between items-center text-sm text-slate-500">
          <span>Showing {Math.min((page - 1) * itemsPerPage + 1, logs.length)} to {Math.min(page * itemsPerPage, logs.length)} of {logs.length} entries</span>
          <div className="flex gap-2">
            <button 
              onClick={() => setPage(p => Math.max(1, p - 1))}
              disabled={page === 1}
              className="px-3 py-1 border border-slate-200 rounded hover:bg-slate-50 text-slate-700 font-medium disabled:opacity-50"
            >
              Previous
            </button>
            <button 
              onClick={() => setPage(p => Math.min(totalPages, p + 1))}
              disabled={page === totalPages || totalPages === 0}
              className="px-3 py-1 border border-slate-200 rounded hover:bg-slate-50 text-slate-700 font-medium disabled:opacity-50"
            >
              Next
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
