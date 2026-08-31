export default function StudentNotificationsPage() {
  return (
    <div className="max-w-4xl mx-auto space-y-6">
      
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h2 className="text-2xl font-bold text-slate-900">Notifications</h2>
          <p className="text-slate-500 mt-1">Updates regarding your requests and institutional announcements.</p>
        </div>
        <button className="px-4 py-2 bg-white text-slate-600 border border-slate-200 hover:bg-slate-50 font-bold rounded-lg shadow-sm text-sm transition-colors">
          Mark all as read
        </button>
      </div>

      <div className="bg-white rounded-2xl shadow-sm border border-slate-200 overflow-hidden divide-y divide-slate-100">
        
        {/* Unread Notification */}
        <div className="p-6 bg-blue-50/30 flex gap-4 hover:bg-slate-50 transition-colors">
          <div className="shrink-0 w-10 h-10 rounded-full bg-blue-100 flex items-center justify-center text-blue-600">
            🔔
          </div>
          <div className="flex-1">
            <div className="flex justify-between items-start mb-1">
              <h4 className="font-bold text-slate-900">Approval Requested</h4>
              <span className="text-xs text-slate-400 font-medium whitespace-nowrap ml-4">10 mins ago</span>
            </div>
            <p className="text-sm text-slate-600 mb-2">
              Your service request <span className="font-mono text-xs bg-slate-100 px-1 py-0.5 rounded">REQ-1045</span> (Bonafide Certificate) has been routed to the Academic Affairs department for authorized human approval.
            </p>
            <button className="text-xs font-bold text-blue-600 hover:underline">Track Request →</button>
          </div>
          <div className="shrink-0">
            <div className="w-2.5 h-2.5 bg-blue-600 rounded-full"></div>
          </div>
        </div>

        {/* Unread Notification */}
        <div className="p-6 bg-blue-50/30 flex gap-4 hover:bg-slate-50 transition-colors">
          <div className="shrink-0 w-10 h-10 rounded-full bg-rose-100 flex items-center justify-center text-rose-600">
            ⚠
          </div>
          <div className="flex-1">
            <div className="flex justify-between items-start mb-1">
              <h4 className="font-bold text-slate-900">Document Rejected</h4>
              <span className="text-xs text-slate-400 font-medium whitespace-nowrap ml-4">Yesterday</span>
            </div>
            <p className="text-sm text-slate-600 mb-2">
              Your uploaded document <strong>Fee Receipt (Sem 6)</strong> has been rejected by verification staff. Reason: Image is blurry.
            </p>
            <button className="text-xs font-bold text-blue-600 hover:underline">Re-upload Document →</button>
          </div>
          <div className="shrink-0">
            <div className="w-2.5 h-2.5 bg-blue-600 rounded-full"></div>
          </div>
        </div>

        {/* Read Notification */}
        <div className="p-6 flex gap-4 hover:bg-slate-50 transition-colors opacity-75">
          <div className="shrink-0 w-10 h-10 rounded-full bg-green-100 flex items-center justify-center text-green-600">
            ✓
          </div>
          <div className="flex-1">
            <div className="flex justify-between items-start mb-1">
              <h4 className="font-bold text-slate-900">Request Completed</h4>
              <span className="text-xs text-slate-400 font-medium whitespace-nowrap ml-4">Oct 12, 2026</span>
            </div>
            <p className="text-sm text-slate-600 mb-2">
              Your service request <span className="font-mono text-xs bg-slate-100 px-1 py-0.5 rounded">REQ-0982</span> (Maintenance Complaint) has been marked as resolved by the Infrastructure team.
            </p>
          </div>
        </div>

        {/* Announcement */}
        <div className="p-6 flex gap-4 hover:bg-slate-50 transition-colors opacity-75">
          <div className="shrink-0 w-10 h-10 rounded-full bg-purple-100 flex items-center justify-center text-purple-600">
            📢
          </div>
          <div className="flex-1">
            <div className="flex justify-between items-start mb-1">
              <h4 className="font-bold text-slate-900">Semester Examination Forms</h4>
              <span className="text-xs text-slate-400 font-medium whitespace-nowrap ml-4">Oct 10, 2026</span>
            </div>
            <p className="text-sm text-slate-600">
              Important Announcement: The last date to submit Semester Examination forms is October 15th, 2026. Please ensure all fee dues are cleared before submission.
            </p>
          </div>
        </div>

      </div>
    </div>
  );
}
