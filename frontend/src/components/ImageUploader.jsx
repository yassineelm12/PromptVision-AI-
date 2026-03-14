'use client';

import { useCallback, useState } from 'react';
import { useDropzone } from 'react-dropzone';
import { Upload, ImageIcon, X, Loader2 } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';

export default function ImageUploader({ onUpload, isLoading }) {
  const [preview, setPreview] = useState(null);

  const onDrop = useCallback((acceptedFiles) => {
    const file = acceptedFiles[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        setPreview(reader.result);
      };
      reader.readAsDataURL(file);
      onUpload(file);
    }
  }, [onUpload]);

  const { getRootProps, getInputProps, isDragActive } = useDropzone({
    onDrop,
    accept: {
      'image/*': ['.png', '.jpg', '.jpeg', '.webp', '.gif']
    },
    maxFiles: 1,
    disabled: isLoading
  });

  const clearPreview = () => {
    setPreview(null);
    onUpload(null);
  };

  return (
    <div className="w-full max-w-3xl mx-auto">
      <AnimatePresence mode="wait">
        {preview ? (
          <motion.div
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.95 }}
            className="relative rounded-2xl overflow-hidden bg-gray-900 border border-gray-800"
          >
            <img
              src={preview}
              alt="Preview"
              className="w-full h-96 object-contain bg-gray-950"
            />
            {!isLoading && (
              <button
                onClick={clearPreview}
                className="absolute top-4 right-4 p-2 bg-gray-900/90 hover:bg-red-600 rounded-full transition-colors"
              >
                <X className="h-5 w-5 text-white" />
              </button>
            )}
            {isLoading && (
              <div className="absolute inset-0 bg-gray-900/80 flex items-center justify-center">
                <div className="text-center">
                  <Loader2 className="h-10 w-10 text-blue-500 animate-spin mx-auto mb-4" />
                  <p className="text-lg font-medium">Analyzing image with AI...</p>
                  <p className="text-sm text-gray-400 mt-2">Extracting details, style, and composition</p>
                </div>
              </div>
            )}
          </motion.div>
        ) : (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -20 }}
            {...getRootProps()}
            className={`
              relative border-2 border-dashed rounded-2xl p-12 text-center cursor-pointer transition-all
              ${isDragActive 
                ? 'border-blue-500 bg-blue-500/10' 
                : 'border-gray-700 hover:border-gray-600 bg-gray-900/50 hover:bg-gray-900'
              }
            `}
          >
            <input {...getInputProps()} />
            <div className="flex flex-col items-center gap-4">
              <div className={`
                p-4 rounded-full 
                ${isDragActive ? 'bg-blue-500/20 text-blue-400' : 'bg-gray-800 text-gray-400'}
              `}>
                {isDragActive ? (
                  <ImageIcon className="h-8 w-8" />
                ) : (
                  <Upload className="h-8 w-8" />
                )}
              </div>
              <div>
                <p className="text-lg font-medium text-white mb-2">
                  {isDragActive ? 'Drop your image here' : 'Drag & drop your image here'}
                </p>
                <p className="text-sm text-gray-400">
                  or click to browse (PNG, JPG, WebP up to 10MB)
                </p>
              </div>
              <button className="mt-4 px-6 py-2 bg-gray-800 hover:bg-gray-700 rounded-lg text-sm font-medium transition-colors">
                Select Image
              </button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}