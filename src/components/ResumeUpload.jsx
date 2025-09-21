// src/components/ResumeUpload.jsx - DRAG & DROP UPLOAD
import React, { useCallback, useState } from 'react';
import { useDropzone } from 'react-dropzone';
import { motion, AnimatePresence } from 'framer-motion';
import { Upload, File, X, CheckCircle, AlertCircle } from 'lucide-react';
import toast from 'react-hot-toast';
import { uploadResume } from '../api/resumeApi';

const ResumeUpload = ({ onUploadSuccess, multiple = false, className = '' }) => {
  const [uploadedFiles, setUploadedFiles] = useState([]);
  const [isUploading, setIsUploading] = useState(false);

  const onDrop = useCallback(async (acceptedFiles) => {
    if (acceptedFiles.length === 0) return;

    setIsUploading(true);
    const newFiles = [];

    for (const file of acceptedFiles) {
      try {
        const response = await uploadResume(file);
        
        if (response.success) {
          const fileData = {
            id: response.file_id,
            name: response.filename,
            status: 'success',
            data: response.resume_data,
            size: file.size
          };
          
          newFiles.push(fileData);
          toast.success(`${file.name} uploaded successfully!`);
        } else {
          throw new Error(response.message || 'Upload failed');
        }
      } catch (error) {
        const fileData = {
          id: `error-${Date.now()}-${file.name}`,
          name: file.name,
          status: 'error',
          error: error.message,
          size: file.size
        };
        
        newFiles.push(fileData);
        toast.error(`Failed to upload ${file.name}: ${error.message}`);
      }
    }

    setUploadedFiles(prev => multiple ? [...prev, ...newFiles] : newFiles);
    setIsUploading(false);

    // Notify parent component
    if (onUploadSuccess) {
      const successFiles = newFiles.filter(f => f.status === 'success');
      onUploadSuccess(multiple ? successFiles : successFiles[0]);
    }
  }, [multiple, onUploadSuccess]);

  const { getRootProps, getInputProps, isDragActive, isDragReject } = useDropzone({
    onDrop,
    accept: {
      'application/pdf': ['.pdf'],
      'application/vnd.openxmlformats-officedocument.wordprocessingml.document': ['.docx'],
      'text/plain': ['.txt']
    },
    maxSize: 10 * 1024 * 1024, // 10MB
    multiple,
    disabled: isUploading
  });

  const removeFile = (fileId) => {
    setUploadedFiles(prev => prev.filter(f => f.id !== fileId));
  };

  const getStatusIcon = (status) => {
    switch (status) {
      case 'success':
        return <CheckCircle className="w-5 h-5 text-green-400" />;
      case 'error':
        return <AlertCircle className="w-5 h-5 text-red-400" />;
      default:
        return <File className="w-5 h-5 text-blue-400" />;
    }
  };

  const formatFileSize = (bytes) => {
    if (bytes === 0) return '0 Bytes';
    const k = 1024;
    const sizes = ['Bytes', 'KB', 'MB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
  };

  return (
    <div className={`space-y-6 ${className}`}>
      {/* Drop Zone */}
      <motion.div
        {...getRootProps()}
        className={`
          relative border-2 border-dashed rounded-xl p-8 text-center cursor-pointer
          transition-all duration-300 backdrop-blur-sm
          ${isDragActive && !isDragReject
            ? 'border-blue-400 bg-blue-500/10 scale-105'
            : isDragReject
            ? 'border-red-400 bg-red-500/10'
            : 'border-white/20 bg-white/5 hover:border-white/40 hover:bg-white/10'
          }
          ${isUploading ? 'pointer-events-none opacity-60' : ''}
        `}
        whileHover={{ scale: isUploading ? 1 : 1.02 }}
        whileTap={{ scale: isUploading ? 1 : 0.98 }}
      >
        <input {...getInputProps()} />
        
        <div className="space-y-4">
          <motion.div
            animate={{ 
              y: isDragActive ? -10 : 0,
              rotate: isDragActive ? 10 : 0
            }}
            transition={{ type: "spring", stiffness: 300 }}
          >
            <Upload className="w-12 h-12 mx-auto text-white/60" />
          </motion.div>
          
          <div>
            <h3 className="text-lg font-semibold text-white mb-2">
              {isDragActive
                ? 'Drop your resume here...'
                : `Drag & drop ${multiple ? 'resumes' : 'resume'} here`
              }
            </h3>
            <p className="text-sm text-white/60">
              or <span className="text-blue-400 underline">browse files</span>
            </p>
            <p className="text-xs text-white/40 mt-2">
              Supports PDF, DOCX, TXT (max 10MB)
            </p>
          </div>
        </div>

        {/* Loading Overlay */}
        <AnimatePresence>
          {isUploading && (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="absolute inset-0 bg-black/20 backdrop-blur-sm rounded-xl flex items-center justify-center"
            >
              <div className="space-y-3 text-center">
                <div className="w-8 h-8 border-2 border-blue-400 border-t-transparent rounded-full animate-spin mx-auto" />
                <p className="text-sm text-white">Uploading and parsing...</p>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </motion.div>

      {/* Uploaded Files */}
      <AnimatePresence>
        {uploadedFiles.length > 0 && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={{ opacity: 0, height: 0 }}
            className="space-y-3"
          >
            <h4 className="text-sm font-medium text-white/80">
              Uploaded Files ({uploadedFiles.length})
            </h4>
            
            <div className="space-y-2">
              {uploadedFiles.map((file) => (
                <motion.div
                  key={file.id}
                  initial={{ opacity: 0, x: -20 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: 20 }}
                  className="flex items-center justify-between p-3 bg-white/5 rounded-lg border border-white/10"
                >
                  <div className="flex items-center space-x-3">
                    {getStatusIcon(file.status)}
                    <div>
                      <p className="text-sm font-medium text-white">{file.name}</p>
                      <p className="text-xs text-white/60">
                        {formatFileSize(file.size)}
                        {file.data && ` • ${file.data.skill_count} skills found`}
                      </p>
                      {file.error && (
                        <p className="text-xs text-red-400 mt-1">{file.error}</p>
                      )}
                    </div>
                  </div>
                  
                  <button
                    onClick={() => removeFile(file.id)}
                    className="p-1 text-white/60 hover:text-red-400 transition-colors"
                  >
                    <X className="w-4 h-4" />
                  </button>
                </motion.div>
              ))}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};

export default ResumeUpload;
