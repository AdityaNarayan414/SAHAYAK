"use client";

import { useEffect, useState } from 'react';
import Link from 'next/link';

export default function StudentRequestsPage() {
  const [requests, setRequests] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchRequests = async () => {
      try {
        const token = document.cookie.split('; ').find(row => row.startsWith('session='))?.split('=')[1];
        const res = await fetch(`${process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3001'}/student/requests`, {
          headers: {
            'Authorization': `Bearer ${token}`
          }
        });
        if (res.ok) {
          const data = await res.json();
          setRequests(data);
        }
      } catch (e) {
        console.error(e);
      } finally {
        setLoading(false);
      }
    };
    fetchRequests();
  }, []);

  return (
    <div className="max-w-6xl mx-auto space-y-6">
      
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h2 className="text-2xl font-bold text-slate-900">My Requests</h2>
          <p className="text-slate-500 mt-1">Track the status of your institutional service requests.</p>
        </div>
      </div>

      <div className="bg-white rounded-2xl shadow-sm border border-slate-200 overflow-hidden">
        
        {/* Table Header */}
        <div className="grid grid-cols-12 gap-4 p-4 border-b border-slate-100 bg-slate-50 text-xs font-bold text-slate-500 uppercase tracking-wider hidden md:grid">
          <div className="col-span-3">Request ID</div>
          <div className="col-span-3">Service</div>
          <div className="col-span-2">Status</div>
          <div className="col-span-2">Submitted</div>
          <div className="col-span-2 text-right">Action</div>
        </div>

        {/* Table Body */}
        <div className="divide-y divide-slate-100">
          {loading ? (
            <div className="p-8 text-center text-slate-500">Loading requests...</div>
          ) : requests.length === 0 ? (
            <div className="p-8 text-center text-slate-500">No requests found.</div>
          ) : (
            requests.map(req => (
              <div key={req.id} className="grid grid-cols-1 md:grid-cols-12 gap-4 p-4 items-center hover:bg-slate-50 transition-colors">
                <div className="md:col-span-3 flex items-center justify-between md:block">
                  <span className="md:hidden text-xs font-bold text-slate-400 uppercase">ID</span>
                  <span className="font-mono text-sm font-bold text-slate-700 bg-slate-100 px-2 py-0.5 rounded">{req.id.substring(0, 8)}...</span>
                </div>
                <div className="md:col-span-3">
                  <span className="md:hidden text-xs font-bold text-slate-400 uppercase block mb-1">Service</span>
                  <p className="font-bold text-slate-900 text-sm">{req.service?.name || 'Unknown'}</p>
                </div>
                <div className="md:col-span-2">
                  <span className="md:hidden text-xs font-bold text-slate-400 uppercase block mb-1">Status</span>
                  <div className="flex items-center gap-2">
                    <span className="px-2 py-1 bg-slate-100 text-slate-800 text-[10px] font-bold rounded uppercase tracking-wider">{req.status}</span>
                  </div>
                </div>
                <div className="md:col-span-2">
                  <span className="md:hidden text-xs font-bold text-slate-400 uppercase block mb-1">Date</span>
                  <p className="text-sm font-medium text-slate-700">{new Date(req.createdAt).toLocaleDateString()}</p>
                </div>
                <div className="md:col-span-2 md:text-right mt-2 md:mt-0">
                  <Link href={`/student/requests/${req.id}`} className="w-full md:w-auto px-4 py-2 bg-white border border-slate-200 hover:border-blue-500 hover:text-blue-600 text-slate-700 font-bold text-xs rounded-lg shadow-sm transition-colors">
                    View Details
                  </Link>
                </div>
              </div>
            ))
          )}
        </div>
        
      </div>
    </div>
  );
}
