'use client'
import React, { useState, useCallback, useEffect, useRef, useMemo } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';
import { 
  Upload, FileText, Brain
} from 'lucide-react';
import * as mammoth from 'mammoth';
import * as XLSX from 'xlsx';
import { runEnhancementAgents } from './agents/enhancementRunner';

// API Key configuration
const getApiKey = (agentType) => {
  const keyMapping = {
    'main': process.env.NEXT_PUBLIC_GEMINI_API_KEY_MAIN_ANALYSIS,
    'workDistribution': process.env.NEXT_PUBLIC_GEMINI_API_KEY_CORE_ENHANCEMENT,
    'scoreJustification': process.env.NEXT_PUBLIC_GEMINI_API_KEY_CORE_ENHANCEMENT,
    'bangladeshMarket': process.env.NEXT_PUBLIC_GEMINI_API_KEY_BANGLADESH_MARKET,
    'accessibilityDetails': process.env.NEXT_PUBLIC_GEMINI_API_KEY_ACCESSIBILITY_OPTIMIZATION,
    'roleOptimization': process.env.NEXT_PUBLIC_GEMINI_API_KEY_ACCESSIBILITY_OPTIMIZATION,
    'fallback': process.env.NEXT_PUBLIC_GEMINI_API_KEY_FALLBACK
  };
  
  return keyMapping[agentType] || process.env.NEXT_PUBLIC_GEMINI_API_KEY_FALLBACK;
};

// Constants moved outside component to prevent recreation
const FILE_SIZE_LIMIT = 2 * 1024 * 1024; // 2MB
const DEBOUNCE_DELAY = 800;
const MIN_TEXT_LENGTH = 100;
const ACCEPTED_FILE_TYPES = '.txt,.docx,.xlsx';
const API_CONFIG = {
  temperature: 0.7,
  topK: 40,
  topP: 0.95,
  maxOutputTokens: 8192,
};

// Static prompt template - moved outside to prevent recreation
const createAnalysisPrompt = (jd) => `
Analyze this complete job description comprehensively and provide a detailed structured analysis in JSON format:

JOB DESCRIPTION:
${jd}

Please provide deep analysis in this exact JSON structure:
{
  "summary": {
    "title": "extracted job title",
    "level": "seniority level (C-Suite, Director/VP, Manager/Lead, Senior, Mid-level, Junior/Associate)",
    "department": "likely department/function",
    "responsibilities": ["list of 8-10 key responsibilities extracted from entire JD"],
    "skills": {
      "technical": ["technical skills required"],
      "soft": ["soft skills and competencies"],
      "leadership": ["leadership/management skills if applicable"]
    },
    "wordCount": word_count_number,
    "requirements": {
      "education": "education requirements",
      "experience": "experience requirements",
      "certifications": ["any certifications mentioned"]
    }
  },
  "deepAnalysis": {
    "roleClarity": {"score": score_out_of_100, "reasoning": "explanation"},
    "scopeAlignment": {"score": score_out_of_100, "reasoning": "explanation"},
    "growthPotential": {"score": score_out_of_100, "reasoning": "explanation"},
    "workLifeBalance": {"score": score_out_of_100, "reasoning": "explanation"},
    "competitiveAdvantage": {"score": score_out_of_100, "reasoning": "explanation"}
  },
  "metrics": {
    "transactionalLoad": percentage_number,
    "strategicLoad": percentage_number,
    "creativityLoad": percentage_number,
    "complexityScore": score_out_of_100,
    "autonomyLevel": score_out_of_100,
    "collaborationIndex": score_out_of_100,
    "innovationPotential": score_out_of_100
  },
  "marketAnalysis": {
    "salaryRange": {"min": min_salary, "max": max_salary, "currency": "USD"},
    "demandLevel": "High/Medium/Low",
    "industryGrowth": "Growing/Stable/Declining",
    "remoteCompatibility": percentage_number,
    "skillsGap": ["skills that are in high demand but low supply"]
  },
  "flags": [
    {"label": "flag description with emoji", "type": "warning/info/success", "severity": "High/Medium/Low"}
  ],
  "suggestions": [
    {
      "category": "Role Design/Compensation/Team Structure/Process/Technology",
      "action": "action with emoji",
      "description": "detailed actionable description",
      "priority": "High/Medium/Low",
      "timeframe": "Immediate/Short-term/Long-term",
      "estimatedImpact": "impact description"
    }
  ],
  "impact": {
    "fteImpact": "string like +0.5, -0.3, or 0",
    "annualSavings": estimated_savings_number,
    "productivityGains": percentage_number,
    "retentionImpact": "positive/negative/neutral with explanation"
  },
  "accessibility": {
    "inclusionScore": score_out_of_100,
    "biasFlags": ["any problematic language or requirements"],
    "diversityOpportunities": ["suggestions for making role more inclusive"]
  }
}

Analysis Guidelines:
- Read the ENTIRE job description thoroughly
- Transactional load: % of routine, process-driven tasks
- Strategic load: % of decision-making, planning, leadership tasks
- Creativity load: % of innovative, creative, problem-solving work
- Flags: Look for overloaded roles, vague descriptions, level misalignment, unrealistic expectations
- Suggestions: Focus on automation, role restructuring, strategic enhancement, process improvement
- FTE Impact: + means need more people, - means can reduce through efficiency, 0 means optimal
- Market analysis should be realistic based on role level and industry standards
- Accessibility: Check for inclusive language, unnecessary barriers, diverse candidate appeal

Return only valid JSON, no explanatory text.
`;

