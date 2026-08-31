import Link from "next/link";

export default function ServicesCatalogPage() {
  return (
    <div className="max-w-6xl mx-auto space-y-6">
      
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h2 className="text-2xl font-bold text-slate-900">Institutional Services</h2>
          <p className="text-slate-500 mt-1">Browse and apply for institutional services manually.</p>
        </div>
        <div className="flex gap-2">
          <input 
            type="text" 
            placeholder="Search services..." 
            className="px-4 py-2 border border-slate-200 rounded-lg text-sm outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500 shadow-sm"
          />
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        
        {/* Service Card 1 */}
        <div className="bg-white rounded-2xl shadow-sm border border-slate-200 overflow-hidden flex flex-col h-full hover:border-blue-300 transition-colors">
          <div className="p-6 flex-1">
            <div className="flex items-center gap-3 mb-4">
              <span className="text-3xl">📄</span>
              <div>
                <h3 className="font-bold text-slate-900">Bonafide Certificate</h3>
                <span className="text-[10px] uppercase font-bold text-slate-500 tracking-wider">Academic Affairs</span>
              </div>
            </div>
            <p className="text-sm text-slate-600 mb-4 line-clamp-3">
              Apply for an official Bonafide Certificate required for internships, bank loans, or scholarship applications.
            </p>
            <div className="flex gap-2 flex-wrap mb-4">
              <span className="px-2 py-1 bg-amber-50 text-amber-700 text-[10px] font-bold rounded uppercase">Approval Req.</span>
              <span className="px-2 py-1 bg-slate-100 text-slate-600 text-[10px] font-bold rounded uppercase">SLA: 3 Days</span>
            </div>
          </div>
          <div className="p-4 border-t border-slate-100 bg-slate-50 mt-auto">
            <Link href="/student/services/apply/bonafide" className="block w-full text-center px-4 py-2 bg-white border border-slate-200 hover:border-blue-500 hover:text-blue-600 text-slate-700 font-bold text-sm rounded-lg shadow-sm transition-colors">
              Apply Now
            </Link>
          </div>
        </div>

        {/* Service Card 2 */}
        <div className="bg-white rounded-2xl shadow-sm border border-slate-200 overflow-hidden flex flex-col h-full hover:border-blue-300 transition-colors">
          <div className="p-6 flex-1">
            <div className="flex items-center gap-3 mb-4">
              <span className="text-3xl">🛠️</span>
              <div>
                <h3 className="font-bold text-slate-900">Maintenance Request</h3>
                <span className="text-[10px] uppercase font-bold text-slate-500 tracking-wider">Infrastructure</span>
              </div>
            </div>
            <p className="text-sm text-slate-600 mb-4 line-clamp-3">
              Report issues with classroom projectors, laboratory equipment, or hostel amenities for immediate repair.
            </p>
            <div className="flex gap-2 flex-wrap mb-4">
              <span className="px-2 py-1 bg-green-50 text-green-700 text-[10px] font-bold rounded uppercase">Auto-Assign</span>
              <span className="px-2 py-1 bg-slate-100 text-slate-600 text-[10px] font-bold rounded uppercase">SLA: 24 Hours</span>
            </div>
          </div>
          <div className="p-4 border-t border-slate-100 bg-slate-50 mt-auto">
            <Link href="/student/services/apply/maintenance" className="block w-full text-center px-4 py-2 bg-white border border-slate-200 hover:border-blue-500 hover:text-blue-600 text-slate-700 font-bold text-sm rounded-lg shadow-sm transition-colors">
              Report Issue
            </Link>
          </div>
        </div>

        {/* AI Assistant Callout */}
        <div className="bg-gradient-to-br from-blue-600 to-indigo-700 rounded-2xl shadow-sm overflow-hidden flex flex-col h-full text-white">
          <div className="p-6 flex-1 flex flex-col justify-center items-center text-center">
            <span className="text-5xl mb-4">🤖</span>
            <h3 className="font-bold text-xl mb-2">Not sure what you need?</h3>
            <p className="text-sm text-blue-100 mb-6">
              Ask the SAHAYAK AI Assistant. It will check your eligibility and file the correct request for you automatically.
            </p>
          </div>
          <div className="p-4 bg-black/10 mt-auto">
            <Link href="/student/assistant" className="block w-full text-center px-4 py-2 bg-white text-blue-700 hover:bg-blue-50 font-black text-sm rounded-lg shadow-sm transition-colors">
              Ask AI Assistant →
            </Link>
          </div>
        </div>

      </div>
    </div>
  );
}
