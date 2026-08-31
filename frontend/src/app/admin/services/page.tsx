"use client";

import { useEffect, useState } from "react";

export default function AdminServicesPage() {
  const [services, setServices] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchServices = async () => {
      try {
        const token = document.cookie.split('; ').find(row => row.startsWith('session='))?.split('=')[1];
        const res = await fetch(`${process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3001'}/admin/services`, {
          headers: { 'Authorization': `Bearer ${token}` }
        });
        if (res.ok) setServices(await res.json());
      } catch (e) {
        console.error(e);
      } finally {
        setLoading(false);
      }
    };
    fetchServices();
  }, []);

  if (loading) return <div className="p-8 text-center text-slate-500">Loading services...</div>;

  return (
    <div className="max-w-6xl mx-auto space-y-6">
      <div className="flex justify-between items-center">
        <div>
          <h2 className="text-2xl font-bold text-slate-900">Institutional Services</h2>
          <p className="text-slate-500 mt-1">Manage standard operating procedures and service catalog.</p>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {services.map((srv) => (
          <div key={srv.id} className="bg-white rounded-2xl p-6 shadow-sm border border-slate-200">
            <div className="flex justify-between items-start mb-4">
              <span className="px-2.5 py-1 rounded-md text-[10px] font-bold bg-slate-100 text-slate-600 uppercase tracking-wider">
                {srv.category}
              </span>
              <span className={`px-2.5 py-1 rounded-md text-[10px] font-bold uppercase tracking-wider ${
                srv.riskLevel === 'LOW' ? 'bg-green-100 text-green-700' :
                srv.riskLevel === 'HIGH' ? 'bg-rose-100 text-rose-700' :
                'bg-amber-100 text-amber-700'
              }`}>
                {srv.riskLevel} RISK
              </span>
            </div>
            <h3 className="font-bold text-lg text-slate-900 mb-2">{srv.name}</h3>
            <p className="text-sm text-slate-500 mb-4 h-10 overflow-hidden">{srv.description}</p>
            <div className="border-t border-slate-100 pt-4 flex justify-between items-center">
              <span className="text-xs font-medium text-slate-500">{srv.department}</span>
              <span className="px-2 py-1 rounded text-xs font-medium bg-indigo-50 text-indigo-700">{srv.status}</span>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
