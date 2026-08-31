"use client";

import { useState } from "react";

export default function AiToolsPage() {
  const [tools] = useState([
    { id: '1', name: 'KnowledgeRetrieval', desc: 'Retrieves policies via RAG', risk: 'LOW', approval: false, enabled: true },
    { id: '2', name: 'CreateServiceRequest', desc: 'Files a new request on behalf of a student', risk: 'LOW', approval: false, enabled: true },
    { id: '3', name: 'LabReservation', desc: 'Reserves lab equipment/space', risk: 'MEDIUM', approval: true, enabled: true },
    { id: '4', name: 'EscalateRequest', desc: 'Escalates a blocked request to administration', risk: 'MEDIUM', approval: true, enabled: true },
    { id: '5', name: 'GenerateCertificate', desc: 'Generates official university documents', risk: 'HIGH', approval: true, enabled: true },
    { id: '6', name: 'UpdateUserPermission', desc: 'Changes institutional roles', risk: 'HIGH', approval: true, enabled: false },
  ]);

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-slate-900">AI Tool Governance</h1>
        <p className="text-slate-500 mt-1">Configure which tools the Agentic AI can use, and when human approval is required.</p>
      </div>

      <div className="bg-white rounded-xl shadow-sm border border-slate-200 overflow-hidden">
        <div className="px-6 py-4 border-b border-slate-200 bg-slate-50 flex justify-between items-center">
          <h3 className="font-semibold text-slate-900">Agentic Tool Registry</h3>
          <div className="flex gap-2">
            <input type="text" placeholder="Search tools..." className="px-3 py-1.5 border border-slate-300 rounded-md text-sm outline-none focus:ring-2 focus:ring-blue-500" />
            <select className="px-3 py-1.5 border border-slate-300 rounded-md text-sm bg-white outline-none focus:ring-2 focus:ring-blue-500">
              <option>All Risk Levels</option>
              <option>LOW Risk</option>
              <option>MEDIUM Risk</option>
              <option>HIGH Risk</option>
            </select>
          </div>
        </div>
        
        <table className="w-full text-left border-collapse">
          <thead>
            <tr className="bg-slate-50 text-xs font-semibold text-slate-500 uppercase tracking-wider border-b border-slate-200">
              <th className="px-6 py-3">Tool Configuration</th>
              <th className="px-6 py-3">Risk Level</th>
              <th className="px-6 py-3">Human Approval</th>
              <th className="px-6 py-3">Status</th>
              <th className="px-6 py-3 text-right">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {tools.map((tool) => (
              <tr key={tool.id} className="hover:bg-slate-50">
                <td className="px-6 py-4">
                  <div className="font-bold text-slate-900 text-sm font-mono">{tool.name}</div>
                  <div className="text-slate-500 text-xs mt-1">{tool.desc}</div>
                </td>
                <td className="px-6 py-4">
                  <span className={`px-2.5 py-1 rounded-full text-xs font-bold ${
                    tool.risk === 'HIGH' ? 'bg-rose-100 text-rose-700' :
                    tool.risk === 'MEDIUM' ? 'bg-amber-100 text-amber-700' :
                    'bg-emerald-100 text-emerald-700'
                  }`}>
                    {tool.risk}
                  </span>
                </td>
                <td className="px-6 py-4">
                  {tool.approval ? 
                    <span className="text-sm font-medium text-slate-700 flex items-center gap-1"><span>🛡️</span> Required</span> : 
                    <span className="text-sm font-medium text-slate-500">Automatic</span>}
                </td>
                <td className="px-6 py-4">
                  <button 
                    className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors ${tool.enabled ? 'bg-blue-600' : 'bg-slate-200'}`}
                  >
                    <span className={`inline-block h-4 w-4 transform rounded-full bg-white transition-transform ${tool.enabled ? 'translate-x-6' : 'translate-x-1'}`} />
                  </button>
                </td>
                <td className="px-6 py-4 text-right">
                  <button className="text-sm font-semibold text-blue-600 hover:text-blue-800 border border-slate-200 px-3 py-1 rounded-md bg-white shadow-sm hover:shadow transition-all">
                    Configure
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <div className="bg-blue-50 border border-blue-200 rounded-xl p-6 flex gap-4 items-start">
        <span className="text-2xl">ℹ️</span>
        <div>
          <h4 className="font-bold text-blue-900">How Human-in-the-Loop works</h4>
          <p className="text-sm text-blue-800 mt-1">
            When the Agentic AI attempts to execute a tool marked as <strong>Approval: Required</strong>, it will instead halt execution, generate a Pending Approval request, and wait for an authorized human to verify the action. 
          </p>
        </div>
      </div>
    </div>
  );
}
