// components/single-jd/StreamingJDInput.jsx
'use client'
import React, { useState, useCallback, useEffect, useRef, useMemo } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';
import { Upload, FileText, Brain } from 'lucide-react';
import * as mammoth from 'mammoth';
import * as XLSX from 'xlsx';

// Constants
const FILE_SIZE_LIMIT = 2 * 1024 * 1024; // 2MB
const DEBOUNCE_DELAY = 800;
const MIN_TEXT_LENGTH = 100;
const ACCEPTED_FILE_TYPES = '.txt,.docx,.xlsx';

// File processor hook
const useFileProcessor = () => {
  const processFile = useCallback(async (file) => {
    if (file.size > FILE_SIZE_LIMIT) {
      throw new Error('File too large! Please use files under 2MB.');
    }

    const fileType = file.type;
    const fileName = file.name.toLowerCase();

    if (fileType === 'text/plain' || fileName.endsWith('.txt')) {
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
    
    if (fileName.endsWith('.xlsx')) {
      const arrayBuffer = await file.arrayBuffer();
      const workbook = XLSX.read(arrayBuffer);
      const firstSheet = workbook.Sheets[workbook.SheetNames[0]];
      return XLSX.utils.sheet_to_txt(firstSheet);
    }
    
    if (fileName.endsWith('.pdf')) {
      throw new Error('PDF parsing requires additional server-side processing. Please copy/paste the text content instead.');
    }
    
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.onload = (e) => resolve(e.target.result);
      reader.onerror = reject;
      reader.readAsText(file);
    });
  }, []);

  return { processFile };
};

// Drag zone component
const DragZone = React.memo(({ isDragging, onDragOver, onDragLeave, onDrop, onFileSelect }) => (
  <div 
    className={`border-2 border-dashed rounded-lg p-6 text-center transition-colors ${
      isDragging 
        ? 'border-blue-500 bg-blue-50' 
        : 'border-gray-300 hover:border-blue-400'
    }`}
    onDragOver={onDragOver}
    onDragLeave={onDragLeave}
    onDrop={onDrop}
  >
    <Upload className="h-8 w-8 mx-auto mb-2 text-gray-400" />
    <p className="text-sm text-gray-600 mb-2">
      Drag & drop or upload file (.txt, .docx, .xlsx - max 2MB)
    </p>
    <input
      type="file"
      accept={ACCEPTED_FILE_TYPES}
      onChange={onFileSelect}
      className="block mx-auto text-sm text-gray-500 file:mr-4 file:py-2 file:px-4 file:rounded-full file:border-0 file:text-sm file:font-semibold file:bg-blue-50 file:text-blue-700 hover:file:bg-blue-100"
      aria-label="Upload job description file"
    />
  </div>
));

DragZone.displayName = 'DragZone';

const StreamingJDInput = ({ onAnalysisStart, startAnalysis }) => {
  const [jobDescription, setJobDescription] = useState('');
  const [isDragging, setIsDragging] = useState(false);
  const debounceTimer = useRef(null);
  const { processFile } = useFileProcessor();

  const isFormValid = useMemo(() => 
    jobDescription.trim().length > 0,
    [jobDescription]
  );

  const handleAnalysis = useCallback(async (jdText = jobDescription) => {
    if (!jdText.trim()) return;
    
    console.log('Starting analysis with text:', jdText.substring(0, 100) + '...');
    onAnalysisStart();
    
    try {
      await startAnalysis(jdText);
    } catch (error) {
      console.error('Analysis failed:', error);
      if (error.message.includes('429')) {
        alert('Rate limit exceeded. Please wait a few minutes and try again.');
      } else if (error.message.includes('503')) {
        alert('Gemini API is temporarily unavailable. Please try again in a moment.');
      } else if (error.message.includes('API key not configured')) {
        alert('API configuration error. Please check your environment variables.');
      } else {
        alert('Analysis failed: ' + error.message);
      }
    }
  }, [jobDescription, startAnalysis, onAnalysisStart]);

  const handleFileUpload = useCallback(async (event) => {
    const file = event.target.files[0];
    if (!file) return;

    try {
      const content = await processFile(file);
      setJobDescription(content);
      handleAnalysis(content);
    } catch (error) {
      alert('Error reading file: ' + error.message + '. Please try copying and pasting the text instead.');
    }
  }, [processFile, handleAnalysis]);

  const debouncedAnalyze = useCallback((text) => {
    if (debounceTimer.current) {
      clearTimeout(debounceTimer.current);
    }
    
    debounceTimer.current = setTimeout(() => {
      if (text.trim()) {
        handleAnalysis(text);
      }
    }, DEBOUNCE_DELAY);
  }, [handleAnalysis]);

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

  const handleJobDescriptionChange = useCallback((e) => {
    setJobDescription(e.target.value);
  }, []);

  useEffect(() => {
    if (jobDescription.length > MIN_TEXT_LENGTH) {
      debouncedAnalyze(jobDescription);
    }
  }, [jobDescription, debouncedAnalyze]);

  useEffect(() => {
    return () => {
      if (debounceTimer.current) {
        clearTimeout(debounceTimer.current);
      }
    };
  }, []);

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <FileText className="h-5 w-5 text-blue-600" />
          Job Description Input
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        <DragZone
          isDragging={isDragging}
          onDragOver={handleDragOver}
          onDragLeave={handleDragLeave}
          onDrop={handleDrop}
          onFileSelect={handleFileUpload}
        />

        <div className="space-y-2">
          <label className="text-sm font-medium text-gray-700">
            Or paste complete job description (auto-analyzes after typing)
          </label>
          <Textarea
            placeholder="Paste the complete job description here... (Analysis will start automatically)"
            className="min-h-[200px] border-gray-300"
            value={jobDescription}
            onChange={handleJobDescriptionChange}
            aria-label="Job description text input"
          />
        </div>

        <Button 
          onClick={() => handleAnalysis()} 
          disabled={!isFormValid}
          className="w-full bg-gradient-to-r from-blue-600 to-purple-600 hover:from-blue-700 hover:to-purple-700"
        >
          <Brain className="mr-2 h-4 w-4" />
          Start Sequential Analysis
        </Button>
      </CardContent>
    </Card>
  );
};

export default StreamingJDInput;