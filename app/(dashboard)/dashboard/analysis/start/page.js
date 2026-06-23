// app/(dashboard)/dashboard/analysis/start/page.js
'use client'
import React, { useState, useEffect, useMemo } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  Brain,
  FileText,
  Users,
  Target,
  BarChart3,
  CheckCircle,
  Clock,
  Zap,
  ArrowRight,
  AlertCircle
} from 'lucide-react';
import Link from 'next/link';

const AnalysisProcessing = () => {
  const [currentStep, setCurrentStep] = useState(0);
  const [completedSteps, setCompletedSteps] = useState([]);
  const [progress, setProgress] = useState(0);
  const [isComplete, setIsComplete] = useState(false);
  const [stepProgress, setStepProgress] = useState(0);
  const [hasStarted, setHasStarted] = useState(false);

  const steps = useMemo(() => [
    {
      id: 1,
      title: 'AI parses and structures your job descriptions',
      description: 'Extracting roles, responsibilities, skills, and requirements',
      icon: Brain,
      duration: 4000,
      details: [
        'Processing 127 job descriptions',
        'Extracting role hierarchies',
        'Identifying core responsibilities',
        'Mapping skill requirements'
      ]
    },
    {
      id: 2,
      title: 'Analyzes role overlap and redundancies',
      description: 'Computing similarity matrices and identifying duplications',
      icon: Users,
      duration: 3500,
      details: [
        'Computing role similarity scores',
        'Detecting responsibility overlaps',
        'Identifying redundant positions',
        'Analyzing reporting structures'
      ]
    },
    {
      id: 3,
      title: 'Generates optimization recommendations',
      description: 'Creating actionable insights for workforce efficiency',
      icon: Target,
      duration: 3000,
      details: [
        'Calculating cost-saving opportunities',
        'Generating merge recommendations',
        'Identifying automation potential',
        'Optimizing team structures'
      ]
    },
    {
      id: 4,
      title: 'Creates detailed reports and visualizations',
      description: 'Building interactive dashboards and export-ready documents',
      icon: BarChart3,
      duration: 2500,
      details: [
        'Generating executive summary',
        'Creating visual dashboards',
        'Building role comparison matrices',
        'Preparing PDF reports'
      ]
    }
  ], []);

  // Start animation after hydration
  useEffect(() => {
    console.log('🚀 Starting animation timer');
    const timer = setTimeout(() => {
      console.log('✅ Animation started, hasStarted = true');
      setHasStarted(true);
    }, 100);
    return () => clearTimeout(timer);
  }, []);

  useEffect(() => {
    console.log('🔄 useEffect triggered:', { hasStarted, currentStep, isComplete, stepsLength: steps.length });
    
    if (hasStarted && currentStep < steps.length && !isComplete) {
      const step = steps[currentStep];
      console.log(`🎯 Starting step ${currentStep + 1}:`, step.title);
      
      const interval = setInterval(() => {
        setStepProgress(prev => {
          const newProgress = prev + (100 / (step.duration / 100));
          
          if (newProgress >= 100) {
            console.log(`✅ Step ${currentStep + 1} completed`);
            clearInterval(interval);
            
            setCompletedSteps(prev => {
              const updated = [...prev, currentStep];
              console.log('📝 Updated completed steps:', updated);
              return updated;
            });
            
            setTimeout(() => {
              const nextStep = currentStep + 1;
              console.log(`➡️ Moving to step ${nextStep + 1}`);
              
              setCurrentStep(nextStep);
              setStepProgress(0);
              setProgress((nextStep) / steps.length * 100);
              
              if (currentStep === steps.length - 1) {
                console.log('🏁 All steps completed, setting isComplete = true');
                setTimeout(() => setIsComplete(true), 500);
              }
            }, 200);
            return 100;
          }
          return newProgress;
        });
      }, 100);

      return () => {
        console.log(`🛑 Cleaning up interval for step ${currentStep + 1}`);
        clearInterval(interval);
      };
    }
  }, [currentStep, isComplete, steps, hasStarted]);

  const totalEstimatedTime = useMemo(() => 
    steps.reduce((acc, step) => acc + step.duration, 0), [steps]);
  
  const elapsedTime = useMemo(() => 
    steps.slice(0, currentStep).reduce((acc, step) => acc + step.duration, 0) + 
    (currentStep < steps.length ? (stepProgress / 100) * steps[currentStep].duration : 0),
    [steps, currentStep, stepProgress]);

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 to-blue-50 flex items-center justify-center p-4">
      <div className="max-w-2xl w-full">
        {/* Header */}
        <motion.div 
          className="text-center mb-8"
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
        >
          <div className="w-16 h-16 bg-gradient-to-br from-blue-600 to-purple-600 rounded-2xl flex items-center justify-center mx-auto mb-4">
            <Brain className="w-8 h-8 text-white" />
          </div>
          <h1 className="text-3xl font-bold text-slate-900 mb-2">
            {isComplete ? 'Analysis Complete!' : 'Analyzing Your Organization'}
          </h1>
          <p className="text-slate-600">
            {isComplete 
              ? 'Your organizational insights are ready for review'
              : 'Our AI is processing your data to generate actionable insights'
            }
          </p>
        </motion.div>

        {/* Progress Overview */}
        <motion.div 
          className="bg-white rounded-2xl p-6 mb-6 shadow-sm border border-slate-200"
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1 }}
        >
          <div className="flex items-center justify-between mb-4">
            <span className="text-sm font-medium text-slate-700">Overall Progress</span>
            <span className="text-sm text-slate-600">
              {Math.round(elapsedTime / 1000)}s / {Math.round(totalEstimatedTime / 1000)}s
            </span>
          </div>
          <div className="w-full bg-slate-200 rounded-full h-3">
            <motion.div
              className="h-3 bg-gradient-to-r from-blue-600 to-purple-600 rounded-full"
              initial={{ width: 0 }}
              animate={{ width: `${progress}%` }}
              transition={{ duration: 0.5 }}
            />
          </div>
        </motion.div>

        {/* Steps */}
        <div className="space-y-4">
          {steps.map((step, index) => {
            const isActive = index === currentStep && !isComplete;
            const isCompleted = completedSteps.includes(index);
            const isPending = index > currentStep;

            return (
              <motion.div
                key={step.id}
                className={`bg-white rounded-2xl p-6 border transition-all ${
                  isActive ? 'border-blue-300 shadow-lg' :
                  isCompleted ? 'border-emerald-300 bg-emerald-50' :
                  'border-slate-200'
                }`}
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: index * 0.1 }}
              >
                <div className="flex items-start space-x-4">
                  {/* Step Icon */}
                  <div className={`p-3 rounded-xl transition-all ${
                    isCompleted ? 'bg-emerald-500' :
                    isActive ? 'bg-gradient-to-br from-blue-600 to-purple-600' :
                    'bg-slate-200'
                  }`}>
                    {isCompleted ? (
                      <CheckCircle className="w-6 h-6 text-white" />
                    ) : (
                      <step.icon className={`w-6 h-6 ${isActive ? 'text-white' : 'text-slate-400'}`} />
                    )}
                  </div>

                  {/* Step Content */}
                  <div className="flex-1">
                    <div className="flex items-center justify-between mb-2">
                      <h3 className={`font-semibold ${
                        isCompleted ? 'text-emerald-900' :
                        isActive ? 'text-slate-900' :
                        'text-slate-600'
                      }`}>
                        Step {step.id}: {step.title}
                      </h3>
                      {isActive && (
                        <div className="flex items-center text-blue-600">
                          <Zap className="w-4 h-4 mr-1 animate-pulse" />
                          <span className="text-sm font-medium">Processing</span>
                        </div>
                      )}
                      {isCompleted && (
                        <div className="flex items-center text-emerald-600">
                          <CheckCircle className="w-4 h-4 mr-1" />
                          <span className="text-sm font-medium">Complete</span>
                        </div>
                      )}
                      {isPending && (
                        <div className="flex items-center text-slate-400">
                          <Clock className="w-4 h-4 mr-1" />
                          <span className="text-sm">Pending</span>
                        </div>
                      )}
                    </div>
                    
                    <p className={`text-sm mb-3 ${
                      isCompleted ? 'text-emerald-700' :
                      isActive ? 'text-slate-700' :
                      'text-slate-500'
                    }`}>
                      {step.description}
                    </p>

                    {/* Step Progress Bar */}
                    {isActive && (
                      <div className="mb-3">
                        <div className="w-full bg-slate-200 rounded-full h-2">
                          <motion.div
                            className="h-2 bg-gradient-to-r from-blue-600 to-purple-600 rounded-full"
                            initial={{ width: 0 }}
                            animate={{ width: `${stepProgress}%` }}
                            transition={{ duration: 0.1 }}
                          />
                        </div>
                      </div>
                    )}

                    {/* Step Details */}
                    <AnimatePresence>
                      {(isActive || isCompleted) && (
                        <motion.div
                          initial={{ opacity: 0, height: 0 }}
                          animate={{ opacity: 1, height: 'auto' }}
                          exit={{ opacity: 0, height: 0 }}
                          className="space-y-2"
                        >
                          {step.details.map((detail, detailIndex) => (
                            <motion.div
                              key={detailIndex}
                              className="flex items-center text-sm"
                              initial={{ opacity: 0, x: -10 }}
                              animate={{ opacity: 1, x: 0 }}
                              transition={{ delay: detailIndex * 0.1 }}
                            >
                              <div className={`w-1.5 h-1.5 rounded-full mr-3 ${
                                isCompleted ? 'bg-emerald-500' :
                                (isActive && stepProgress > (detailIndex / step.details.length * 100)) ? 'bg-blue-500' :
                                'bg-slate-300'
                              }`} />
                              <span className={`${
                                isCompleted ? 'text-emerald-700' :
                                (isActive && stepProgress > (detailIndex / step.details.length * 100)) ? 'text-slate-700' :
                                'text-slate-500'
                              }`}>
                                {detail}
                              </span>
                            </motion.div>
                          ))}
                        </motion.div>
                      )}
                    </AnimatePresence>
                  </div>
                </div>
              </motion.div>
            );
          })}
        </div>

        {/* Results Summary */}
        <AnimatePresence>
          {isComplete && (
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              className="mt-8 bg-gradient-to-br from-emerald-50 to-teal-50 rounded-2xl p-6 border border-emerald-200"
            >
              <div className="text-center">
                <CheckCircle className="w-12 h-12 text-emerald-600 mx-auto mb-4" />
                <h3 className="text-xl font-bold text-emerald-900 mb-2">Analysis Complete!</h3>
                <p className="text-emerald-700 mb-6">
                  Identified $2.4M in potential savings across 127 roles with 23% redundancy detected
                </p>
                <div className="grid grid-cols-3 gap-4 text-center mb-6">
                  <div>
                    <div className="text-2xl font-bold text-emerald-900">$2.4M</div>
                    <div className="text-sm text-emerald-700">Potential Savings</div>
                  </div>
                  <div>
                    <div className="text-2xl font-bold text-emerald-900">23%</div>
                    <div className="text-sm text-emerald-700">Role Redundancy</div>
                  </div>
                  <div>
                    <div className="text-2xl font-bold text-emerald-900">47</div>
                    <div className="text-sm text-emerald-700">Recommendations</div>
                  </div>
                </div>
                <Link href={'/dashboard/analysis/start/report'}>
                    <button className="flex items-center mx-auto px-6 py-3 bg-gradient-to-r from-emerald-600 to-teal-600 text-white rounded-xl font-medium hover:from-emerald-700 hover:to-teal-700 transition-all transform hover:scale-105">
                    View Results Dashboard
                    <ArrowRight className="w-5 h-5 ml-2" />
                    </button>
                </Link>
                
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Cancel Option */}
        {!isComplete && (
          <motion.div 
            className="text-center mt-6"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.5 }}
          >
            <button className="text-slate-600 hover:text-slate-800 text-sm font-medium transition-colors">
              Cancel Analysis
            </button>
          </motion.div>
        )}
      </div>
    </div>
  );
};

export default AnalysisProcessing;