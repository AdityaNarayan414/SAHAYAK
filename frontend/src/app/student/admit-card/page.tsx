

export default function AdmitCardPage() {
  return (
    <div className="max-w-4xl mx-auto space-y-6">
      
      <div>
        <h2 className="text-2xl font-bold text-slate-900">Examination Admit Card</h2>
        <p className="text-slate-500 mt-1">View and download your official examination credentials.</p>
      </div>

      <div className="bg-white rounded-2xl shadow-sm border border-slate-200 overflow-hidden p-8">
        
        {/* Admit Card Header */}
        <div className="border-b-2 border-slate-900 pb-6 mb-6 flex justify-between items-center">
          <div className="flex items-center gap-4">
            <div className="w-16 h-16 bg-blue-900 rounded flex items-center justify-center text-white font-black text-xl">
              SAHAYAK
            </div>
            <div>
              <h1 className="text-2xl font-black text-slate-900 uppercase tracking-widest">SAHAYAK Institute of Technology</h1>
              <p className="text-sm font-bold text-slate-600 uppercase">End Semester Examination - Spring 2026</p>
            </div>
          </div>
          <div className="w-24 h-32 bg-slate-100 border-2 border-slate-300 flex flex-col items-center justify-center">
            <span className="text-4xl text-slate-300">👤</span>
            <span className="text-[8px] text-slate-400 mt-2 uppercase font-bold text-center px-2">Official Photo</span>
          </div>
        </div>

        {/* Student Details */}
        <div className="grid grid-cols-2 gap-y-4 gap-x-8 mb-8 text-sm">
          <div>
            <span className="text-slate-500 font-bold uppercase text-xs w-32 inline-block">Student Name:</span>
            <span className="font-bold text-slate-900">Aditya Narayan Behera</span>
          </div>
          <div>
            <span className="text-slate-500 font-bold uppercase text-xs w-32 inline-block">Course/Branch:</span>
            <span className="font-bold text-slate-900">B.Tech / CSE</span>
          </div>
          <div>
            <span className="text-slate-500 font-bold uppercase text-xs w-32 inline-block">Student ID:</span>
            <span className="font-bold text-slate-900">STD001</span>
          </div>
          <div>
            <span className="text-slate-500 font-bold uppercase text-xs w-32 inline-block">Semester:</span>
            <span className="font-bold text-slate-900">Sixth (6)</span>
          </div>
          <div>
            <span className="text-slate-500 font-bold uppercase text-xs w-32 inline-block">Exam Center:</span>
            <span className="font-bold text-slate-900">Main Campus - Block C</span>
          </div>
        </div>

        {/* Schedule Table */}
        <div className="border border-slate-200 rounded-lg overflow-hidden mb-8">
          <table className="w-full text-sm text-left">
            <thead className="bg-slate-100 text-slate-700 font-bold uppercase text-xs">
              <tr>
                <th className="px-4 py-3">Date</th>
                <th className="px-4 py-3">Subject Code</th>
                <th className="px-4 py-3">Subject Name</th>
                <th className="px-4 py-3">Time</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-200 bg-white">
              <tr>
                <td className="px-4 py-3 font-medium">15 May 2026</td>
                <td className="px-4 py-3 font-mono text-xs">CS601</td>
                <td className="px-4 py-3">Artificial Intelligence</td>
                <td className="px-4 py-3">09:00 AM - 12:00 PM</td>
              </tr>
              <tr>
                <td className="px-4 py-3 font-medium">18 May 2026</td>
                <td className="px-4 py-3 font-mono text-xs">CS602</td>
                <td className="px-4 py-3">Compiler Design</td>
                <td className="px-4 py-3">09:00 AM - 12:00 PM</td>
              </tr>
              <tr>
                <td className="px-4 py-3 font-medium">21 May 2026</td>
                <td className="px-4 py-3 font-mono text-xs">CS603</td>
                <td className="px-4 py-3">Computer Networks</td>
                <td className="px-4 py-3">09:00 AM - 12:00 PM</td>
              </tr>
            </tbody>
          </table>
        </div>

        {/* Signatures */}
        <div className="flex justify-between items-end mt-12 px-8">
          <div className="text-center">
            <div className="w-32 border-b-2 border-slate-400 mb-2"></div>
            <p className="text-xs font-bold text-slate-600 uppercase">Candidate Signature</p>
          </div>
          <div className="text-center">
            <div className="w-32 border-b-2 border-slate-400 mb-2"></div>
            <p className="text-xs font-bold text-slate-600 uppercase">Controller of Exams</p>
          </div>
        </div>
      </div>

      <div className="flex justify-end gap-4">
        <button className="px-6 py-2.5 bg-slate-200 hover:bg-slate-300 text-slate-800 font-bold rounded-lg transition-colors">
          Print Admit Card
        </button>
        <button className="px-6 py-2.5 bg-blue-600 hover:bg-blue-700 text-white font-bold rounded-lg shadow-sm transition-colors flex items-center gap-2">
          <span>↓</span> Download PDF
        </button>
      </div>

    </div>
  );
}
