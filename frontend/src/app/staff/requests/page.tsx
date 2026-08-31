"use client";

import { useEffect, useState } from 'react';
import Link from 'next/link';

export default function StaffAssignedRequestsPage() {
  const [requests, setRequests] = useState<any[]>([]);
  const [filter, setFilter] = useState<'ALL'|'PENDING'|'COMPLETED'>('ALL');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchRequests = async () => {
      try {
        const token = document.cookie.split('; ').find(row => row.startsWith('session='))?.split('=')[1];
        const res = await fetch(`${process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3001'}/staff/requests`, {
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
          <h2 className="text-2xl font-bold text-slate-900">Assigned Requests</h2>
          <p className="text-slate-500 mt-1">Manage and resolve active service requests in your department.</p>
        </div>
        
        <div className="flex bg-slate-100 p-1 rounded-lg">
          <button 
            onClick={() => setFilter('ALL')} 
            className={`px-4 py-2 text-sm font-bold rounded-md ${filter === 'ALL' ? 'bg-white text-indigo-600 shadow-sm' : 'text-slate-500 hover:text-slate-700'}`}
          >
            All
          </button>
          <button 
            onClick={() => setFilter('PENDING')} 
            className={`px-4 py-2 text-sm font-bold rounded-md ${filter === 'PENDING' ? 'bg-white text-indigo-600 shadow-sm' : 'text-slate-500 hover:text-slate-700'}`}
          >
            Pending
          </button>
          <button 
            onClick={() => setFilter('COMPLETED')} 
            className={`px-4 py-2 text-sm font-bold rounded-md ${filter === 'COMPLETED' ? 'bg-white text-indigo-600 shadow-sm' : 'text-slate-500 hover:text-slate-700'}`}
          >
            Completed
          </button>
        </div>
      </div>

      <div className="bg-white rounded-2xl shadow-sm border border-slate-200 overflow-hidden">
        
        {/* Table Header */}
        <div className="grid grid-cols-12 gap-4 p-4 border-b border-slate-100 bg-slate-50 text-xs font-bold text-slate-500 uppercase tracking-wider hidden md:grid">
          <div className="col-span-2">Request ID</div>
          <div className="col-span-3">Student</div>
          <div className="col-span-3">Service</div>
          <div className="col-span-2">Date</div>
          <div className="col-span-2 text-right">Action</div>
        </div>

        {/* Table Body */}
        <div className="divide-y divide-slate-100">
          
          {loading ? (
            <div className="p-8 text-center text-slate-500">Loading assigned requests...</div>
          ) : requests.length === 0 ? (
            <div className="p-8 text-center text-slate-500">No requests assigned to your department.</div>
          ) : (
            requests
              .filter(req => {
                if (filter === 'PENDING') return req.status !== 'COMPLETED' && req.status !== 'REJECTED' && req.status !== 'APPROVED';
                if (filter === 'COMPLETED') return req.status === 'COMPLETED' || req.status === 'APPROVED' || req.status === 'REJECTED';
                return true;
              })
              .map(req => (
              <div key={req.id} className="grid grid-cols-1 md:grid-cols-12 gap-4 p-4 items-center hover:bg-slate-50 transition-colors border-l-4 border-indigo-500">
                <div className="md:col-span-2 flex items-center justify-between md:block">
                  <span className="font-mono text-sm font-bold text-slate-900">{req.id.substring(0,8)}</span>
                </div>
                <div className="md:col-span-3">
                  <p className="font-bold text-slate-900 text-sm">{req.user?.name || 'Unknown'}</p>
                  <p className="text-xs text-slate-500">{req.user?.studentId || 'N/A'}</p>
                </div>
                <div className="md:col-span-3">
                  <p className="font-bold text-slate-900 text-sm line-clamp-1">{req.service?.name}</p>
                  <div className="flex items-center gap-2 mt-0.5">
                    <span className="w-2 h-2 rounded-full bg-blue-500 animate-pulse"></span>
                    <span className="text-[10px] font-bold text-slate-500 uppercase">{req.status}</span>
                  </div>
                </div>
                <div className="md:col-span-2">
                  <p className="text-sm font-medium text-slate-700">{new Date(req.createdAt).toLocaleDateString()}</p>
                </div>
                <div className="md:col-span-2 md:text-right mt-2 md:mt-0">
                  <Link href={`/staff/requests/${req.id}`} className="w-full md:w-auto px-4 py-2 bg-indigo-600 hover:bg-indigo-700 text-white font-bold text-xs rounded-lg shadow-sm transition-colors">
                    Process Request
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
