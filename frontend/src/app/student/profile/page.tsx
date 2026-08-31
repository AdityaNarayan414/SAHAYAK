"use client";

import { useState } from "react";

export default function StudentProfile() {
  const [phone, setPhone] = useState("+91 9876543210");
  const [email, setEmail] = useState("aditya.behera@sahayak.edu.in");
  const [address, setAddress] = useState("Hostel Block B, Room 204");
  const [isEditing, setIsEditing] = useState(false);

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      
      <div className="flex justify-between items-center">
        <div>
          <h2 className="text-2xl font-bold text-slate-900">My Profile</h2>
          <p className="text-slate-500 mt-1">Manage your contact information and view your institutional record.</p>
        </div>
        <button 
          onClick={() => setIsEditing(!isEditing)}
          className={`px-4 py-2 rounded-lg text-sm font-bold shadow-sm transition-colors ${
            isEditing ? "bg-slate-200 text-slate-700 hover:bg-slate-300" : "bg-blue-600 text-white hover:bg-blue-700"
          }`}
        >
          {isEditing ? "Cancel" : "Edit Details"}
        </button>
      </div>

      <div className="bg-white rounded-2xl shadow-sm border border-slate-200 overflow-hidden">
        
        {/* Header Profile Section */}
        <div className="p-8 border-b border-slate-100 flex items-center gap-6">
          <div className="w-24 h-24 bg-blue-100 rounded-full flex items-center justify-center text-4xl border-4 border-white shadow-sm font-bold text-blue-600">
            AB
          </div>
          <div>
            <h3 className="text-2xl font-black text-slate-900">Aditya Narayan Behera</h3>
            <div className="flex items-center gap-3 mt-2 text-sm">
              <span className="font-mono bg-slate-100 px-2 py-0.5 rounded text-slate-600 font-bold">STD001</span>
              <span className="text-slate-400">•</span>
              <span className="text-slate-600 font-medium">B.Tech Computer Science</span>
            </div>
          </div>
        </div>

        {/* Institutional Record (Read-Only) */}
        <div className="p-8 bg-slate-50/50">
          <h4 className="text-sm font-bold text-slate-900 mb-4 uppercase tracking-wider">Institutional Record (Uneditable)</h4>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-y-6 gap-x-12">
            <div>
              <p className="text-xs text-slate-500 mb-1 font-medium">Department</p>
              <p className="text-sm font-bold text-slate-900">Computer Science & Engineering</p>
            </div>
            <div>
              <p className="text-xs text-slate-500 mb-1 font-medium">Program / Batch</p>
              <p className="text-sm font-bold text-slate-900">B.Tech / 2024-2028</p>
            </div>
            <div>
              <p className="text-xs text-slate-500 mb-1 font-medium">Current Semester</p>
              <p className="text-sm font-bold text-slate-900">Semester 6</p>
            </div>
            <div>
              <p className="text-xs text-slate-500 mb-1 font-medium">Enrollment Status</p>
              <p className="text-sm font-bold text-green-700 bg-green-100 px-2 py-0.5 rounded inline-block">Active</p>
            </div>
          </div>
          <p className="text-xs text-slate-400 mt-6 italic">To request a correction to your institutional record, you must submit a formal &quot;Record Correction Request&quot; via the Services portal.</p>
        </div>

        {/* Contact Info (Editable) */}
        <div className="p-8 border-t border-slate-100">
          <div className="flex justify-between items-center mb-4">
            <h4 className="text-sm font-bold text-slate-900 uppercase tracking-wider">Contact Information</h4>
            {isEditing && (
              <button className="text-xs px-3 py-1 bg-green-600 hover:bg-green-700 text-white font-bold rounded shadow-sm">Save Changes</button>
            )}
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-y-6 gap-x-12">
            <div>
              <p className="text-xs text-slate-500 mb-1 font-medium">Phone Number</p>
              {isEditing ? (
                <input type="text" value={phone} onChange={e => setPhone(e.target.value)} className="w-full px-3 py-1.5 border border-slate-300 rounded text-sm focus:ring-2 focus:ring-blue-500 focus:outline-none" />
              ) : (
                <p className="text-sm font-bold text-slate-900">{phone}</p>
              )}
            </div>
            <div>
              <p className="text-xs text-slate-500 mb-1 font-medium">Contact Email</p>
              {isEditing ? (
                <input type="email" value={email} onChange={e => setEmail(e.target.value)} className="w-full px-3 py-1.5 border border-slate-300 rounded text-sm focus:ring-2 focus:ring-blue-500 focus:outline-none" />
              ) : (
                <p className="text-sm font-bold text-slate-900">{email}</p>
              )}
            </div>
            <div className="md:col-span-2">
              <p className="text-xs text-slate-500 mb-1 font-medium">Current Address / Hostel</p>
              {isEditing ? (
                <input type="text" value={address} onChange={e => setAddress(e.target.value)} className="w-full px-3 py-1.5 border border-slate-300 rounded text-sm focus:ring-2 focus:ring-blue-500 focus:outline-none" />
              ) : (
                <p className="text-sm font-bold text-slate-900">{address}</p>
              )}
            </div>
          </div>
        </div>

      </div>
    </div>
  );
}
