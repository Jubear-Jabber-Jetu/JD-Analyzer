// components/single-jd/StreamingLoader.jsx
'use client'
import React from 'react';
import { Card, CardContent } from '@/components/ui/card';
import { Progress } from '@/components/ui/progress';
import { Badge } from '@/components/ui/badge';
import { CheckCircle, Clock, AlertCircle, Brain, Target, BarChart3, Globe, Zap, Sparkles } from 'lucide-react';

const StreamingLoader = ({ analysisState }) => {
  const { isAnalyzing, currentStep, progress, steps } = analysisState;

  if (!isAnalyzing && Object.keys(steps).length === 0) return null;

  const stepConfig = {
    main: { icon: Brain, label: 'Main Analysis', color: 'blue' },
    workDistribution: { icon: Target, label: 'Work Distribution', color: 'purple' },
    scoreJustification: { icon: BarChart3, label: 'Score Details', color: 'green' },
    bangladeshMarket: { icon: Globe, label: 'Market Analysis', color: 'orange' },
    accessibilityDetails: { icon: Zap, label: 'Accessibility Check', color: 'pink' },
    roleOptimization: { icon: Sparkles, label: 'Optimization', color: 'indigo' },
    compilation: { icon: CheckCircle, label: 'Finalizing', color: 'emerald' }
  };

  const getStepStatus = (stepName) => {
    const step = steps[stepName];
    if (!step) return 'pending';
    return step.status;
  };

  const getStatusIcon = (status) => {
    switch (status) {
      case 'completed':
        return <CheckCircle className="h-4 w-4 text-green-600" />;
      case 'failed':
        return <AlertCircle className="h-4 w-4 text-red-600" />;
      case 'running':
        return <Clock className="h-4 w-4 text-blue-600 animate-pulse" />;
      default:
        return <div className="h-4 w-4 rounded-full bg-gray-300" />;
    }
  };

  const getStatusColor = (status) => {
    switch (status) {
      case 'completed': return 'bg-green-100 text-green-800';
      case 'failed': return 'bg-red-100 text-red-800';
      case 'running': return 'bg-blue-100 text-blue-800';
      default: return 'bg-gray-100 text-gray-600';
    }
  };

  return (
    <Card className="bg-gradient-to-r from-blue-50 to-purple-50">
      <CardContent className="p-6">
        <div className="flex items-center gap-3 mb-4">
          <Brain className="h-6 w-6 text-blue-600 animate-pulse" />
          <div className="flex-1">
            <h3 className="font-semibold text-gray-800">AI Analysis in Progress</h3>
            <p className="text-sm text-gray-600">
              {isAnalyzing ? 'Processing job description with specialized agents...' : 'Analysis complete!'}
            </p>
          </div>
          <span className="text-sm font-medium">{Math.round(progress)}%</span>
        </div>
        
        <Progress value={progress} className="mb-4" />

        <div className="space-y-3">
          {Object.entries(stepConfig).map(([stepName, config]) => {
            const status = getStepStatus(stepName);
            const IconComponent = config.icon;
            const isActive = currentStep === stepName;
            
            return (
              <div 
                key={stepName} 
                className={`flex items-center justify-between p-3 rounded-lg transition-all ${
                  isActive ? 'bg-white shadow-sm ring-2 ring-blue-200' : 'bg-white/50'
                }`}
              >
                <div className="flex items-center gap-3">
                  <IconComponent className={`h-4 w-4 text-${config.color}-600`} />
                  <span className="text-sm font-medium">{config.label}</span>
                  {steps[stepName]?.data && status === 'completed' && (
                    <Badge variant="outline" className="text-xs">
                      Ready
                    </Badge>
                  )}
                </div>
                <div className="flex items-center gap-2">
                  <Badge className={`text-xs ${getStatusColor(status)}`}>
                    {status === 'pending' ? 'Waiting' : status}
                  </Badge>
                  {getStatusIcon(status)}
                </div>
              </div>
            );
          })}
        </div>
      </CardContent>
    </Card>
  );
};

export default StreamingLoader;