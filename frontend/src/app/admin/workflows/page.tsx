"use client";

import { useEffect, useState } from "react";

export default function WorkflowsPage() {
  const [workflows, setWorkflows] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [isCreating, setIsCreating] = useState(false);
  const [editingWorkflow, setEditingWorkflow] = useState<any>(null);
  
  const [formName, setFormName] = useState("");
  const [formService, setFormService] = useState("");

  useEffect(() => {
    fetchWorkflows();
  }, []);

  const fetchWorkflows = async () => {
    try {
      const token = document.cookie.split('; ').find(row => row.startsWith('session='))?.split('=')[1];
      const res = await fetch(`${process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3001'}/admin/dashboard/stats`, {
        headers: { 'Authorization': `Bearer ${token}` }
      });
      // Workflows aren't explicitly exported in the current simple API, so we will use a mocked list for display
      // combined with the backend endpoint we added for saving.
      // In a real app we'd add `GET /admin/workflows`.
      setWorkflows([
        { id: "wf-1", name: "Bonafide Certificate Pipeline", serviceId: "srv_bonafide", version: "v2.1", status: "Active" },
        { id: "wf-2", name: "Hostel Allocation Protocol", serviceId: "srv_hostel", version: "v1.4", status: "Active" },
      ]);
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  };

  const handleCreateNew = () => {
    setIsCreating(true);
    setEditingWorkflow(null);
    setFormName("");
    setFormService("");
  };

  const handleSelectWorkflow = (wf: any) => {
    setIsCreating(false);
    setEditingWorkflow(wf);
    setFormName(wf.name);
    setFormService(wf.serviceId);
  };

  const handleDiscard = () => {
    setIsCreating(false);
    if (editingWorkflow) {
      setFormName(editingWorkflow.name);
      setFormService(editingWorkflow.serviceId);
    } else {
      setEditingWorkflow(null);
    }
  };

  const handleSave = async () => {
    if (!formName) return alert("Name is required");
    try {
      const token = document.cookie.split('; ').find(row => row.startsWith('session='))?.split('=')[1];
      const res = await fetch(`${process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3001'}/admin/workflows`, {
        method: 'POST',
        headers: { 
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({ name: formName, serviceId: formService })
      });
      if (res.ok) {
        alert("Workflow saved successfully!");
        const { workflow } = await res.json();
        if (isCreating) {
          setWorkflows([...workflows, { ...workflow, version: "v1.0", status: "Active" }]);
          setIsCreating(false);
        } else {
          setWorkflows(workflows.map(w => w.id === editingWorkflow.id ? { ...w, name: formName } : w));
        }
      } else {
        alert("Failed to save workflow.");
      }
    } catch (e) {
      console.error(e);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-end">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">Workflow Configurations</h1>
          <p className="text-slate-500 mt-1">Design multi-level approval stages for high-risk operations.</p>
        </div>
        <button onClick={handleCreateNew} className="px-4 py-2 bg-blue-600 text-white font-bold text-sm rounded-lg shadow-sm hover:bg-blue-700 transition-colors">
          + Create Workflow
        </button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        
        {/* Workflows List */}
        <div className="lg:col-span-1 space-y-3">
          {workflows.map(wf => (
            <div 
              key={wf.id} 
              onClick={() => handleSelectWorkflow(wf)}
              className={`p-4 bg-white rounded-xl border shadow-sm cursor-pointer transition-all group ${editingWorkflow?.id === wf.id ? 'border-blue-500 ring-2 ring-blue-100' : 'border-slate-200 hover:border-blue-400'}`}
            >
              <div className="flex justify-between items-start">
                <h3 className="font-bold text-slate-900 group-hover:text-blue-600 transition-colors">{wf.name}</h3>
                <span className="text-[10px] uppercase font-bold bg-emerald-100 text-emerald-700 px-2 py-0.5 rounded-full tracking-wider">{wf.status}</span>
              </div>
              <p className="text-sm text-slate-500 mt-1">{wf.serviceId}</p>
              <div className="mt-3 flex gap-2">
                <span className="text-xs font-mono bg-slate-100 text-slate-600 px-2 py-1 rounded">{wf.version}</span>
              </div>
            </div>
          ))}
        </div>

        {/* Workflow Editor */}
        {(editingWorkflow || isCreating) && (
          <div className="lg:col-span-2 bg-white rounded-xl border border-slate-200 shadow-sm flex flex-col h-full overflow-hidden">
            <div className="px-6 py-4 border-b border-slate-100 bg-slate-50 flex justify-between items-center">
              <div>
                <input 
                  type="text" 
                  value={formName} 
                  onChange={(e) => setFormName(e.target.value)}
                  className="font-bold text-slate-900 bg-transparent border-b border-slate-300 focus:border-blue-500 outline-none w-64"
                  placeholder="Workflow Name"
                />
                <p className="text-xs text-slate-500 font-mono mt-1">Version {editingWorkflow?.version || '1.0'} • Draft</p>
              </div>
              <div className="flex gap-2">
                <button onClick={handleDiscard} className="px-3 py-1.5 text-sm font-medium border border-slate-300 rounded hover:bg-white bg-slate-50 text-slate-700">Discard Changes</button>
                <button onClick={handleSave} className="px-3 py-1.5 text-sm font-bold bg-slate-900 text-white rounded hover:bg-black">Save Workflow</button>
              </div>
            </div>
            
            <div className="p-8 flex-1 bg-slate-50/50">
              <div className="max-w-md mx-auto relative">
                <div className="absolute left-8 top-0 bottom-0 w-0.5 bg-blue-200"></div>

                {/* Stage 1 */}
                <div className="relative flex items-start gap-4 mb-8">
                  <div className="w-16 h-16 rounded-full bg-blue-100 border-4 border-white flex items-center justify-center shadow-sm shrink-0 z-10 text-2xl">
                    🤖
                  </div>
                  <div className="pt-2">
                    <h4 className="font-bold text-slate-900 text-sm">Agentic Request Created</h4>
                    <p className="text-xs text-slate-500 mt-1">Automatic entry point.</p>
                  </div>
                </div>

                {/* Stage 2 */}
                <div className="relative flex items-start gap-4 mb-8">
                  <div className="w-16 h-16 rounded-full bg-indigo-100 border-4 border-white flex items-center justify-center shadow-sm shrink-0 z-10 text-2xl">
                    🔎
                  </div>
                  <div className="pt-2 w-full">
                    <h4 className="font-bold text-slate-900 text-sm">AI Verification Stage</h4>
                    <div className="bg-white p-3 rounded-lg border border-slate-200 shadow-sm mt-2 text-xs text-slate-600 font-medium">
                      <div className="flex justify-between items-center mb-1">
                        <span>RAG Policy Check</span> <span className="bg-emerald-100 text-emerald-700 px-2 py-0.5 rounded">Required</span>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
