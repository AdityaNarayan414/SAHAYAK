"use client";

import { useEffect, useState } from "react";

export default function SettingsPage() {
  const [settings, setSettings] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchSettings();
  }, []);

  const fetchSettings = async () => {
    try {
      const token = document.cookie.split('; ').find(row => row.startsWith('session='))?.split('=')[1];
      const res = await fetch(`${process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3001'}/admin/settings`, {
        headers: { 'Authorization': `Bearer ${token}` }
      });
      if (res.ok) setSettings(await res.json());
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  };

  const getSettingValue = (key: string, defaultVal: string) => {
    const s = settings.find(s => s.key === key);
    return s ? s.value : defaultVal;
  };

  const updateSetting = async (key: string, value: string) => {
    // Optimistic update
    const previousSettings = [...settings];
    const exists = settings.find(s => s.key === key);
    if (exists) {
      setSettings(settings.map(s => s.key === key ? { ...s, value } : s));
    } else {
      setSettings([...settings, { key, value }]);
    }

    try {
      const token = document.cookie.split('; ').find(row => row.startsWith('session='))?.split('=')[1];
      const res = await fetch(`${process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3001'}/admin/settings`, {
        method: 'POST',
        headers: { 
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({ key, value })
      });
      if (!res.ok) throw new Error("Failed to update");
    } catch (e) {
      console.error(e);
      alert("Failed to update setting.");
      setSettings(previousSettings);
    }
  };

  if (loading) return <div className="p-8 text-center text-slate-500">Loading settings...</div>;

  const mfaEnabled = getSettingValue("REQUIRE_MFA", "false") === "true";
  const sessionTimeout = getSettingValue("SESSION_TIMEOUT_MINUTES", "30");
  const aiEnabled = getSettingValue("AI_AGENT_ENABLED", "true") === "true";
  const confidenceThreshold = getSettingValue("AI_CONFIDENCE_THRESHOLD", "85");

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-slate-900">System Settings</h1>
        <p className="text-slate-500 mt-1">Configure global application parameters.</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Security Settings */}
        <div className="bg-white rounded-xl shadow-sm border border-slate-200 overflow-hidden">
          <div className="px-6 py-4 border-b border-slate-100 bg-slate-50">
            <h2 className="font-bold text-slate-900">Security & Access</h2>
          </div>
          <div className="p-6 space-y-6">
            <div className="flex justify-between items-center">
              <div>
                <h4 className="text-sm font-bold text-slate-900">Multi-Factor Authentication</h4>
                <p className="text-xs text-slate-500 mt-1">Require MFA for all Admin and Staff logins.</p>
              </div>
              <button 
                onClick={() => updateSetting("REQUIRE_MFA", mfaEnabled ? "false" : "true")}
                className={`w-12 h-6 rounded-full transition-colors relative ${mfaEnabled ? 'bg-blue-600' : 'bg-slate-300'}`}
              >
                <div className={`absolute top-1 w-4 h-4 rounded-full bg-white transition-all ${mfaEnabled ? 'left-7' : 'left-1'}`}></div>
              </button>
            </div>

            <div className="flex justify-between items-center">
              <div>
                <h4 className="text-sm font-bold text-slate-900">Session Timeout</h4>
                <p className="text-xs text-slate-500 mt-1">Automatically log out idle users after minutes.</p>
              </div>
              <input 
                type="number" 
                value={sessionTimeout} 
                onChange={(e) => updateSetting("SESSION_TIMEOUT_MINUTES", e.target.value)}
                className="w-20 px-3 py-1.5 border border-slate-300 rounded text-sm outline-none focus:border-blue-500" 
              />
            </div>
          </div>
        </div>

        {/* AI Agent Configuration */}
        <div className="bg-white rounded-xl shadow-sm border border-slate-200 overflow-hidden">
          <div className="px-6 py-4 border-b border-slate-100 bg-slate-50">
            <h2 className="font-bold text-slate-900">Agentic AI Configuration</h2>
          </div>
          <div className="p-6 space-y-6">
            <div className="flex justify-between items-center">
              <div>
                <h4 className="text-sm font-bold text-slate-900">Enable Autonomous Agent</h4>
                <p className="text-xs text-slate-500 mt-1">Allow AI to parse requests and trigger workflows.</p>
              </div>
              <button 
                onClick={() => updateSetting("AI_AGENT_ENABLED", aiEnabled ? "false" : "true")}
                className={`w-12 h-6 rounded-full transition-colors relative ${aiEnabled ? 'bg-emerald-600' : 'bg-slate-300'}`}
              >
                <div className={`absolute top-1 w-4 h-4 rounded-full bg-white transition-all ${aiEnabled ? 'left-7' : 'left-1'}`}></div>
              </button>
            </div>

            <div className="flex justify-between items-center">
              <div>
                <h4 className="text-sm font-bold text-slate-900">Approval Confidence Threshold</h4>
                <p className="text-xs text-slate-500 mt-1">Minimum certainty % required to skip human review.</p>
              </div>
              <div className="flex items-center gap-2">
                <input 
                  type="range" 
                  min="50" max="100" 
                  value={confidenceThreshold}
                  onChange={(e) => updateSetting("AI_CONFIDENCE_THRESHOLD", e.target.value)}
                  className="w-24 accent-blue-600" 
                />
                <span className="text-sm font-bold text-slate-700">{confidenceThreshold}%</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
