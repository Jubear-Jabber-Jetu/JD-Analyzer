// components/single-jd/tabs/OverviewTab.jsx
'use client'
import React from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Progress } from '@/components/ui/progress';
import { Badge } from '@/components/ui/badge';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { Info, Users, Target } from 'lucide-react';

const OverviewTab = ({ analysis, enhancedData }) => {
  const getWorkDistributionExplanation = (type, percentage) => {
    if (!enhancedData?.workDistribution) return null;
    
    const explanations = {
      transactional: enhancedData.workDistribution.transactionalExplanation,
      strategic: enhancedData.workDistribution.strategicExplanation,
      creative: enhancedData.workDistribution.creativeExplanation
    };
    
    return explanations[type];
  };

  const getScoreExplanation = (scoreType) => {
    if (!enhancedData?.scoreDetails) return null;
    return enhancedData.scoreDetails[scoreType];
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
      <Card>
        <CardHeader>
          <CardTitle>Role Summary</CardTitle>
        </CardHeader>
        <CardContent>
          <h3 className="font-bold text-xl mb-2">{analysis.summary.title}</h3>
          <div className="flex gap-2 mb-4">
            <Badge variant="outline">{analysis.summary.level}</Badge>
            <Badge variant="secondary">{analysis.summary.department}</Badge>
          </div>
          
          <div className="space-y-4">
            <div>
              <h4 className="font-medium mb-2">Key Responsibilities</h4>
              <ul className="space-y-1 text-sm">
                {analysis.summary.responsibilities.map((resp, idx) => (
                  <li key={idx} className="text-gray-600">• {resp}</li>
                ))}
              </ul>
            </div>
            
            <div>
              <h4 className="font-medium mb-2">Required Skills</h4>
              <div className="space-y-2">
                {analysis.summary.skills.technical.length > 0 && (
                  <div>
                    <span className="text-xs text-gray-500">Technical:</span>
                    <div className="flex flex-wrap gap-1 mt-1">
                      {analysis.summary.skills.technical.map((skill, idx) => (
                        <Badge key={idx} variant="outline" className="text-xs">{skill}</Badge>
                      ))}
                    </div>
                  </div>
                )}
                {analysis.summary.skills.soft.length > 0 && (
                  <div>
                    <span className="text-xs text-gray-500">Soft Skills:</span>
                    <div className="flex flex-wrap gap-1 mt-1">
                      {analysis.summary.skills.soft.map((skill, idx) => (
                        <Badge key={idx} variant="secondary" className="text-xs">{skill}</Badge>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            </div>
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Work Distribution & Complexity</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div>
            <div className="flex justify-between mb-2">
              <span className="text-sm font-medium">Transactional Work</span>
              <span className="font-bold">{analysis.metrics.transactionalLoad}%</span>
            </div>
            <Progress value={analysis.metrics.transactionalLoad} className="h-2 mb-2" />
            {getWorkDistributionExplanation('transactional', analysis.metrics.transactionalLoad) && (
              <Alert className="mb-3">
                <Info className="h-4 w-4" />
                <AlertDescription className="text-xs">
                  {getWorkDistributionExplanation('transactional', analysis.metrics.transactionalLoad)}
                </AlertDescription>
              </Alert>
            )}
          </div>
          
          <div>
            <div className="flex justify-between mb-2">
              <span className="text-sm font-medium">Strategic Work</span>
              <span className="font-bold">{analysis.metrics.strategicLoad}%</span>
            </div>
            <Progress value={analysis.metrics.strategicLoad} className="h-2 mb-2" />
            {getWorkDistributionExplanation('strategic', analysis.metrics.strategicLoad) && (
              <Alert className="mb-3">
                <Target className="h-4 w-4" />
                <AlertDescription className="text-xs">
                  {getWorkDistributionExplanation('strategic', analysis.metrics.strategicLoad)}
                </AlertDescription>
              </Alert>
            )}
          </div>

          <div>
            <div className="flex justify-between mb-2">
              <span className="text-sm font-medium">Creative Work</span>
              <span className="font-bold">{analysis.metrics.creativityLoad}%</span>
            </div>
            <Progress value={analysis.metrics.creativityLoad} className="h-2 mb-2" />
            {getWorkDistributionExplanation('creative', analysis.metrics.creativityLoad) && (
              <Alert className="mb-3">
                <Info className="h-4 w-4" />
                <AlertDescription className="text-xs">
                  {getWorkDistributionExplanation('creative', analysis.metrics.creativityLoad)}
                </AlertDescription>
              </Alert>
            )}
          </div>

          <div className="grid grid-cols-2 gap-4 mt-6">
            <div className="text-center p-3 bg-blue-50 rounded-lg">
              <div className="text-2xl font-bold text-blue-600">{analysis.metrics.autonomyLevel}</div>
              <div className="text-xs text-gray-500 mb-2">Autonomy Level</div>
              {getScoreExplanation('autonomyLevel') && (
                <div className="text-xs text-gray-600 text-left">
                  {getScoreExplanation('autonomyLevel')}
                </div>
              )}
            </div>
            <div className="text-center p-3 bg-purple-50 rounded-lg">
              <div className="text-2xl font-bold text-purple-600">{analysis.metrics.collaborationIndex}</div>
              <div className="text-xs text-gray-500 mb-2">Collaboration</div>
              {getScoreExplanation('collaborationIndex') && (
                <div className="text-xs text-gray-600 text-left">
                  {getScoreExplanation('collaborationIndex')}
                </div>
              )}
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
};

export default OverviewTab;