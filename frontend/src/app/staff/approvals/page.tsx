"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";

export default function StaffApprovalsQueue() {
  const router = useRouter();
  const [filter, setFilter] = useState("PENDING");
  const [requests, setRequests] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  const fetchApprovals = async () => {
    try {
      const token = document.cookie.split('; ').find(row => row.startsWith('session='))?.split('=')[1];
      const res = await fetch(`${process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3001'}/staff/requests`, {
        headers: { 'Authorization': `Bearer ${token}` }
      });
      if (res.ok) {
        setRequests(await res.json());
      }
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchApprovals();
  }, []);

  const handleAction = async (id: string, action: 'approve' | 'reject') => {
    try {
      const token = document.cookie.split('; ').find(row => row.startsWith('session='))?.split('=')[1];
      let bodyData: any = {};
      
      if (action === 'reject') {
        const reason = prompt("Enter rejection reason:");
        if (!reason) return;
        bodyData = { reason };
      } else {
        bodyData = { comment: "Approved from queue." };
      }

      const res = await fetch(`${process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3001'}/staff/requests/${id}/${action}`, {
        method: 'PATCH',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify(bodyData)
      });

      if (res.ok) {
        // Refresh or optimistically remove
        setRequests(requests.map(r => r.id === id ? { ...r, status: action === 'approve' ? 'APPROVED' : 'REJECTED' } : r));
      } else {
        const err = await res.json();
        alert(`Failed to ${action} request: ` + (err.message || 'Unknown error'));
      }
    } catch (e) {
      console.error(e);
      alert(`System error during ${action}.`);
    }
  };

  const displayRequests = requests.filter(r => {
    if (filter === "PENDING") return r.status === 'PENDING_APPROVAL';
    return ['APPROVED', 'COMPLETED', 'REJECTED'].includes(r.status);
  });

  if (loading) return <div className="p-8 text-center text-slate-500">Loading approvals...</div>;

  return (
    <div className="max-w-6xl mx-auto space-y-6">
      
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h2 className="text-2xl font-bold text-slate-900">Approvals Queue</h2>
          <p className="text-slate-500 mt-1">Review and action requests escalated by the AI Assistant.</p>
        </div>
        <div className="flex gap-2">
          <button 
            onClick={() => setFilter("PENDING")}
            className={`px-4 py-2 rounded-lg text-sm font-bold transition-colors ${filter === "PENDING" ? "bg-slate-900 text-white" : "bg-white text-slate-700 border border-slate-200"}`}
          >
            Pending
          </button>
          <button 
            onClick={() => setFilter("COMPLETED")}
            className={`px-4 py-2 rounded-lg text-sm font-bold transition-colors ${filter === "COMPLETED" ? "bg-slate-900 text-white" : "bg-white text-slate-700 border border-slate-200"}`}
          >
            Completed
          </button>
        </div>
      </div>

      <div className="bg-white rounded-2xl shadow-sm border border-slate-200 overflow-hidden">
        
        <div className="grid grid-cols-12 gap-4 p-4 border-b border-slate-100 bg-slate-50 text-xs font-bold text-slate-500 uppercase tracking-wider">
          <div className="col-span-2">Approval ID</div>
          <div className="col-span-3">Student / Dept</div>
          <div className="col-span-4">Requested Action</div>
          <div className="col-span-1">Risk</div>
          <div className="col-span-2 text-right">Action</div>
        </div>

        <div className="divide-y divide-slate-100">
          {displayRequests.length === 0 && <div className="p-8 text-center text-slate-500">No {filter.toLowerCase()} approvals found.</div>}
          {displayRequests.map(req => (
            <div key={req.id} className="grid grid-cols-12 gap-4 p-4 items-center hover:bg-slate-50 transition-colors">
              <div className="col-span-2">
                <span className="font-mono text-sm font-medium text-slate-900">{req.id.substring(0,8)}</span>
                <p className="text-xs text-slate-500">{new Date(req.createdAt).toLocaleDateString()}</p>
              </div>
              <div className="col-span-3">
                <p className="font-bold text-slate-900 text-sm">{req.user?.name || 'Unknown'}</p>
                <p className="text-xs text-slate-500">{req.user?.department || 'N/A'}</p>
              </div>
              <div className="col-span-4">
                <p className="font-bold text-slate-900 text-sm">{req.service?.name}</p>
                <p className="text-xs text-slate-500 line-clamp-1">Status: {req.status}</p>
              </div>
              <div className="col-span-1">
                <span className={`px-2 py-1 text-[10px] font-bold rounded ${req.service?.riskLevel === 'HIGH' ? 'bg-rose-100 text-rose-700' : 'bg-amber-100 text-amber-700'}`}>
                  {req.service?.riskLevel || 'MEDIUM'}
                </span>
              </div>
              <div className="col-span-2 text-right flex justify-end gap-2">
                {filter === "PENDING" ? (
                  <>
                    <button onClick={() => handleAction(req.id, 'approve')} className="px-3 py-1.5 bg-green-600 hover:bg-green-700 text-white font-bold text-xs rounded shadow-sm">Approve</button>
                    <button onClick={() => handleAction(req.id, 'reject')} className="px-3 py-1.5 bg-rose-600 hover:bg-rose-700 text-white font-bold text-xs rounded shadow-sm">Reject</button>
                  </>
                ) : (
                  <Link href={`/staff/requests/${req.id}`} className="px-3 py-1.5 bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold text-xs rounded shadow-sm">View</Link>
                )}
              </div>
            </div>
          ))}
        </div>
        
      </div>
    </div>
  );
}
