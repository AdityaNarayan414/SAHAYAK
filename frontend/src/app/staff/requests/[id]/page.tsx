"use client";

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';

export default function RequestDetails({ params }: { params: { id: string } }) {
  const router = useRouter();
  const [request, setRequest] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchRequest = async () => {
      try {
        const token = document.cookie.split('; ').find(row => row.startsWith('session='))?.split('=')[1];
        const res = await fetch(`${process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3001'}/staff/requests/${params.id}`, {
          headers: {
            'Authorization': `Bearer ${token}`
          }
        });
        if (res.ok) {
          const data = await res.json();
          setRequest(data);
        }
      } catch (e) {
        console.error(e);
      } finally {
        setLoading(false);
      }
    };
    fetchRequest();
  }, [params.id]);

  const handleAction = async (action: 'approve' | 'reject') => {
    try {
      const token = document.cookie.split('; ').find(row => row.startsWith('session='))?.split('=')[1];
      let bodyData: any = {};
      
      if (action === 'reject') {
        const reason = prompt("Enter rejection reason:");
        if (!reason) return;
        bodyData = { reason };
      } else {
        bodyData = { comment: "Approved by staff." };
      }

      const res = await fetch(`${process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3001'}/staff/requests/${params.id}/${action}`, {
        method: 'PATCH',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify(bodyData)
      });

      if (res.ok) {
        alert(`Request ${action}d successfully.`);
        router.push('/staff/requests');
      } else {
        const err = await res.json();
        alert(`Failed to ${action} request: ` + (err.message || 'Unknown error'));
      }
    } catch (e) {
      console.error(e);
      alert(`System error during ${action}.`);
    }
  };

  if (loading) {
    return <div className="max-w-6xl mx-auto p-8 text-center text-slate-500">Loading request details...</div>;
  }

  if (!request) {
    return <div className="max-w-6xl mx-auto p-8 text-center text-rose-500">Request not found or access denied.</div>;
  }

  return (
    <div className="space-y-6 max-w-6xl mx-auto">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-4">
          <Link href="/staff/requests" className="w-10 h-10 rounded-full border border-gray-200 flex items-center justify-center text-gray-500 hover:bg-gray-50 hover:text-gray-900 transition-colors">
            ←
          </Link>
          <div>
            <div className="flex items-center gap-3">
              <h1 className="text-2xl font-bold text-gray-900">Request #{request.id.substring(0,8)}</h1>
              <span className="px-2.5 py-0.5 rounded-full text-xs font-medium bg-amber-100 text-amber-800 border border-amber-200">
                {request.status}
              </span>
            </div>
            <p className="text-gray-500 mt-1">{request.service?.name} • Created {new Date(request.createdAt).toLocaleDateString()}</p>
          </div>
        </div>
        
        {['SUBMITTED', 'UNDER_REVIEW', 'PENDING_APPROVAL', 'REQUIRES_ACTION'].includes(request.status) && (
          <div className="flex items-center gap-3">
            <button onClick={() => handleAction('reject')} className="px-4 py-2 border border-red-200 rounded-lg text-sm font-medium text-red-600 bg-red-50 hover:bg-red-100">Reject</button>
            <button onClick={() => handleAction('approve')} className="px-4 py-2 rounded-lg text-sm font-medium text-white bg-emerald-600 hover:bg-emerald-700 shadow-sm">Approve Request</button>
          </div>
        )}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        
        {/* Left Column - Main Details */}
        <div className="lg:col-span-2 space-y-6">
          
          {/* Request Info Card */}
          <div className="bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden">
            <div className="px-6 py-4 border-b border-gray-200 bg-gray-50 flex justify-between items-center">
              <h3 className="font-semibold text-gray-900">Request Details</h3>
            </div>
            <div className="p-6">
              <div className="grid grid-cols-2 gap-6">
                <div>
                  <h4 className="text-sm font-medium text-gray-500 mb-1">Student Name</h4>
                  <p className="text-gray-900 font-medium">{request.user?.name}</p>
                </div>
                <div>
                  <h4 className="text-sm font-medium text-gray-500 mb-1">Student ID</h4>
                  <p className="text-gray-900 font-medium">{request.user?.studentId || 'N/A'}</p>
                </div>
                <div>
                  <h4 className="text-sm font-medium text-gray-500 mb-1">Department</h4>
                  <p className="text-gray-900">{request.user?.department || 'N/A'}</p>
                </div>
                <div className="col-span-2">
                  <h4 className="text-sm font-medium text-gray-500 mb-1">Form Data</h4>
                  <pre className="text-gray-900 bg-gray-50 p-4 rounded-lg border border-gray-100 whitespace-pre-wrap font-sans">
                    {JSON.stringify(request.formData, null, 2)}
                  </pre>
                </div>
              </div>
            </div>
          </div>

          {/* Documents Section */}
          <div className="bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden">
            <div className="px-6 py-4 border-b border-gray-200 bg-gray-50">
              <h3 className="font-semibold text-gray-900">Supporting Documents</h3>
            </div>
            <div className="p-0">
              {request.documents && request.documents.length > 0 ? (
                <ul className="divide-y divide-gray-100">
                  {request.documents.map((doc: any) => (
                    <li key={doc.id} className="p-4 flex items-center justify-between hover:bg-gray-50">
                      <div className="flex items-center gap-3">
                        <div className="w-10 h-10 bg-blue-50 text-blue-600 rounded-lg flex items-center justify-center text-lg">📄</div>
                        <div>
                          <p className="text-sm font-medium text-gray-900">{doc.name}</p>
                          <p className="text-xs text-gray-500">Uploaded {new Date(doc.createdAt).toLocaleDateString()}</p>
                        </div>
                      </div>
                      <div className="flex items-center gap-3">
                        <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${doc.status === 'VERIFIED' ? 'bg-emerald-100 text-emerald-800' : 'bg-amber-100 text-amber-800'}`}>{doc.status}</span>
                      </div>
                    </li>
                  ))}
                </ul>
              ) : (
                <div className="p-6 text-center text-gray-500 text-sm">No documents attached.</div>
              )}
            </div>
          </div>
        </div>

        {/* Right Column - Workflow & Checklist */}
        <div className="space-y-6">
          
          {/* History Timeline */}
          <div className="bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden">
            <div className="px-6 py-4 border-b border-gray-200 bg-gray-50">
              <h3 className="font-semibold text-gray-900">Workflow Timeline</h3>
            </div>
            <div className="p-6">
              <div className="relative border-l-2 border-gray-200 ml-3 space-y-6">
                {request.history?.map((hist: any, index: number) => (
                  <div key={hist.id} className="relative pl-6">
                    <div className={`absolute w-4 h-4 rounded-full -left-[9px] top-1 border-2 border-white ${index === 0 ? 'bg-emerald-500' : 'bg-gray-400'}`}></div>
                    <p className="text-sm font-semibold text-gray-900">{hist.status}</p>
                    <p className="text-xs text-gray-500">{new Date(hist.createdAt).toLocaleString()}</p>
                    {hist.note && <p className="text-xs text-gray-600 mt-1 italic">{hist.note}</p>}
                  </div>
                ))}
              </div>
            </div>
          </div>

        </div>
      </div>
    </div>
  );
}
