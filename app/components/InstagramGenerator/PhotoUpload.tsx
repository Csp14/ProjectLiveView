'use client';

import React, { useCallback, useState } from 'react';
import { useDropzone } from 'react-dropzone';

interface PhotoUploadProps {
  onImageUpload: (file: File) => void;
  onRemoveImage: () => void;
  imagePreview: string | null;
}

export default function PhotoUpload({ 
  onImageUpload, 
  onRemoveImage, 
  imagePreview 
}: PhotoUploadProps) {
  const [error, setError] = useState<string | null>(null);
  
  const onDrop = useCallback((acceptedFiles: File[]) => {
    const file = acceptedFiles[0];
    
    if (!file) {
      setError('No file selected');
      return;
    }
    
    // Validate file size (5MB max)
    const maxSize = 5 * 1024 * 1024; // 5MB
    if (file.size > maxSize) {
      setError('Image size exceeds 5MB limit');
      return;
    }
    
    // Validate file type
    const allowedTypes = ['image/jpeg', 'image/png', 'image/jpg'];
    if (!allowedTypes.includes(file.type)) {
      setError('Only JPG and PNG images are allowed');
      return;
    }
    
    setError(null);
    onImageUpload(file);
  }, [onImageUpload]);

  const { getRootProps, getInputProps, isDragActive } = useDropzone({
    onDrop,
    accept: {
      'image/jpeg': ['.jpeg', '.jpg'],
      'image/png': ['.png']
    },
    maxFiles: 1,
    maxSize: 5 * 1024 * 1024, // 5MB
  });

  return (
    <div className="space-y-4">
      {/* Dropzone */}
      <div
        {...getRootProps()}
        className={`border-2 border-dashed rounded-lg p-8 text-center cursor-pointer transition-colors ${
          isDragActive
            ? 'border-blue-500 bg-blue-50 dark:bg-blue-950'
            : 'border-zinc-300 dark:border-zinc-700 hover:border-zinc-400 dark:hover:border-zinc-600'
        }`}
      >
        <input {...getInputProps()} />
        {imagePreview ? (
          <div className="space-y-4">
            <div className="relative inline-block">
              <img
                src={imagePreview}
                alt="Preview"
                className="max-w-full max-h-64 rounded-lg object-contain"
              />
            </div>
            <button
              onClick={(e) => {
                e.stopPropagation();
                onRemoveImage();
              }}
              className="mt-4 px-4 py-2 bg-red-500 hover:bg-red-600 text-white rounded-lg font-medium transition-colors"
            >
              Remove Image
            </button>
          </div>
        ) : (
          <div className="space-y-2">
            <p className="text-zinc-600 dark:text-zinc-400">
              {isDragActive 
                ? 'Drop the image here...' 
                : 'Drag & drop an image here, or click to browse'}
            </p>
            <p className="text-sm text-zinc-500 dark:text-zinc-500">
              JPG/PNG, max 5MB
            </p>
          </div>
        )}
      </div>

      {/* Error Display */}
      {error && (
        <div className="text-red-600 dark:text-red-400 text-sm">
          {error}
        </div>
      )}

      {/* File Info */}
      {imagePreview && (
        <div className="text-sm text-zinc-600 dark:text-zinc-400">
          <p>File ready: {imagePreview.split(',')[0].split(':')[1].split(';')[0]}</p>
          <p>Size: {(new Blob([imagePreview]).size / 1024 / 1024).toFixed(2)} MB</p>
        </div>
      )}
    </div>
  );
}