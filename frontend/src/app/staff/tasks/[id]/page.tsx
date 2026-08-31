import Link from 'next/link';

export default function TaskDetails({ params }: { params: { id: string } }) {
  return (
    <div className="max-w-5xl mx-auto space-y-6">
      <div className="flex items-center gap-4">
        <Link href="/staff/tasks" className="text-gray-500 hover:text-gray-900 transition-colors border border-gray-200 w-10 h-10 rounded-full flex items-center justify-center bg-white shadow-sm">
          ←
        </Link>
        <div>
          <div className="flex items-center gap-3">
            <h1 className="text-2xl font-bold text-gray-900">Task #{params.id}</h1>
            <span className="px-3 py-1 bg-purple-100 text-purple-700 text-xs font-bold rounded-full">IN PROGRESS</span>
            <span className="px-3 py-1 bg-rose-100 text-rose-700 text-xs font-bold rounded-full">HIGH PRIORITY</span>
          </div>
          <p className="text-gray-500 mt-1">Generate Bonafide Certificate • Due 27 Aug</p>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Main Content */}
        <div className="lg:col-span-2 space-y-6">
          <div className="bg-white rounded-xl border border-gray-200 shadow-sm overflow-hidden">
            <div className="px-6 py-4 border-b border-gray-200 bg-gray-50">
              <h3 className="font-semibold text-gray-900">Task Checklist</h3>
            </div>
            <div className="p-6 space-y-4">
              <label className="flex items-center gap-3 text-gray-900">
                <input type="checkbox" defaultChecked className="w-5 h-5 rounded border-gray-300 text-emerald-600 focus:ring-emerald-500" />
                <span className="line-through text-gray-500">Verify student details against system</span>
              </label>
              <label className="flex items-center gap-3 text-gray-900">
                <input type="checkbox" defaultChecked className="w-5 h-5 rounded border-gray-300 text-emerald-600 focus:ring-emerald-500" />
                <span className="line-through text-gray-500">Confirm Request #1045 is approved</span>
              </label>
              <label className="flex items-center gap-3 text-gray-900 font-medium">
                <input type="checkbox" className="w-5 h-5 rounded border-gray-300 text-emerald-600 focus:ring-emerald-500" />
                <span>Generate final PDF certificate</span>
              </label>
              <label className="flex items-center gap-3 text-gray-900 font-medium">
                <input type="checkbox" className="w-5 h-5 rounded border-gray-300 text-emerald-600 focus:ring-emerald-500" />
                <span>Upload output document</span>
              </label>
            </div>
          </div>

          <div className="bg-white rounded-xl border border-gray-200 shadow-sm overflow-hidden">
            <div className="px-6 py-4 border-b border-gray-200 bg-gray-50 flex justify-between">
              <h3 className="font-semibold text-gray-900">Task Output</h3>
              <span className="text-sm text-gray-500">Not uploaded</span>
            </div>
            <div className="p-8 flex flex-col items-center justify-center text-center border-2 border-dashed border-gray-200 m-6 rounded-lg bg-gray-50">
              <span className="text-4xl mb-3">📄</span>
              <p className="text-gray-600 text-sm mb-4">Upload the final certificate PDF here</p>
              <button className="px-4 py-2 bg-white border border-gray-300 rounded-lg text-sm font-medium text-gray-700 hover:bg-gray-50">
                Browse Files
              </button>
            </div>
          </div>

          <div className="bg-amber-50 rounded-xl border border-amber-200 shadow-sm overflow-hidden">
             <div className="p-6">
                <h3 className="font-semibold text-amber-900 flex items-center gap-2">
                  <span>🤖</span> AI Task Assistant
                </h3>
                <p className="text-sm text-amber-800 mt-2">
                  This task requires you to generate a standard Bonafide Certificate. The student&apos;s details are fully verified. You can use the standard Word template located in the Department Drive.
                </p>
             </div>
          </div>
        </div>

        {/* Sidebar */}
        <div className="space-y-6">
          <div className="bg-white rounded-xl border border-gray-200 shadow-sm overflow-hidden">
            <div className="px-6 py-4 border-b border-gray-200 bg-gray-50">
              <h3 className="font-semibold text-gray-900">Task Actions</h3>
            </div>
            <div className="p-6 flex flex-col gap-3">
              <button className="w-full py-2.5 bg-emerald-600 text-white rounded-lg text-sm font-bold shadow-sm hover:bg-emerald-700">
                Mark as Completed
              </button>
              <button className="w-full py-2.5 bg-white border border-gray-300 text-gray-700 rounded-lg text-sm font-medium hover:bg-gray-50">
                Reassign Task
              </button>
              <button className="w-full py-2.5 bg-white border border-rose-200 text-rose-600 rounded-lg text-sm font-medium hover:bg-rose-50">
                Mark as Blocked
              </button>
            </div>
          </div>

          <div className="bg-white rounded-xl border border-gray-200 shadow-sm overflow-hidden">
            <div className="px-6 py-4 border-b border-gray-200 bg-gray-50">
              <h3 className="font-semibold text-gray-900">Context</h3>
            </div>
            <div className="p-6 space-y-4">
              <div>
                <p className="text-xs text-gray-500 uppercase font-semibold">Related Request</p>
                <Link href="/staff/requests" className="text-sm text-blue-600 font-medium hover:underline block mt-1">
                  Request #1045 (Bonafide)
                </Link>
              </div>
              <div>
                <p className="text-xs text-gray-500 uppercase font-semibold">Assigned To</p>
                <div className="flex items-center gap-2 mt-2">
                  <div className="w-6 h-6 rounded-full bg-slate-800 text-white flex items-center justify-center text-xs font-bold">JD</div>
                  <p className="text-sm text-gray-900 font-medium">Jane Doe</p>
                </div>
              </div>
            </div>
          </div>

        </div>
      </div>
    </div>
  );
}
