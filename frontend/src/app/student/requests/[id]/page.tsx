import Link from 'next/link';

export default function TrackRequestPage({ params }: { params: { id: string } }) {
  return (
    <div className="max-w-4xl mx-auto space-y-6">
      <div className="flex items-center gap-4">
        <Link href="/student/dashboard" className="text-sm font-medium text-slate-500 hover:text-slate-900">
          ← Back to Dashboard
        </Link>
      </div>
      
      <div className="bg-white rounded-2xl shadow-sm border border-slate-200 p-8">
        <div className="flex justify-between items-start mb-6">
          <div>
            <h1 className="text-2xl font-bold text-slate-900">Request REQ-{params.id}</h1>
            <p className="text-slate-500 mt-1">Bonafide Certificate</p>
          </div>
          <span className="px-3 py-1 bg-amber-100 text-amber-700 text-sm font-bold rounded uppercase">
            PENDING_APPROVAL
          </span>
        </div>
        
        <div className="space-y-6">
          <div className="grid grid-cols-2 gap-4">
            <div>
              <p className="text-sm font-medium text-slate-500">Department</p>
              <p className="text-sm font-bold text-slate-900">Academic Affairs</p>
            </div>
            <div>
              <p className="text-sm font-medium text-slate-500">Submitted On</p>
              <p className="text-sm font-bold text-slate-900">Today, 10:45 AM</p>
            </div>
          </div>
          
          <div className="border-t border-slate-200 pt-6">
            <h3 className="text-lg font-bold text-slate-900 mb-4">Timeline</h3>
            <div className="space-y-4">
              <div className="flex gap-4">
                <div className="w-8 h-8 rounded-full bg-blue-100 flex items-center justify-center text-blue-600 font-bold">1</div>
                <div>
                  <p className="text-sm font-bold text-slate-900">Request Submitted</p>
                  <p className="text-xs text-slate-500">Today, 10:45 AM</p>
                </div>
              </div>
              <div className="flex gap-4">
                <div className="w-8 h-8 rounded-full bg-amber-100 flex items-center justify-center text-amber-600 font-bold">2</div>
                <div>
                  <p className="text-sm font-bold text-slate-900">Pending Staff Approval</p>
                  <p className="text-xs text-slate-500">Assigned to Academic Affairs</p>
                </div>
              </div>
              <div className="flex gap-4 opacity-50">
                <div className="w-8 h-8 rounded-full bg-slate-100 flex items-center justify-center text-slate-400 font-bold">3</div>
                <div>
                  <p className="text-sm font-bold text-slate-900">Completed</p>
                  <p className="text-xs text-slate-500">Awaiting previous steps</p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
