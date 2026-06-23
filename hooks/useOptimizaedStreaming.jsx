// hooks/useOptimizedStreaming.js - Optimized hook with no loops
import { useState, useCallback, useRef, useEffect } from 'react';
import { OptimizedAnalyzer } from '../utils/optimizedAnalyzer';

export const useOptimizedStreaming = () => {
  const [analysisState, setAnalysisState] = useState({
    isAnalyzing: false,
    currentStep: null,
    progress: 0,
    steps: {},
    finalResult: null,
    error: null
  });

  const analyzerRef = useRef(null);
  const isInitializedRef = useRef(false);

  const handleStreamUpdate = useCallback((update) => {
    setAnalysisState(prev => {
      // Prevent duplicate updates
      if (prev.steps[update.step]?.timestamp === update.timestamp) {
        return prev;
      }

      return {
        ...prev,
        currentStep: update.step,
        progress: update.progress,
        steps: {
          ...prev.steps,
          [update.step]: {
            status: update.status,
            data: update.data,
            timestamp: update.timestamp
          }
        },
        finalResult: update.data?.analysis ? update.data : prev.finalResult
      };
    });
  }, []);

  const startAnalysis = useCallback(async (jobDescription) => {
    // Cancel any existing analysis
    if (analyzerRef.current) {
      analyzerRef.current.cancel();
    }

    // Reset state
    setAnalysisState({
      isAnalyzing: true,
      currentStep: null,
      progress: 0,
      steps: {},
      finalResult: null,
      error: null
    });

    try {
      analyzerRef.current = new OptimizedAnalyzer(handleStreamUpdate);
      const result = await analyzerRef.current.analyzeJobDescription(jobDescription);
      
      setAnalysisState(prev => ({
        ...prev,
        isAnalyzing: false,
        finalResult: result,
        progress: 100
      }));
      
      return result;
    } catch (error) {
      setAnalysisState(prev => ({
        ...prev,
        isAnalyzing: false,
        error: error.message
      }));
      throw error;
    }
  }, [handleStreamUpdate]);

  // Cleanup on unmount
  useEffect(() => {
    return () => {
      if (analyzerRef.current) {
        analyzerRef.current.cancel();
      }
    };
  }, []);

  return {
    analysisState,
    startAnalysis
  };
};