'use client'
import React, { useState, useCallback, useRef, useMemo } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';
import { Upload, FileText, Brain } from 'lucide-react';
import * as mammoth from 'mammoth';

const FILE_SIZE_LIMIT = 2 * 1024 * 1024; // 2MB
const ACCEPTED_FILE_TYPES = '.txt,.docx,.pdf';

const OptimizedJDInput = ({ onAnalysisStart, startAnalysis }) => {
  const [jobDescription, setJobDescription] = useState('');
  const [isProcessing, setIsProcessing] = useState(false);
  const [isDragging, setIsDragging] = useState(false);
  const debounceRef = useRef(null);

  const isValid = useMemo(() => 
    jobDescription.trim().length > 50, 
    [jobDescription]
  );

  // File processing function
  const processFile = useCallback(async (file) => {
    if (file.size > FILE_SIZE_LIMIT) {
      throw new Error('File too large! Please use files under 2MB.');
    }

    const fileName = file.name.toLowerCase();
    
    if (fileName.endsWith('.txt') || file.type === 'text/plain') {
      return new Promise((resolve, reject) => {
        const reader = new FileReader();
        reader.onload = (e) => resolve(e.target.result);
        reader.onerror = reject;
        reader.readAsText(file);
      });
    }
    
    if (fileName.endsWith('.docx')) {
      const arrayBuffer = await file.arrayBuffer();
      const result = await mammoth.extractRawText({ arrayBuffer });
      return result.value;
    }
    
    if (fileName.endsWith('.pdf')) {
      throw new Error('PDF parsing requires server-side processing. Please copy/paste the text content instead.');
    }
    
    // Fallback to text reading
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.onload = (e) => resolve(e.target.result);
      reader.onerror = reject;
      reader.readAsText(file);
    });
  }, []);

  const handleAnalysis = useCallback(async () => {
    if (!isValid || isProcessing) return;
    
    setIsProcessing(true);
    onAnalysisStart();
    
    try {
      await startAnalysis(jobDescription);
    } catch (error) {
      console.error('Analysis failed:', error);
    } finally {
      setIsProcessing(false);
    }
  }, [jobDescription, isValid, isProcessing, startAnalysis, onAnalysisStart]);

  const handleTextChange = useCallback((e) => {
    setJobDescription(e.target.value);
    
    // Clear existing debounce
    if (debounceRef.current) {
      clearTimeout(debounceRef.current);
    }
    
    // Auto-analyze after 2 seconds of no typing
    if (e.target.value.length > 100) {
      debounceRef.current = setTimeout(() => {
        handleAnalysis();
      }, 2000);
    }
  }, [handleAnalysis]);

  // File upload handler
  const handleFileUpload = useCallback(async (event) => {
    const file = event.target.files?.[0];
    if (!file) return;

    try {
      setIsProcessing(true);
      const content = await processFile(file);
      setJobDescription(content);
      
      // Auto-analyze after file upload
      onAnalysisStart();
      await startAnalysis(content);
    } catch (error) {
      alert('Error reading file: ' + error.message);
    } finally {
      setIsProcessing(false);
    }
  }, [processFile, startAnalysis, onAnalysisStart]);

  // Drag and drop handlers
  const handleDragOver = useCallback((e) => {
    e.preventDefault();
    setIsDragging(true);
  }, []);

  const handleDragLeave = useCallback((e) => {
    e.preventDefault();
    setIsDragging(false);
  }, []);

  const handleDrop = useCallback((e) => {
    e.preventDefault();
    setIsDragging(false);
    
    const files = e.dataTransfer.files;
    if (files.length > 0) {
      handleFileUpload({ target: { files } });
    }
  }, [handleFileUpload]);

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <FileText className="h-5 w-5 text-blue-600" />
          Job Description Input
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        {/* Drag & Drop Zone */}
        <div 
          className={`border-2 border-dashed rounded-lg p-6 text-center transition-colors ${
            isDragging 
              ? 'border-blue-500 bg-blue-50' 
              : 'border-gray-300 hover:border-blue-400'
          }`}
          onDragOver={handleDragOver}
          onDragLeave={handleDragLeave}
          onDrop={handleDrop}
        >
          <Upload className="h-8 w-8 mx-auto mb-2 text-gray-400" />
          <p className="text-sm text-gray-600 mb-2">
            Drag & drop or upload file (.txt, .docx, .pdf - max 2MB)
          </p>
          <input
            type="file"
            accept={ACCEPTED_FILE_TYPES}
            onChange={handleFileUpload}
            disabled={isProcessing}
            className="block mx-auto text-sm text-gray-500 file:mr-4 file:py-2 file:px-4 file:rounded-full file:border-0 file:text-sm file:font-semibold file:bg-blue-50 file:text-blue-700 hover:file:bg-blue-100 disabled:opacity-50"
          />
        </div>

        {/* Text Input */}
        <div className="space-y-2">
          <label className="text-sm font-medium text-gray-700">
            Or paste job description text (auto-analyzes after typing)
          </label>
          <Textarea
            placeholder="Paste job description here..."
            className="min-h-[200px]"
            value={jobDescription}
            onChange={handleTextChange}
            disabled={isProcessing}
          />
        </div>

        <Button 
          onClick={handleAnalysis}
          disabled={!isValid || isProcessing}
          className="w-full bg-gradient-to-r from-blue-600 to-purple-600 hover:from-blue-700 hover:to-purple-700"
        >
          <Brain className="mr-2 h-4 w-4" />
          {isProcessing ? 'Analyzing...' : 'Start Analysis'}
        </Button>
      </CardContent>
    </Card>
  );
};

export default OptimizedJDInput;