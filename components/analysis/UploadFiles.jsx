import React, { useState, useCallback } from 'react';
import { motion } from 'framer-motion';
import { 
  Upload, 
  FileText, 
  CheckCircle, 
  X, 
  ArrowRight, 
  ArrowLeft,
  Download,
  AlertCircle 
} from 'lucide-react';

const UploadFiles = ({ onNext, onBack, projectData }) => {
  const [files, setFiles] = useState([]);
  const [textInput, setTextInput] = useState('');
  const [dragActive, setDragActive] = useState(false);
  const [uploadProgress, setUploadProgress] = useState({});
  const [showTextInput, setShowTextInput] = useState(false);

  const handleDrag = useCallback((e) => {
    e.preventDefault();
    e.stopPropagation();
    if (e.type === "dragenter" || e.type === "dragover") {
      setDragActive(true);
    } else if (e.type === "dragleave") {
      setDragActive(false);
    }
  }, []);

  const handleDrop = useCallback((e) => {
    e.preventDefault();
    e.stopPropagation();
    setDragActive(false);
    
    const droppedFiles = Array.from(e.dataTransfer.files);
    handleFiles(droppedFiles);
  }, []);

  const handleFiles = (newFiles) => {
    const validFiles = newFiles.filter(file => {
      const validTypes = ['.pdf', '.docx', '.txt', '.csv', '.xlsx'];
      const extension = '.' + file.name.split('.').pop().toLowerCase();
      return validTypes.includes(extension) && file.size <= 10 * 1024 * 1024; // 10MB limit
    });

    validFiles.forEach(file => {
      const fileId = Date.now() + Math.random();
      const fileObj = {
        id: fileId,
        file,
        name: file.name,
        size: file.size,
        type: file.type,
        status: 'uploading'
      };

      setFiles(prev => [...prev, fileObj]);
      
      // Simulate upload progress
      let progress = 0;
      const interval = setInterval(() => {
        progress += Math.random() * 30;
        if (progress >= 100) {
          progress = 100;
          clearInterval(interval);
          setFiles(prev => prev.map(f => 
            f.id === fileId ? { ...f, status: 'completed' } : f
          ));
        }
        setUploadProgress(prev => ({ ...prev, [fileId]: Math.round(progress) }));
      }, 200);
    });
  };

  const addTextAsFile = () => {
    if (textInput.trim()) {
      const fileId = Date.now() + Math.random();
      const fileObj = {
        id: fileId,
        name: 'Text Input',
        size: textInput.length,
        type: 'text/plain',
        content: textInput,
        status: 'completed'
      };
      setFiles(prev => [...prev, fileObj]);
      setTextInput('');
      setShowTextInput(false);
    }
  };

  const removeFile = (fileId) => {
    setFiles(prev => prev.filter(f => f.id !== fileId));
    setUploadProgress(prev => {
      const newProgress = { ...prev };
      delete newProgress[fileId];
      return newProgress;
    });
  };

  const formatFileSize = (bytes) => {
    if (bytes === 0) return '0 Bytes';
    const k = 1024;
    const sizes = ['Bytes', 'KB', 'MB', 'GB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
  };

  const completedFiles = files.filter(f => f.status === 'completed');
  const canProceed = completedFiles.length > 0;

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 to-blue-50 flex items-center justify-center p-4">
      <div className="max-w-2xl w-full">
        <motion.div 
          className="text-center mb-8"
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
        >
          <div className="w-16 h-16 bg-gradient-to-br from-blue-600 to-purple-600 rounded-2xl flex items-center justify-center mx-auto mb-4">
            <Upload className="w-8 h-8 text-white" />
          </div>
          <h1 className="text-3xl font-bold text-slate-900 mb-2">Upload Your Files</h1>
          <p className="text-slate-600">Upload job descriptions, org charts, and role documents</p>
        </motion.div>

        {/* Upload Area */}
        <motion.div 
          className={`bg-white rounded-2xl p-8 mb-6 shadow-sm border-2 border-dashed transition-all ${
            dragActive ? 'border-blue-400 bg-blue-50' : 'border-slate-300'
          }`}
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1 }}
          onDragEnter={handleDrag}
          onDragLeave={handleDrag}
          onDragOver={handleDrag}
          onDrop={handleDrop}
        >
          <div className="text-center">
            <Upload className={`w-12 h-12 mx-auto mb-4 ${
              dragActive ? 'text-blue-600' : 'text-slate-400'
            }`} />
            <h3 className="text-lg font-semibold text-slate-900 mb-2">
              Drop files here or click to browse
            </h3>
            <p className="text-slate-600 mb-4">
              Supports PDF, DOCX, TXT, CSV, XLSX files up to 10MB each
            </p>
            <input
              type="file"
              multiple
              accept=".pdf,.docx,.txt,.csv,.xlsx"
              onChange={(e) => handleFiles(Array.from(e.target.files))}
              className="hidden"
              id="file-upload"
            />
            <label
              htmlFor="file-upload"
              className="inline-flex items-center px-6 py-3 bg-blue-600 text-white rounded-xl font-medium hover:bg-blue-700 transition-colors cursor-pointer mr-4"
            >
              Choose Files
            </label>
            <button
              onClick={() => setShowTextInput(!showTextInput)}
              className="inline-flex items-center px-6 py-3 bg-green-600 text-white rounded-xl font-medium hover:bg-green-700 transition-colors"
            >
              Add Text Input
            </button>
          </div>
        </motion.div>

        {/* Text Input Area */}
        {showTextInput && (
          <motion.div 
            className="bg-white rounded-2xl p-6 mb-6 shadow-sm border border-slate-200"
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={{ opacity: 0, height: 0 }}
          >
            <h3 className="text-lg font-semibold text-slate-900 mb-4">Add Text Content</h3>
            <textarea
              value={textInput}
              onChange={(e) => setTextInput(e.target.value)}
              placeholder="Paste job descriptions, role information, or any organizational content here..."
              rows={8}
              className="w-full px-4 py-3 border border-slate-300 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-transparent resize-none"
            />
            <div className="flex justify-end space-x-3 mt-4">
              <button
                onClick={() => setShowTextInput(false)}
                className="px-4 py-2 text-slate-600 hover:text-slate-800 font-medium transition-colors"
              >
                Cancel
              </button>
              <button
                onClick={addTextAsFile}
                disabled={!textInput.trim()}
                className={`px-6 py-2 rounded-xl font-medium transition-all ${
                  textInput.trim()
                    ? 'bg-green-600 text-white hover:bg-green-700'
                    : 'bg-slate-200 text-slate-400 cursor-not-allowed'
                }`}
              >
                Add Content
              </button>
            </div>
          </motion.div>
        )}

        {/* File List */}
        {files.length > 0 && (
          <motion.div 
            className="bg-white rounded-2xl p-6 mb-6 shadow-sm border border-slate-200"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.2 }}
          >
            <h3 className="text-lg font-semibold text-slate-900 mb-4">
              Content Added ({completedFiles.length} items)
            </h3>
            <div className="space-y-3">
              {files.map((file) => (
                <div key={file.id} className="flex items-center space-x-4 p-3 border border-slate-200 rounded-xl">
                  <FileText className="w-8 h-8 text-blue-600 flex-shrink-0" />
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center justify-between mb-1">
                      <h4 className="text-sm font-medium text-slate-900 truncate">{file.name}</h4>
                      <button
                        onClick={() => removeFile(file.id)}
                        className="text-slate-400 hover:text-red-500 transition-colors"
                      >
                        <X className="w-4 h-4" />
                      </button>
                    </div>
                    <div className="flex items-center justify-between">
                      <span className="text-xs text-slate-500">
                        {file.content ? `${file.content.length} characters` : formatFileSize(file.size)}
                      </span>
                      {file.status === 'completed' ? (
                        <div className="flex items-center text-emerald-600">
                          <CheckCircle className="w-4 h-4 mr-1" />
                          <span className="text-xs">Ready</span>
                        </div>
                      ) : (
                        <span className="text-xs text-blue-600">
                          {uploadProgress[file.id] || 0}%
                        </span>
                      )}
                    </div>
                    {file.status === 'uploading' && (
                      <div className="mt-2">
                        <div className="w-full bg-slate-200 rounded-full h-1.5">
                          <div
                            className="bg-blue-600 h-1.5 rounded-full transition-all"
                            style={{ width: `${uploadProgress[file.id] || 0}%` }}
                          />
                        </div>
                      </div>
                    )}
                  </div>
                </div>
              ))}
            </div>
          </motion.div>
        )}

        {/* Requirements */}
        <motion.div 
          className="bg-amber-50 rounded-2xl p-6 mb-6 border border-amber-200"
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.4 }}
        >
          <div className="flex items-start space-x-4">
            <AlertCircle className="w-6 h-6 text-amber-600 flex-shrink-0 mt-1" />
            <div>
              <h3 className="font-semibold text-amber-900 mb-2">File Requirements</h3>
              <ul className="text-amber-700 text-sm space-y-1">
                <li>• Job descriptions should include role title, responsibilities, and requirements</li>
                <li>• Org charts help identify reporting structures and hierarchies</li>
                <li>• At least 5 role documents recommended for meaningful analysis</li>
                <li>• Files are encrypted and automatically deleted after analysis</li>
              </ul>
            </div>
          </div>
        </motion.div>

        <motion.div 
          className="flex justify-between"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.5 }}
        >
          <button
            onClick={() => onBack?.()}
            className="flex items-center px-6 py-3 text-slate-600 hover:text-slate-800 font-medium transition-colors"
          >
            <ArrowLeft className="w-5 h-5 mr-2" />
            Back
          </button>
          <button
            onClick={() => onNext?.({ files: completedFiles })}
            disabled={!canProceed}
            className={`flex items-center px-6 py-3 rounded-xl font-medium transition-all ${
              canProceed
                ? 'bg-gradient-to-r from-blue-600 to-purple-600 text-white hover:from-blue-700 hover:to-purple-700 transform hover:scale-105'
                : 'bg-slate-200 text-slate-400 cursor-not-allowed'
            }`}
          >
            Continue
            <ArrowRight className="w-5 h-5 ml-2" />
          </button>
        </motion.div>
      </div>
    </div>
  );
};

export default UploadFiles;