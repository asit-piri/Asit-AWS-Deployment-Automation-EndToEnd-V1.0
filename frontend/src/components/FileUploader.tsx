"use client";

import React, { useRef, useState } from 'react';
import { UploadCloud, File as FileIcon, X, Loader2 } from 'lucide-react';
import { uploadDocument, UploadedFile } from '../lib/api';

interface FileUploaderProps {
  sessionId: string;
  onUploadSuccess: (file: UploadedFile) => void;
}

export default function FileUploader({ sessionId, onUploadSuccess }: FileUploaderProps) {
  const [isUploading, setIsUploading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setIsUploading(true);
    setError(null);

    try {
      // Typically you might validate file type or size here.
      const uploadedFile = await uploadDocument(file, sessionId);
      onUploadSuccess(uploadedFile);
    } catch (err: any) {
      setError(err.message || 'Error uploading file');
    } finally {
      setIsUploading(false);
      // Reset input so the same file can be uploaded again if needed
      if (fileInputRef.current) {
        fileInputRef.current.value = '';
      }
    }
  };

  return (
    <div className="flex items-center">
      <input
        type="file"
        ref={fileInputRef}
        onChange={handleFileChange}
        className="hidden"
        accept=".pdf,.docx,.xlsx,.txt,image/*"
      />
      
      <button
        type="button"
        onClick={() => fileInputRef.current?.click()}
        disabled={isUploading}
        className="p-2 rounded-full hover:bg-gray-800 text-gray-400 hover:text-white transition-colors disabled:opacity-50"
        title="Upload file"
      >
        {isUploading ? (
          <Loader2 className="w-5 h-5 animate-spin" />
        ) : (
          <UploadCloud className="w-5 h-5" />
        )}
      </button>

      {error && (
        <span className="text-red-500 text-xs ml-2 absolute -top-6 left-0 bg-gray-900 border border-red-900 px-2 py-1 rounded">
          {error}
          <X className="w-3 h-3 inline ml-1 cursor-pointer" onClick={() => setError(null)} />
        </span>
      )}
    </div>
  );
}
