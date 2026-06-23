// components/single-jd/tabs/AccessibilityTab.jsx
'use client'
import React from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Progress } from '@/components/ui/progress';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { AlertTriangle, CheckCircle, Shield, Globe } from 'lucide-react';

const AccessibilityTab = ({ analysis, enhancedData }) => {
  return (
    <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Shield className="h-5 w-5" />
            Inclusion Assessment
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="mb-4">
            <div className="flex justify-between mb-2">
              <span className="text-sm">Inclusion Score</span>
              <span className="font-bold">{analysis.accessibility.inclusionScore}/100</span>
            </div>
            <Progress value={analysis.accessibility.inclusionScore} className="h-2 mb-3" />
            
            {enhancedData?.accessibilityDetails?.inclusionAnalysis && (
              <Alert>
                <Shield className="h-4 w-4" />
                <AlertDescription className="text-xs">
                  <div className="space-y-2">
                    <div><strong>Score Analysis:</strong> {enhancedData.accessibilityDetails.inclusionAnalysis.scoreBreakdown}</div>
                    <div><strong>Language Assessment:</strong> {enhancedData.accessibilityDetails.inclusionAnalysis.languageAssessment}</div>
                    
                    {enhancedData.accessibilityDetails.inclusionAnalysis.inclusionStrengths && (
                      <div>
                        <strong>Strengths:</strong>
                        <ul className="list-disc list-inside ml-2">
                          {enhancedData.accessibilityDetails.inclusionAnalysis.inclusionStrengths.map((strength, idx) => (
                            <li key={idx}>{strength}</li>
                          ))}
                        </ul>
                      </div>
                    )}
                  </div>
                </AlertDescription>
              </Alert>
            )}
          </div>

          {analysis.accessibility.biasFlags.length > 0 && (
            <div className="mb-4">
              <h4 className="font-medium mb-2 text-red-600">Bias Flags</h4>
              <div className="space-y-2">
                {analysis.accessibility.biasFlags.map((flag, idx) => (
                  <div key={idx} className="flex items-center gap-2 p-2 bg-red-50 rounded">
                    <AlertTriangle className="h-4 w-4 text-red-500" />
                    <span className="text-sm">{flag}</span>
                  </div>
                ))}
              </div>
            </div>
          )}

          {enhancedData?.accessibilityDetails?.biasDetection && (
            <Alert className="mt-4">
              <AlertTriangle className="h-4 w-4" />
              <AlertDescription className="text-xs">
                <div className="space-y-2">
                  <div><strong>Bias Analysis:</strong></div>
                  {enhancedData.accessibilityDetails.biasDetection.genderNeutral && (
                    <div><strong>Gender Neutrality:</strong> {enhancedData.accessibilityDetails.biasDetection.genderNeutral}</div>
                  )}
                  {enhancedData.accessibilityDetails.biasDetection.educationBias && (
                    <div><strong>Education Requirements:</strong> {enhancedData.accessibilityDetails.biasDetection.educationBias}</div>
                  )}
                </div>
              </AlertDescription>
            </Alert>
          )}
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Globe className="h-5 w-5" />
            Diversity & Recommendations
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-3 mb-6">
            {analysis.accessibility.diversityOpportunities.map((opportunity, idx) => (
              <div key={idx} className="flex items-start gap-2 p-3 bg-blue-50 rounded">
                <CheckCircle className="h-4 w-4 text-blue-600 mt-0.5" />
                <span className="text-sm">{opportunity}</span>
              </div>
            ))}
          </div>

          {enhancedData?.accessibilityDetails?.improvementRecommendations && (
            <div className="space-y-4">
              <h4 className="font-medium">Improvement Recommendations</h4>
              
              {enhancedData.accessibilityDetails.improvementRecommendations.languageChanges && (
                <Alert>
                  <Globe className="h-4 w-4" />
                  <AlertDescription className="text-xs">
                    <div><strong>Language Improvements:</strong></div>
                    <ul className="list-disc list-inside ml-2">
                      {enhancedData.accessibilityDetails.improvementRecommendations.languageChanges.map((change, idx) => (
                        <li key={idx}>{change}</li>
                      ))}
                    </ul>
                  </AlertDescription>
                </Alert>
              )}

              {enhancedData.accessibilityDetails.bangladeshContext && (
                <Alert>
                  <Globe className="h-4 w-4" />
                  <AlertDescription className="text-xs">
                    <div className="space-y-2">
                      <div><strong>Bangladesh Context:</strong></div>
                      <div>{enhancedData.accessibilityDetails.bangladeshContext.culturalConsiderations}</div>
                      
                      {enhancedData.accessibilityDetails.bangladeshContext.localInclusionPractices && (
                        <div>
                          <strong>Local Practices:</strong>
                          <ul className="list-disc list-inside ml-2">
                            {enhancedData.accessibilityDetails.bangladeshContext.localInclusionPractices.map((practice, idx) => (
                              <li key={idx}>{practice}</li>
                            ))}
                          </ul>
                        </div>
                      )}
                    </div>
                  </AlertDescription>
                </Alert>
              )}
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
};

export default AccessibilityTab;