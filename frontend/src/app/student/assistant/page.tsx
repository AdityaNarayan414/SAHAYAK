"use client";

import { useState } from "react";
import Link from "next/link";

interface Message {
  id: string;
  role: 'user' | 'model';
  text: string;
  responseType?: string;
  contact?: string;
  sources?: Array<{ document: string; version: string; status: string }>;
  requestParams?: any;
  intent?: string;
  requestId?: string;
  approvalDetails?: any;
  agentActivity?: Array<{ step: string; status: string }>;
  toolExecutions?: Array<{ name: string; status: string }>;
}

export default function AssistantPage() {
  const [messages, setMessages] = useState<Message[]>([
    { 
      id: "1", 
      role: 'model', 
      text: 'Hello Aditya! I am the SAHAYAK Institutional AI Assistant. I can help you understand policies, check eligibility, and orchestrate service requests. How can I assist you today?' 
    }
  ]);
  const [input, setInput] = useState("");
  const [isTyping, setIsTyping] = useState(false);
  
  // Using a fixed conversation ID for demonstration
  const conversationId = "conv_demo_123";

  const handleSend = async (customText?: string) => {
    const textToSend = customText || input;
    if (!textToSend.trim()) return;

    const userMessage: Message = { id: Date.now().toString(), role: 'user', text: textToSend };
    setMessages(prev => [...prev, userMessage]);
    if (!customText) setInput('');
    setIsTyping(true);

    try {
      const token = document.cookie.split('; ').find(row => row.startsWith('session='))?.split('=')[1];
      const response = await fetch(`${process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3001'}/assistant/chat`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify({
          conversationId,
          message: userMessage.text
        })
      });

      if (!response.ok) {
        throw new Error('API Error');
      }

      const data = await response.json();
      
      const aiResponse: Message = {
        id: Date.now().toString(),
        role: 'model',
        text: data.text,
        responseType: data.responseType,
        contact: data.contact,
        sources: data.sources,
        requestParams: data.requestParams,
        intent: data.intent,
        requestId: data.requestId,
        approvalDetails: data.approvalDetails,
        agentActivity: data.agentActivity,
        toolExecutions: data.toolExecutions
      };

      setMessages(prev => [...prev, aiResponse]);
    } catch (error) {
      console.error(error);
      const errorMsg: Message = {
        id: Date.now().toString(),
        role: 'model',
        text: "I'm having trouble connecting to the backend service. Make sure the NestJS server is running."
      };
      setMessages(prev => [...prev, errorMsg]);
    } finally {
      setIsTyping(false);
    }
  };

  return (
    <div className="flex flex-col h-[calc(100vh-6rem)] max-w-4xl mx-auto bg-white rounded-2xl shadow-sm border border-slate-200 overflow-hidden">
      {/* Header */}
      <div className="px-6 py-4 border-b border-slate-200 bg-slate-50 flex justify-between items-center shrink-0">
        <div className="flex items-center gap-4">
          <div className="w-12 h-12 bg-blue-100 rounded-full flex items-center justify-center text-2xl border-2 border-white shadow-sm">
            🤖
          </div>
          <div>
            <h1 className="text-lg font-bold text-slate-900">SAHAYAK AI Assistant</h1>
            <p className="text-xs text-slate-500">Your intelligent assistant for institutional services</p>
          </div>
        </div>
        <div className="text-right">
          <p className="text-sm font-bold text-slate-900">Aditya Narayan Behera</p>
          <p className="text-xs font-mono text-slate-500">STD0001 • Student</p>
        </div>
      </div>

      {/* Chat Area */}
      <div className="flex-1 overflow-y-auto p-6 space-y-6 bg-slate-50/50">
        {messages.length === 1 && (
          <div className="flex gap-2 flex-wrap mb-8">
            <button onClick={() => handleSend("Apply for a Bonafide Certificate")} className="text-sm px-4 py-2 bg-white border border-slate-200 rounded-full text-slate-700 hover:border-blue-300 hover:text-blue-600 transition-colors shadow-sm font-medium">Apply for Service</button>
            <button onClick={() => handleSend("What documents do I need for a certificate?")} className="text-sm px-4 py-2 bg-white border border-slate-200 rounded-full text-slate-700 hover:border-blue-300 hover:text-blue-600 transition-colors shadow-sm font-medium">Check Policy</button>
            <button onClick={() => handleSend("Book lab 204 for tomorrow 10am")} className="text-sm px-4 py-2 bg-white border border-slate-200 rounded-full text-slate-700 hover:border-blue-300 hover:text-blue-600 transition-colors shadow-sm font-medium">Book Lab</button>
            <button onClick={() => handleSend("Report fan not working in bh4 room no 401")} className="text-sm px-4 py-2 bg-white border border-slate-200 rounded-full text-slate-700 hover:border-blue-300 hover:text-blue-600 transition-colors shadow-sm font-medium">Report an Issue</button>
          </div>
        )}

        {messages.map((msg) => (
          <div key={msg.id} className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}>
            <div className={`max-w-[85%] flex flex-col gap-2 ${msg.role === 'user' ? 'items-end' : 'items-start'}`}>
              
              {msg.role === 'model' && msg.agentActivity && msg.agentActivity.length > 0 && (
                <div className="flex flex-col gap-1 mb-1 ml-2">
                  {msg.agentActivity.map((activity, idx) => (
                    <div key={idx} className="flex items-center gap-1.5 text-[10px] text-slate-500 font-mono bg-slate-100/50 px-2 py-0.5 rounded-full border border-slate-200/50 w-fit">
                      <span className={activity.status === 'SUCCESS' ? 'text-green-500' : 'text-amber-500'}>
                        {activity.status === 'SUCCESS' ? '✓' : '⟳'}
                      </span>
                      {activity.step}
                    </div>
                  ))}
                </div>
              )}

              {/* Message Bubble */}
              <div className={`px-5 py-3.5 rounded-2xl ${
                msg.role === 'user' 
                  ? 'bg-blue-600 text-white rounded-tr-sm shadow-md' 
                  : msg.responseType === 'SAFETY_ALERT' ? 'bg-red-50 text-red-900 border border-red-200 rounded-tl-sm shadow-sm' 
                  : 'bg-white text-slate-800 border border-slate-200 rounded-tl-sm shadow-sm'
              }`}>
                <p className="text-sm leading-relaxed whitespace-pre-wrap">{msg.text}</p>
                
                {/* Embedded Contact info */}
                {msg.contact && (
                  <div className="mt-3 p-3 bg-red-100/50 border border-red-200 rounded-lg">
                    <p className="text-xs font-bold text-red-800 uppercase">Emergency Contact</p>
                    <p className="text-sm text-red-900 font-mono font-medium mt-0.5">{msg.contact}</p>
                  </div>
                )}
              </div>

              {/* Special Payload UI Components (Only for model messages) */}
              {msg.role === 'model' && (
                <div className="w-full flex flex-col gap-2">
                  
                  {/* Source Card */}
                  {msg.sources && msg.sources.map((src, idx) => (
                    <div key={idx} className="bg-white border border-slate-200 p-3 rounded-xl shadow-sm flex items-start gap-3 w-fit">
                      <div className="text-blue-500 text-lg">📄</div>
                      <div>
                        <h4 className="text-xs font-bold text-slate-900">Verified Policy: {src.document}</h4>
                        <p className="text-[10px] text-slate-500 font-mono mt-0.5">Version {src.version} • {src.status}</p>
                      </div>
                    </div>
                  ))}

                  {/* Confirmation Required Card */}
                  {msg.responseType === 'CONFIRMATION_REQUIRED' && (
                    <div className="bg-white border border-blue-200 p-4 rounded-xl shadow-sm w-full max-w-sm">
                      <div className="flex items-center gap-2 mb-3">
                        <span className="text-blue-600 bg-blue-100 w-6 h-6 flex items-center justify-center rounded-full text-xs font-bold">!</span>
                        <h4 className="text-sm font-bold text-slate-900">Confirm Action</h4>
                      </div>
                      <div className="bg-slate-50 p-3 rounded-lg border border-slate-100 mb-4">
                        <p className="text-xs font-bold text-slate-600 mb-2 uppercase tracking-wider">{msg.intent?.replace('_', ' ')}</p>
                        {Object.entries(msg.requestParams || {}).map(([key, value]) => (
                          <div key={key} className="flex justify-between items-start mb-1 text-xs">
                            <span className="text-slate-500 capitalize">{key}:</span>
                            <span className="text-slate-900 font-medium text-right max-w-[60%]">{value as string}</span>
                          </div>
                        ))}
                      </div>
                      <div className="flex gap-2">
                        <button onClick={() => handleSend("Yes, submit this request.")} className="flex-1 bg-blue-600 hover:bg-blue-700 text-white text-xs font-bold py-2 rounded-lg transition-colors">Confirm & Submit</button>
                        <button onClick={() => handleSend("No, cancel it.")} className="flex-1 bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-bold py-2 rounded-lg transition-colors">Cancel</button>
                      </div>
                    </div>
                  )}

                  {/* Action Completed */}
                  {msg.responseType === 'ACTION_COMPLETED' && msg.requestId && (
                    <div className="bg-green-50 border border-green-200 p-3 rounded-xl shadow-sm flex items-start gap-3 w-fit">
                      <div className="text-green-600 text-lg">✓</div>
                      <div>
                        <h4 className="text-xs font-bold text-green-900">Success</h4>
                        <p className="text-[10px] text-green-700 font-mono mt-0.5">Reference: {msg.requestId}</p>
                      </div>
                    </div>
                  )}

                  {/* Approval Required */}
                  {msg.responseType === 'APPROVAL_REQUIRED' && (
                     <div className="bg-white border-l-4 border-amber-400 p-4 rounded-r-xl shadow-sm max-w-sm">
                       <div className="flex justify-between items-start mb-2">
                         <span className="text-xs font-bold uppercase tracking-wider text-amber-600">Action Paused</span>
                         <span className="text-xs bg-slate-100 px-2 py-0.5 rounded text-slate-600 font-mono">RISK: HIGH</span>
                       </div>
                       <h4 className="text-sm font-bold text-slate-900">Pending Administrator Approval</h4>
                       <p className="text-xs text-slate-500 mt-1">This action has been flagged by the AI Governance module. It requires human verification.</p>
                     </div>
                  )}

                </div>
              )}

            </div>
          </div>
        ))}

        {isTyping && (
          <div className="flex justify-start">
            <div className="bg-white border border-slate-200 px-5 py-4 rounded-2xl rounded-tl-sm flex gap-1.5 items-center shadow-sm">
              <span className="w-2 h-2 bg-blue-400 rounded-full animate-bounce"></span>
              <span className="w-2 h-2 bg-blue-400 rounded-full animate-bounce" style={{ animationDelay: '0.2s' }}></span>
              <span className="w-2 h-2 bg-blue-400 rounded-full animate-bounce" style={{ animationDelay: '0.4s' }}></span>
            </div>
          </div>
        )}
      </div>

      {/* Input Area */}
      <div className="p-4 bg-white border-t border-slate-200 shrink-0">
        <div className="flex items-center gap-3 max-w-3xl mx-auto relative">
          <input 
            type="text" 
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={(e) => e.key === 'Enter' && handleSend()}
            placeholder="Message the AI Assistant..." 
            className="w-full pl-4 pr-14 py-3.5 bg-slate-50 border border-slate-200 rounded-xl outline-none focus:bg-white focus:border-blue-400 focus:ring-4 focus:ring-blue-50 transition-all text-sm"
          />
          <button 
            onClick={() => handleSend()}
            disabled={!input.trim()}
            className="absolute right-2 w-10 h-10 bg-blue-600 text-white rounded-lg flex items-center justify-center hover:bg-blue-700 disabled:opacity-50 disabled:hover:bg-blue-600 transition-colors shadow-sm"
          >
            ↑
          </button>
        </div>
        <p className="text-center text-[10px] text-slate-400 mt-3">
          AI can make mistakes. The backend enforces all actual policies and approvals.
        </p>
      </div>
    </div>
  );
}
