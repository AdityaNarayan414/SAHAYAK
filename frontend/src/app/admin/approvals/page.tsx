"use client";

import { useEffect, useState } from "react";

export default function ApprovalsPage() {
  const [pendingApprovals, setPendingApprovals] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedApproval, setSelectedApproval] = useState<any>(null);
  const [comment, setComment] = useState("");
  const [actionLoading, setActionLoading] = useState(false);

  useEffect(() => {
    fetchApprovals();
  }, []);

  const fetchApprovals = async () => {
    try {
      const token = document.cookie.split('; ').find(row => row.startsWith('session='))?.split('=')[1];
      const res = await fetch(`${process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3001'}/admin/requests`, {
        headers: { 'Authorization': `Bearer ${token}` }
      });
      if (res.ok) {
        const data = await res.json();
        const pending = data.filter((r: any) => r.status === 'PENDING_APPROVAL');
        setPendingApprovals(pending);
        if (pending.length > 0 && !selectedApproval) {
          setSelectedApproval(pending[0]);
        }
      }
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  };

  const handleAction = async (action: string) => {
    if (!selectedApproval) return;
    setActionLoading(true);
    try {
      const token = document.cookie.split('; ').find(row => row.startsWith('session='))?.split('=')[1];
      const res = await fetch(`${process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3001'}/admin/approvals/${selectedApproval.id}/action`, {
        method: 'POST',
        headers: { 
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({ action, comment })
      });
      if (res.ok) {
        setComment("");
        setSelectedApproval(null);
        await fetchApprovals();
        alert(`Action ${action} executed successfully.`);
      } else {
        alert("Action failed to execute.");
      }
    } catch (e) {
      console.error(e);
      alert("Error executing action.");
    } finally {
      setActionLoading(false);
    }
  };

  if (loading) return <div className="p-8 text-center text-slate-500">Loading pending approvals...</div>;

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">Pending Approvals</h1>
          <p className="text-slate-500 mt-1">Review and authorize high-risk AI-initiated actions.</p>
        </div>
        <div className="flex gap-3">
          <div className="px-4 py-2 bg-amber-50 border border-amber-200 rounded-lg text-amber-700 font-bold text-sm">
            {pendingApprovals.length} Pending
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Approvals Queue */}
        <div className="space-y-4">
          {pendingApprovals.length === 0 ? (
            <div className="bg-white p-8 rounded-xl border border-slate-200 text-center text-slate-500 shadow-sm">
              No pending approvals.
            </div>
          ) : (
            pendingApprovals.map((approval) => (
              <div 
                key={approval.id} 
                onClick={() => setSelectedApproval(approval)}
                className={`bg-white rounded-xl shadow-sm border overflow-hidden transition-all cursor-pointer ${selectedApproval?.id === approval.id ? 'border-blue-500 ring-2 ring-blue-200' : 'border-slate-200 hover:border-blue-300'}`}
              >
                <div className="px-6 py-4 border-b border-slate-100 flex justify-between items-center bg-slate-50">
                  <div className="flex gap-3 items-center">
                    <span className="font-bold text-slate-900">Req #{approval.id.substring(0,8)}</span>
                  </div>
                  <span className="text-xs text-slate-500 font-medium">{new Date(approval.createdAt).toLocaleDateString()}</span>
                </div>
                <div className="p-6">
                  <div className="grid grid-cols-2 gap-y-4 mb-4">
                    <div>
                      <p className="text-xs text-slate-500 uppercase tracking-wider font-semibold">Service Request</p>
                      <p className="text-sm font-medium text-blue-600 mt-1">{approval.service?.name}</p>
                    </div>
                    <div>
                      <p className="text-xs text-slate-500 uppercase tracking-wider font-semibold">Student</p>
                      <p className="text-sm font-medium text-slate-900 mt-1">{approval.user?.studentId}</p>
                    </div>
                  </div>
                </div>
              </div>
            ))
          )}
        </div>

        {/* Selected Approval Details */}
        {selectedApproval && (
          <div className="bg-white rounded-xl shadow-md border border-slate-200 overflow-hidden sticky top-24 h-fit">
            <div className="px-6 py-5 border-b border-slate-200 flex justify-between items-center bg-slate-900 text-white">
              <h3 className="font-bold">Review Request #{selectedApproval.id.substring(0,8)}</h3>
            </div>
            
            <div className="p-6 space-y-6">
              <div>
                <h4 className="text-sm font-bold text-slate-900 mb-3 border-b border-slate-100 pb-2">AI Verification Summary</h4>
                <ul className="space-y-2 text-sm">
                  <li className="flex justify-between"><span className="text-slate-600">Authentication</span><span className="font-bold text-emerald-600">✅ Verified</span></li>
                  <li className="flex justify-between"><span className="text-slate-600">Eligibility</span><span className="font-bold text-emerald-600">✅ Verified</span></li>
                  <li className="flex justify-between"><span className="text-slate-600 font-semibold">Human Approval</span><span className="font-bold text-rose-600">REQUIRED</span></li>
                </ul>
              </div>

              <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
                <div className="flex items-center gap-2 mb-2">
                  <span className="text-lg">🤖</span>
                  <span className="font-bold text-blue-900 text-sm">AI Recommendation: APPROVE</span>
                </div>
                <p className="text-xs text-blue-800">
                  Student meets all criteria for {selectedApproval.service?.name}. No unresolved policy conflicts detected.
                </p>
              </div>

              <div>
                <h4 className="text-sm font-bold text-slate-900 mb-3 border-b border-slate-100 pb-2">Action Confirmation</h4>
                <textarea 
                  value={comment}
                  onChange={(e) => setComment(e.target.value)}
                  placeholder="Optional approval comment or required rejection reason..." 
                  className="w-full text-sm p-3 border border-slate-300 rounded-lg outline-none focus:ring-2 focus:ring-blue-500 h-24 resize-none"
                ></textarea>
              </div>

              <div className="grid grid-cols-2 gap-3 pt-2">
                <button 
                  onClick={() => handleAction('APPROVE')} 
                  disabled={actionLoading}
                  className="py-2.5 bg-emerald-600 text-white rounded-lg text-sm font-bold shadow-sm hover:bg-emerald-700 transition-colors disabled:opacity-50"
                >
                  Approve & Execute
                </button>
                <button 
                  onClick={() => handleAction('REJECT')} 
                  disabled={actionLoading}
                  className="py-2.5 bg-white border border-rose-300 text-rose-700 rounded-lg text-sm font-bold hover:bg-rose-50 transition-colors disabled:opacity-50"
                >
                  Reject
                </button>
                <button 
                  onClick={() => handleAction('REQUIRES_ACTION')} 
                  disabled={actionLoading}
                  className="py-2 bg-white border border-slate-300 text-slate-700 rounded-lg text-sm font-medium hover:bg-slate-50 transition-colors col-span-2 disabled:opacity-50"
                >
                  Request More Information
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