// Custom hook for file processing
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
    
    // Fallback to text reading
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.onload = (e) => resolve(e.target.result);
      reader.onerror = reject;
      reader.readAsText(file);
    });
  }, []);

  return { processFile };
};

// Custom hook for API operations

const useGeminiAPI = () => {
  const performAnalysis = useCallback(async (jd) => {
    const apiKey = getApiKey('main');
    
    if (!apiKey) {
      throw new Error('Main analysis API key not configured. Please check your environment variables.');
    }
    
    const prompt = createAnalysisPrompt(jd);
    
    const response = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent?key=${apiKey}`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        contents: [{
          parts: [{
            text: prompt
          }]
        }],
        generationConfig: API_CONFIG
      })
    });

    if (!response.ok) {
      throw new Error(`API request failed: ${response.status}`);
    }

    const data = await response.json();
    
    if (!data.candidates?.[0]?.content?.parts?.[0]) {
      console.error('Unexpected API response structure:', data);
      throw new Error('Invalid API response structure');
    }
    
    const text = data.candidates[0].content.parts[0].text;
    console.log('Raw API response:', text);
    
    // Enhanced JSON extraction and cleanup
    let cleanText = text.replace(/```json\s*|\s*```/g, '').trim();
    let jsonMatch = cleanText.match(/\{[\s\S]*\}/);
    
    if (!jsonMatch) {
      console.error('No JSON found in response:', text);
      throw new Error('No valid JSON found in response');
    }
    
    let jsonStr = jsonMatch[0];
    
    // Aggressive JSON cleanup
    jsonStr = jsonStr
      .replace(/,(\s*[}\]])/g, '$1') // Remove trailing commas
      .replace(/,(\s*,)/g, ',') // Remove double commas
      .replace(/\n\s*/g, ' ') // Replace newlines with spaces
      .replace(/\s+/g, ' ') // Collapse multiple spaces
      .replace(/([{,]\s*)(\w+):/g, '$1"$2":') // Quote unquoted keys
      .replace(/:\s*([^",\[\{][^,\}\]]*?)(\s*[,\}\]])/g, ':"$1"$2') // Quote unquoted values
      .replace(/"\s*"/g, '""') // Fix empty quotes
      .replace(/,\s*}/g, '}') // Remove trailing commas before }
      .replace(/,\s*]/g, ']'); // Remove trailing commas before ]
    
    try {
      return JSON.parse(jsonStr);
    } catch (e) {
      console.error('JSON parse error:', e);
      console.error('Failed to parse:', jsonStr.substring(0, 500));
      throw new Error('Failed to parse analysis results: ' + e.message);
    }
  }, []);

  return { performAnalysis };
};

// Memoized drag zone component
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

// Main component
const JDInput = React.memo(({ onAnalysisStart, onAnalysisComplete, onEnhancementComplete, onProgress }) => {
  const [jobDescription, setJobDescription] = useState('');
  const [isDragging, setIsDragging] = useState(false);
  const debounceTimer = useRef(null);
  const abortController = useRef(null);
  
  const { processFile } = useFileProcessor();
  const { performAnalysis } = useGeminiAPI();

  // Memoized validation
  const isFormValid = useMemo(() => 
    jobDescription.trim().length > 0,
    [jobDescription]
  );

  // Main analysis function
  const handleAnalysis = useCallback(async (jdText = jobDescription) => {
    if (!jdText.trim()) return;
    
    // Cancel any ongoing request
    if (abortController.current) {
      abortController.current.abort();
    }
    abortController.current = new AbortController();
    
    onAnalysisStart();
    
    try {
      // Main analysis
      const result = await performAnalysis(jdText);
      onAnalysisComplete(result);
      
      // Run enhancement agents with progress tracking
      try {
        const enhancedData = await runEnhancementAgents(result, onProgress);
        onEnhancementComplete(enhancedData);
      } catch (enhancementError) {
        console.error('Enhancement failed:', enhancementError);
        onEnhancementComplete(null);
      }
      
    } catch (error) {
      onAnalysisComplete(null);
      onEnhancementComplete(null);
      
      if (error.name === 'AbortError') return; // Request was cancelled
      
      if (error.message.includes('429')) {
        alert('Rate limit exceeded. Please wait a few minutes and try again.');
      } else if (error.message.includes('503')) {
        alert('Gemini API is temporarily unavailable. Please try again in a moment.');
      } else if (error.message.includes('API key not configured')) {
        alert('API configuration error. Please check your environment variables.');
      } else {
        alert('Analysis failed: ' + error.message);
      }
      console.error('Analysis error:', error);
    }
  }, [jobDescription, performAnalysis, onAnalysisStart, onAnalysisComplete, onEnhancementComplete, onProgress]);

  // File upload handler
  const handleFileUpload = useCallback(async (event) => {
    const file = event.target.files[0];
    if (!file) return;

    try {
      const content = await processFile(file);
      setJobDescription(content);
      // Auto-analyze after file upload
      handleAnalysis(content);
    } catch (error) {
      alert('Error reading file: ' + error.message + '. Please try copying and pasting the text instead.');
    }
  }, [processFile, handleAnalysis]);

  // Optimized debounced analysis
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

  // Memoized drag handlers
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

  // Auto-analysis effect
  useEffect(() => {
    if (jobDescription.length > MIN_TEXT_LENGTH) {
      debouncedAnalyze(jobDescription);
    }
  }, [jobDescription, debouncedAnalyze]);

  // Cleanup effect
  useEffect(() => {
    return () => {
      if (debounceTimer.current) {
        clearTimeout(debounceTimer.current);
      }
      if (abortController.current) {
        abortController.current.abort();
      }
    };
  }, []);

  // Memoized input handlers
  const handleJobDescriptionChange = useCallback((e) => {
    setJobDescription(e.target.value);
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
        {/* File Upload with Drag & Drop */}
        <DragZone
          isDragging={isDragging}
          onDragOver={handleDragOver}
          onDragLeave={handleDragLeave}
          onDrop={handleDrop}
          onFileSelect={handleFileUpload}
        />

        {/* Text Input */}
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

        <div className="flex gap-2">
          <Button 
            onClick={() => handleAnalysis()} 
            disabled={!isFormValid}
            className="flex-1 bg-gradient-to-r from-blue-600 to-purple-600 hover:from-blue-700 hover:to-purple-700"
          >
            <Brain className="mr-2 h-4 w-4" />
            Analyze Job Description
          </Button>
        </div>
      </CardContent>
    </Card>
  );
});

JDInput.displayName = 'JDInput';

export default JDInput;