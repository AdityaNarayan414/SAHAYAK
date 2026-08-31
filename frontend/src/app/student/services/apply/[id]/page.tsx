"use client";

import { useState } from 'react';
import { useRouter } from 'next/navigation';

export default function ApplyServicePage({ params }: { params: { id: string } }) {
  const router = useRouter();
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    
    try {
      const token = document.cookie.split('; ').find(row => row.startsWith('session='))?.split('=')[1];
      // In this demo, params.id represents the service we want to apply to.
      // But we need the actual UUID of the service from the DB. 
      // Assuming params.id is matched with the seeded DB or we just query it.
      // For now, let's assume the seeded service ids are: 'srv_bonafide', 'srv_maintenance', 'srv_lab'.
      // If params.id is 'bonafide', we map it to 'srv_bonafide'.
      let mappedServiceId = params.id;
      if (params.id === 'bonafide') mappedServiceId = 'srv_bonafide';
      if (params.id === 'maintenance') mappedServiceId = 'srv_maintenance';

      const res = await fetch(`${process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3001'}/student/requests`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify({
          serviceId: mappedServiceId,
          formData: {
            purpose: (e.target as any)[0].value,
            details: (e.target as any)[1].value
          }
        })
      });

      if (res.ok) {
        const data = await res.json();
        alert("Request created successfully! Request ID: " + data.id.substring(0, 8));
        router.push("/student/requests");
      } else {
        alert("Failed to create request.");
      }
    } catch (err) {
      console.error(err);
      alert("System error. Please try again later.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-2xl mx-auto space-y-6">
      <h1 className="text-2xl font-bold text-slate-900">Apply for Service: {params.id === 'bonafide' ? 'Bonafide Certificate' : 'Maintenance'}</h1>
      
      <form onSubmit={handleSubmit} className="bg-white rounded-2xl shadow-sm border border-slate-200 p-8 space-y-6">
        <div>
          <label className="block text-sm font-medium text-slate-700 mb-1">Purpose of Request</label>
          <input required type="text" className="w-full px-4 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-500 outline-none" placeholder="e.g. Internship, Bank Loan" />
        </div>
        
        <div>
          <label className="block text-sm font-medium text-slate-700 mb-1">Additional Details</label>
          <textarea required rows={4} className="w-full px-4 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-500 outline-none" placeholder="Provide any necessary details..."></textarea>
        </div>
        
        <div className="border border-slate-200 bg-slate-50 p-4 rounded-lg">
          <label className="block text-sm font-medium text-slate-700 mb-2">Upload Supporting Document (Optional)</label>
          <input type="file" className="w-full text-sm text-slate-500 file:mr-4 file:py-2 file:px-4 file:rounded-full file:border-0 file:text-sm file:font-semibold file:bg-blue-50 file:text-blue-700 hover:file:bg-blue-100" />
        </div>

        <button disabled={loading} type="submit" className="w-full py-3 bg-blue-600 hover:bg-blue-700 text-white font-bold rounded-lg transition-colors">
          {loading ? 'Submitting...' : 'Submit Request'}
        </button>
      </form>
    </div>
  );
}
