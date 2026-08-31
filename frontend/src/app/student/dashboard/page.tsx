import Link from "next/link";

export default function StudentDashboard() {
  return (
    <div className="max-w-6xl mx-auto space-y-6">
      
      {/* Welcome Section */}
      <div className="bg-white rounded-2xl p-8 shadow-sm border border-slate-200 flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
        <div>
          <h2 className="text-2xl font-bold text-slate-900">Welcome back, Aditya!</h2>
          <p className="text-slate-500 mt-1">Here is a summary of your institutional account and pending requests.</p>
        </div>
        <div className="bg-blue-50 px-4 py-3 rounded-xl border border-blue-100 flex items-center gap-3">
          <div className="text-blue-600 text-2xl">🎓</div>
          <div>
            <p className="text-xs font-bold text-blue-900 uppercase tracking-wider">Status</p>
            <p className="text-sm font-medium text-blue-700">Enrolled (B.Tech - Sem 6)</p>
          </div>
        </div>
      </div>

      {/* Stats Grid */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <div className="bg-white p-6 rounded-2xl shadow-sm border border-slate-200">
          <p className="text-sm font-medium text-slate-500 mb-1">Total Requests</p>
          <p className="text-3xl font-black text-slate-900">12</p>
        </div>
        <div className="bg-white p-6 rounded-2xl shadow-sm border border-slate-200">
          <p className="text-sm font-medium text-slate-500 mb-1">Pending Requests</p>
          <p className="text-3xl font-black text-amber-500">2</p>
        </div>
        <div className="bg-white p-6 rounded-2xl shadow-sm border border-slate-200">
          <p className="text-sm font-medium text-slate-500 mb-1">Completed</p>
          <p className="text-3xl font-black text-green-600">9</p>
        </div>
        <div className="bg-white p-6 rounded-2xl shadow-sm border border-slate-200">
          <p className="text-sm font-medium text-slate-500 mb-1">Total Documents</p>
          <p className="text-3xl font-black text-blue-600">4</p>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        
        {/* Quick Actions */}
        <div className="lg:col-span-1 space-y-4">
          <h3 className="text-lg font-bold text-slate-900 px-1">Quick Actions</h3>
          <Link href="/student/assistant" className="block w-full bg-blue-600 hover:bg-blue-700 text-white rounded-2xl p-5 shadow-sm transition-colors group">
            <div className="flex justify-between items-center">
              <div>
                <p className="font-bold text-lg mb-1">Ask AI Assistant</p>
                <p className="text-sm text-blue-100">Get instant help & apply for services.</p>
              </div>
              <span className="text-2xl group-hover:translate-x-1 transition-transform">→</span>
            </div>
          </Link>
          
          <div className="bg-white rounded-2xl shadow-sm border border-slate-200 overflow-hidden divide-y divide-slate-100">
            <Link href="/student/services" className="flex items-center justify-between p-4 hover:bg-slate-50 transition-colors">
              <div className="flex items-center gap-3">
                <span className="text-xl">📋</span>
                <span className="text-sm font-bold text-slate-700">Apply for Service</span>
              </div>
              <span className="text-slate-400">→</span>
            </Link>
            <Link href="/student/requests" className="flex items-center justify-between p-4 hover:bg-slate-50 transition-colors">
              <div className="flex items-center gap-3">
                <span className="text-xl">📨</span>
                <span className="text-sm font-bold text-slate-700">Track Requests</span>
              </div>
              <span className="text-slate-400">→</span>
            </Link>
            <Link href="/student/admit-card" className="flex items-center justify-between p-4 hover:bg-slate-50 transition-colors">
              <div className="flex items-center gap-3">
                <span className="text-xl">🎫</span>
                <span className="text-sm font-bold text-slate-700">Download Admit Card</span>
              </div>
              <span className="text-slate-400">→</span>
            </Link>
          </div>
        </div>

        {/* Recent Requests */}
        <div className="lg:col-span-2 space-y-4">
          <div className="flex justify-between items-center px-1">
            <h3 className="text-lg font-bold text-slate-900">Recent Requests</h3>
            <Link href="/student/requests" className="text-sm font-medium text-blue-600 hover:underline">View All</Link>
          </div>
          <div className="bg-white rounded-2xl shadow-sm border border-slate-200 overflow-hidden">
            <div className="divide-y divide-slate-100">
              {/* Example Request 1 */}
              <div className="p-5 flex items-center justify-between hover:bg-slate-50 transition-colors">
                <div>
                  <div className="flex items-center gap-2 mb-1">
                    <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-slate-100 text-slate-600 font-mono">REQ-1045</span>
                    <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-amber-100 text-amber-700">PENDING_APPROVAL</span>
                  </div>
                  <p className="font-bold text-slate-900 text-sm">Bonafide Certificate</p>
                  <p className="text-xs text-slate-500 mt-0.5">Submitted today at 10:45 AM • Dept: Academic Affairs</p>
                </div>
                <Link href="/student/requests" className="px-3 py-1.5 bg-white border border-slate-200 rounded-lg text-xs font-medium text-slate-600 hover:border-slate-300">
                  Track
                </Link>
              </div>

              {/* Example Request 2 */}
              <div className="p-5 flex items-center justify-between hover:bg-slate-50 transition-colors">
                <div>
                  <div className="flex items-center gap-2 mb-1">
                    <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-slate-100 text-slate-600 font-mono">REQ-1031</span>
                    <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-green-100 text-green-700">APPROVED</span>
                  </div>
                  <p className="font-bold text-slate-900 text-sm">Leave Application</p>
                  <p className="text-xs text-slate-500 mt-0.5">Submitted 3 days ago • Dept: Computer Science</p>
                </div>
                <Link href="/student/requests" className="px-3 py-1.5 bg-white border border-slate-200 rounded-lg text-xs font-medium text-slate-600 hover:border-slate-300">
                  Track
                </Link>
              </div>
            </div>
          </div>
        </div>

      </div>
    </div>
  );
}
