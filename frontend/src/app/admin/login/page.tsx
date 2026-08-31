"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";

export default function AdminLoginPage() {
  const router = useRouter();
  const [adminId, setAdminId] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");

    if (!adminId) {
      setError("Admin ID is required.");
      return;
    }

    if (!adminId.startsWith("ADM") || adminId.length < 6) {
      setError("Invalid administrator credentials.");
      return;
    }

    if (!password) {
      setError("Password is required.");
      return;
    }

    setLoading(true);

    try {
      const response = await fetch(`${process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3001'}/auth/login`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ instId: adminId, password, expectedRole: 'ADMIN' })
      });

      if (!response.ok) {
        const errData = await response.json();
        setError(errData.message || "Invalid administrator credentials.");
        return;
      }

      const data = await response.json();
      
      if (data.role !== 'ADMIN') {
        setError("Unauthorized: You do not have administrator privileges.");
        return;
      }

      document.cookie = `session=${data.accessToken}; path=/`;
      router.push("/admin/dashboard");
    } catch {
      setError("Failed to connect to the server.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-slate-900 flex items-center justify-center p-4">
      <div className="w-full max-w-md bg-white rounded-2xl shadow-2xl overflow-hidden">
        <div className="bg-slate-900 p-8 text-center border-b border-slate-800">
          <div className="w-16 h-16 bg-blue-600 rounded-2xl mx-auto flex items-center justify-center mb-4 shadow-lg shadow-blue-900/20">
            <span className="text-white text-3xl">🛡️</span>
          </div>
          <h1 className="text-2xl font-bold text-white tracking-tight">ADMINISTRATOR LOGIN</h1>
          <p className="text-slate-400 mt-2 text-sm">Secure Institutional Administration Portal</p>
        </div>

        <div className="p-8">
          {error && (
            <div className="bg-rose-50 border-l-4 border-rose-500 text-rose-700 p-4 rounded-md mb-6 text-sm font-medium">
              {error}
            </div>
          )}

          <form onSubmit={handleLogin} className="space-y-6">
            <div>
              <label className="block text-sm font-semibold text-slate-700 mb-2">Admin ID</label>
              <input
                type="text"
                value={adminId}
                onChange={(e) => setAdminId(e.target.value.toUpperCase())}
                placeholder="ADM001"
                className="w-full px-4 py-3 rounded-lg border border-slate-300 focus:ring-2 focus:ring-blue-600 focus:border-blue-600 outline-none transition-all text-slate-900"
                disabled={loading}
              />
            </div>

            <div>
              <label className="block text-sm font-semibold text-slate-700 mb-2">Password</label>
              <input
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="•••••••••••••"
                className="w-full px-4 py-3 rounded-lg border border-slate-300 focus:ring-2 focus:ring-blue-600 focus:border-blue-600 outline-none transition-all text-slate-900"
                disabled={loading}
              />
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full bg-blue-600 hover:bg-blue-700 text-white font-bold py-3 px-4 rounded-lg transition-colors shadow-md disabled:opacity-50 flex justify-center items-center"
            >
              {loading ? "Authenticating..." : "Sign In"}
            </button>
          </form>

          <div className="mt-6 text-center">
            <button className="text-sm font-medium text-slate-500 hover:text-slate-900 transition-colors">
              Forgot Password?
            </button>
          </div>
          
          <div className="mt-8 text-center text-xs text-slate-400">
            <p>Protected by Institutional Security Guard.</p>
            <p className="mt-1">Unauthorized access is strictly prohibited.</p>
          </div>
        </div>
      </div>
    </div>
  );
}
