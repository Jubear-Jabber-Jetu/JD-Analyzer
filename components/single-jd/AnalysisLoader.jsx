// components/single-jd/AnalysisLoader.jsx - Updated
'use client'
import React from 'react';
import { Card, CardContent } from '@/components/ui/card';
import { Progress } from '@/components/ui/progress';
import { RefreshCw, Brain, Zap, Target, BarChart3, Globe, CheckCircle, AlertCircle } from 'lucide-react';

const AnalysisLoader = ({ isMainAnalysis, isEnhancing, agentProgress = {}, overallProgress = 0 }) => {
  const getAgentIcon = (agentName) => {
    const icons = {
      workDistribution: Brain,
      scoreJustification: Target,
      bangladeshMarket: BarChart3,
      accessibilityDetails: Globe,
      roleOptimization: Zap
    };
    return icons[agentName] || Brain;
  };

  const getAgentLabel = (agentName) => {
    const labels = {
      workDistribution: 'Work Distribution Analysis',
      scoreJustification: 'Score Justifications',
      bangladeshMarket: 'Bangladesh Market Analysis',
      accessibilityDetails: 'Accessibility & Inclusion',
      roleOptimization: 'Role Optimization'
    };
    return labels[agentName] || agentName;
  };

  const getStatusIcon = (status) => {
    switch (status) {
      case 'completed':
        return <CheckCircle className="h-4 w-4 text-green-600" />;
      case 'failed':
        return <AlertCircle className="h-4 w-4 text-red-600" />;
      case 'running':
        return <RefreshCw className="h-4 w-4 text-blue-600 animate-spin" />;
      default:
        return <div className="h-4 w-4 rounded-full bg-gray-300" />;
    }
  };

  if (isMainAnalysis) {
    return (
      <Card className="bg-gradient-to-r from-blue-50 to-purple-50">
        <CardContent className="p-6">
          <div className="flex items-center gap-3 mb-4">
            <RefreshCw className="h-6 w-6 text-blue-600 animate-spin" />
            <div>
              <h3 className="font-semibold text-gray-800">Analyzing Job Description</h3>
              <p className="text-sm text-gray-600">AI is processing the complete job description...</p>
            </div>
          </div>
          <Progress value={50} />
        </CardContent>
      </Card>
    );
  }

  if (isEnhancing) {
    return (
      <Card className="bg-gradient-to-r from-blue-50 to-purple-50">
        <CardContent className="p-6">
          <div className="flex items-center gap-3 mb-4">
            <RefreshCw className="h-6 w-6 text-blue-600 animate-spin" />
            <div className="flex-1">
              <h3 className="font-semibold text-gray-800">Enhancing Analysis</h3>
              <p className="text-sm text-gray-600">Running specialized AI agents for deeper insights...</p>
            </div>
            <span className="text-sm font-medium">{Math.round(overallProgress)}%</span>
          </div>
          
          <Progress value={overallProgress} className="mb-4" />

          <div className="space-y-3">
            {['workDistribution', 'scoreJustification', 'bangladeshMarket', 'accessibilityDetails', 'roleOptimization'].map((agentName) => {
              const IconComponent = getAgentIcon(agentName);
              const status = agentProgress[agentName] || 'pending';
              
              return (
                <div key={agentName} className="flex items-center justify-between p-2 rounded-lg bg-white/50">
                  <div className="flex items-center gap-3">
                    <IconComponent className="h-4 w-4 text-gray-600" />
                    <span className="text-sm font-medium">{getAgentLabel(agentName)}</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <span className={`text-xs px-2 py-1 rounded ${
                      status === 'completed' ? 'bg-green-100 text-green-800' :
                      status === 'running' ? 'bg-blue-100 text-blue-800' :
                      status === 'failed' ? 'bg-red-100 text-red-800' :
                      'bg-gray-100 text-gray-600'
                    }`}>
                      {status === 'pending' ? 'Queued' : status}
                    </span>
                    {getStatusIcon(status)}
                  </div>
                </div>
              );
            })}
          </div>
        </CardContent>
      </Card>
    );
  }

  return null;
};

export default AnalysisLoader;