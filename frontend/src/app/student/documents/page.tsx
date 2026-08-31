"use client";

import { useEffect, useState, useRef } from 'react';

export default function StudentDocumentsPage() {
  const [documents, setDocuments] = useState<any[]>([]);
  const [uploading, setUploading] = useState(false);
  const [loading, setLoading] = useState(true);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const fetchDocuments = async () => {
    try {
      const token = document.cookie.split('; ').find(row => row.startsWith('session='))?.split('=')[1];
      const res = await fetch(`${process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3001'}/student/documents`, {
        headers: {
          'Authorization': `Bearer ${token}`
        }
      });
      if (res.ok) {
        const data = await res.json();
        setDocuments(data);
      }
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchDocuments();
  }, []);

  const handleUploadClick = () => {
    fileInputRef.current?.click();
  };

  const onFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      setUploading(true);
      try {
        const token = document.cookie.split('; ').find(row => row.startsWith('session='))?.split('=')[1];
        
        // For a real app we would use FormData to upload the file to S3 via backend.
        // For this task, we will simulate the file upload by sending JSON with metadata.
        // The backend expects { name, category, fileData }.

        const reader = new FileReader();
        reader.onloadend = async () => {
          const res = await fetch(`${process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3001'}/student/documents/upload`, {
            method: 'POST',
            headers: {
              'Content-Type': 'application/json',
              'Authorization': `Bearer ${token}`
            },
            body: JSON.stringify({
              name: file.name,
              category: 'General',
              fileData: reader.result // base64 string
            })
          });

          if (res.ok) {
            alert(`File ${file.name} uploaded successfully!`);
            fetchDocuments();
          } else {
            alert(`Failed to upload ${file.name}.`);
          }
          setUploading(false);
        };
        reader.readAsDataURL(file);

      } catch (err) {
        console.error(err);
        alert('An error occurred during upload.');
        setUploading(false);
      }
    }
  };

  return (
    <div className="max-w-6xl mx-auto space-y-6">
      <input 
        type="file" 
        ref={fileInputRef} 
        onChange={onFileChange} 
        className="hidden" 
        accept="application/pdf,image/jpeg,image/png" 
      />
      
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h2 className="text-2xl font-bold text-slate-900">Document Vault</h2>
          <p className="text-slate-500 mt-1">Upload and manage verification documents securely.</p>
        </div>
        <button onClick={handleUploadClick} disabled={uploading} className="px-4 py-2 bg-blue-600 hover:bg-blue-700 disabled:bg-blue-400 text-white font-bold rounded-lg shadow-sm transition-colors flex items-center gap-2">
          <span>+</span> {uploading ? 'Uploading...' : 'Upload Document'}
        </button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        
        {loading ? (
          <div className="col-span-full p-8 text-center text-slate-500">Loading documents...</div>
        ) : (
          documents.map(doc => (
            <div key={doc.id} className={`bg-white rounded-2xl shadow-sm border ${doc.status === 'REJECTED' ? 'border-rose-200' : 'border-slate-200'} overflow-hidden flex flex-col relative`}>
              <div className={`p-4 border-b ${doc.status === 'REJECTED' ? 'border-rose-100 bg-rose-50' : 'border-slate-100'} flex justify-between items-center`}>
                <span className={`px-2 py-0.5 text-[10px] font-bold rounded uppercase flex items-center gap-1
                  ${doc.status === 'VERIFIED' ? 'bg-green-100 text-green-700' : ''}
                  ${doc.status === 'PENDING' ? 'bg-amber-100 text-amber-700' : ''}
                  ${doc.status === 'REJECTED' ? 'bg-rose-100 text-rose-700' : ''}
                `}>
                  {doc.status === 'REJECTED' && <span>⚠</span>} {doc.status}
                </span>
                <span className="text-xs text-slate-400">{new Date(doc.createdAt).toLocaleDateString()}</span>
              </div>
              <div className="p-6 flex-1 flex flex-col items-center justify-center text-center">
                <span className="text-4xl text-slate-300 mb-4">{doc.name.endsWith('.pdf') ? '📄' : '🖼️'}</span>
                <h3 className="font-bold text-slate-900 mb-1">{doc.name}</h3>
                <p className="text-xs text-slate-500 mb-4">{doc.category}</p>
                <div className="w-full bg-slate-50 rounded border border-slate-100 p-2 text-xs font-mono text-slate-500 truncate" title={doc.url}>
                  {doc.url.split('/').pop()}
                </div>
              </div>
              <div className="p-4 bg-slate-50 border-t border-slate-100 flex gap-2">
                <button className="flex-1 px-3 py-1.5 bg-white border border-slate-200 hover:border-slate-300 text-slate-700 font-bold text-xs rounded shadow-sm transition-colors">
                  Preview
                </button>
                <button className="px-3 py-1.5 bg-white border border-slate-200 hover:border-blue-500 hover:text-blue-600 text-slate-700 font-bold text-xs rounded shadow-sm transition-colors">
                  ↓
                </button>
              </div>
            </div>
          ))
        )}

        {/* Upload Placeholder */}
        <div onClick={handleUploadClick} className="bg-slate-50 rounded-2xl border-2 border-dashed border-slate-300 overflow-hidden flex flex-col items-center justify-center p-8 text-center hover:border-blue-400 hover:bg-blue-50 transition-colors cursor-pointer group min-h-[280px]">
          <div className="w-16 h-16 bg-white rounded-full flex items-center justify-center shadow-sm mb-4 text-2xl text-slate-400 group-hover:text-blue-500 transition-colors">
            ↑
          </div>
          <h3 className="font-bold text-slate-700 mb-1">Drag and drop file</h3>
          <p className="text-xs text-slate-500 mb-4">PDF, JPG, or PNG (Max 5MB)</p>
          <span className="text-sm font-bold text-blue-600">Browse Files</span>
        </div>

      </div>
    </div>
  );
}
