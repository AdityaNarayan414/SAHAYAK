"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";

export default function LoginPage() {
  const router = useRouter();
  const [instId, setInstId] = useState("");
  const [password, setPassword] = useState("");
  const [roleMode, setRoleMode] = useState<"STUDENT"|"STAFF"|"ADMIN">("STUDENT");
  const [error, setError] = useState("");

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");

    // Institutional ID Validation
    const isStudent = /^STD\d{3,4}$/.test(instId.toUpperCase());
    const isStaff = /^STF\d{3}$/.test(instId.toUpperCase());
    const isAdmin = /^ADM\d{3}$/.test(instId.toUpperCase());

    if (roleMode === "STUDENT" && !isStudent) {
      setError("Invalid Student ID. Must be format STD000 - STD9999.");
      return;
    }
    if (roleMode === "STAFF" && !isStaff) {
      setError("Invalid Staff ID. Must be format STF000 - STF999.");
      return;
    }
    if (roleMode === "ADMIN" && !isAdmin) {
      setError("Invalid Admin ID. Must be format ADM000 - ADM999.");
      return;
    }

    try {
      const response = await fetch(`${process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3001'}/auth/login`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ instId, password, expectedRole: roleMode })
      });

      if (!response.ok) {
        const errData = await response.json();
        setError(errData.message || "Invalid institutional ID or password.");
        return;
      }

      const data = await response.json();
      document.cookie = `session=${data.accessToken}; path=/`;

      if (data.role === 'STUDENT') {
        router.push("/student/dashboard");
      } else if (data.role === 'STAFF') {
        router.push("/staff/dashboard");
      } else if (data.role === 'ADMIN') {
        router.push("/admin/dashboard");
      }
    } catch {
      setError("Failed to connect to the server.");
    }
  };

  return (
    <div className="min-h-screen bg-slate-50 flex flex-col justify-center py-12 sm:px-6 lg:px-8">
      <div className="sm:mx-auto sm:w-full sm:max-w-md">
        <h2 className="mt-6 text-center text-3xl font-extrabold text-slate-900">
          Institutional Login
        </h2>
        <p className="mt-2 text-center text-sm text-slate-600">
          SAHAYAK Agentic Services Platform
        </p>
      </div>

      <div className="mt-8 flex justify-center space-x-4">
        <button 
          onClick={() => setRoleMode("STUDENT")}
          className={`px-4 py-2 text-sm font-bold rounded-lg ${roleMode === 'STUDENT' ? 'bg-blue-600 text-white' : 'bg-white text-slate-600 border border-slate-200 hover:bg-slate-50'}`}
        >
          Student Login
        </button>
        <button 
          onClick={() => setRoleMode("STAFF")}
          className={`px-4 py-2 text-sm font-bold rounded-lg ${roleMode === 'STAFF' ? 'bg-blue-600 text-white' : 'bg-white text-slate-600 border border-slate-200 hover:bg-slate-50'}`}
        >
          Staff Login
        </button>
      </div>

      <div className="mt-8 sm:mx-auto sm:w-full sm:max-w-md">
        <div className="bg-white py-8 px-4 shadow-sm border border-slate-200 sm:rounded-xl sm:px-10">
          <form className="space-y-6" onSubmit={handleLogin}>
            {error && (
              <div className="bg-rose-50 border border-rose-200 text-rose-700 px-4 py-3 rounded-lg text-sm">
                {error}
              </div>
            )}
            
            <div>
              <label className="block text-sm font-medium text-slate-700">
                {roleMode === "STUDENT" ? "Student ID" : "Staff ID"}
              </label>
              <div className="mt-1">
                <input
                  type="text"
                  required
                  placeholder={roleMode === "STUDENT" ? "e.g. STD001" : "e.g. STF001"}
                  name="email"
                  data-test-id="login-email"
                  value={instId}
                  onChange={(e) => setInstId(e.target.value)}
                  className="appearance-none block w-full px-3 py-2 border border-slate-300 rounded-lg shadow-sm placeholder-slate-400 focus:outline-none focus:ring-blue-500 focus:border-blue-500 sm:text-sm"
                />
              </div>
            </div>

            <div>
              <label className="block text-sm font-medium text-slate-700">
                Password
              </label>
              <div className="mt-1">
                <input
                  type="password"
                  required
                  name="password"
                  data-test-id="login-password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="appearance-none block w-full px-3 py-2 border border-slate-300 rounded-lg shadow-sm placeholder-slate-400 focus:outline-none focus:ring-blue-500 focus:border-blue-500 sm:text-sm"
                />
              </div>
            </div>

            <div className="flex items-center justify-between">
              <div className="text-sm">
                <a href="#" className="font-medium text-blue-600 hover:text-blue-500">
                  Forgot Password?
                </a>
              </div>
            </div>

            <div>
              <button
                type="submit"
                className="w-full flex justify-center py-2.5 px-4 border border-transparent rounded-lg shadow-sm text-sm font-bold text-white bg-blue-600 hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500"
              >
                Sign In
              </button>
            </div>
          </form>

          <div className="mt-6">
            <div className="relative">
              <div className="absolute inset-0 flex items-center">
                <div className="w-full border-t border-slate-300" />
              </div>
              <div className="relative flex justify-center text-sm">
                <span className="px-2 bg-white text-slate-500">New user?</span>
              </div>
            </div>

            <div className="mt-6">
              <Link href="/setup" className="w-full flex justify-center py-2.5 px-4 border border-slate-300 rounded-lg shadow-sm text-sm font-bold text-slate-700 bg-white hover:bg-slate-50 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500">
                First-time account setup
              </Link>
            </div>
            
            <p className="mt-4 text-xs text-center text-slate-400">
              Note: Account creation requires a pre-provisioned Institutional ID. Public registration is not permitted.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
