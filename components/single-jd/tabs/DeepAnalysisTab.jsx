// components/single-jd/tabs/DeepAnalysisTab.jsx
'use client'
import React from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Progress } from '@/components/ui/progress';
import { Badge } from '@/components/ui/badge';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { AlertTriangle, CheckCircle, Info } from 'lucide-react';

const DeepAnalysisTab = ({ analysis, enhancedData }) => {
  const getDetailedJustification = (scoreType) => {
    if (!enhancedData?.detailedJustifications) return null;
    return enhancedData.detailedJustifications[scoreType];
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
      <Card>
        <CardHeader>
          <CardTitle>Role Quality Assessment</CardTitle>
        </CardHeader>
        <CardContent className="space-y-6">
          {Object.entries(analysis.deepAnalysis).map(([key, value]) => (
            <div key={key}>
              <div className="flex justify-between mb-2">
                <span className="text-sm capitalize font-medium">
                  {key.replace(/([A-Z])/g, ' $1').trim()}
                </span>
                <span className="font-bold">{value.score}/100</span>
              </div>
              <Progress value={value.score} className="h-2 mb-2" />
              
              {/* Original brief reasoning */}
              <p className="text-xs text-gray-600 mb-2">{value.reasoning}</p>
              
              {/* Enhanced detailed justification */}
              {getDetailedJustification(key) && (
                <Alert>
                  <Info className="h-4 w-4" />
                  <AlertDescription className="text-xs">
                    <div className="space-y-2">
                      <div><strong>Detailed Analysis:</strong></div>
                      <div>{getDetailedJustification(key)?.analysis}</div>
                      
                      {getDetailedJustification(key)?.strengths && (
                        <div>
                          <strong>Strengths:</strong>
                          <ul className="list-disc list-inside ml-2">
                            {getDetailedJustification(key).strengths.map((strength, idx) => (
                              <li key={idx}>{strength}</li>
                            ))}
                          </ul>
                        </div>
                      )}
                      
                      {getDetailedJustification(key)?.improvements && (
                        <div>
                          <strong>Areas for Improvement:</strong>
                          <ul className="list-disc list-inside ml-2">
                            {getDetailedJustification(key).improvements.map((improvement, idx) => (
                              <li key={idx}>{improvement}</li>
                            ))}
                          </ul>
                        </div>
                      )}
                      
                      {getDetailedJustification(key)?.impact && (
                        <div>
                          <strong>Impact:</strong> {getDetailedJustification(key).impact}
                        </div>
                      )}
                    </div>
                  </AlertDescription>
                </Alert>
              )}
            </div>
          ))}
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Analysis Flags & Issues</CardTitle>
        </CardHeader>
        <CardContent>
          {analysis.flags.length > 0 ? (
            <div className="space-y-3">
              {analysis.flags.map((flag, idx) => (
                <div key={idx} className={`flex items-start gap-2 p-3 rounded-lg ${
                  flag.type === 'warning' ? 'bg-orange-50' : 
                  flag.type === 'success' ? 'bg-green-50' : 'bg-blue-50'
                }`}>
                  <AlertTriangle className={`h-4 w-4 mt-0.5 ${
                    flag.type === 'warning' ? 'text-orange-500' : 
                    flag.type === 'success' ? 'text-green-500' : 'text-blue-500'
                  }`} />
                  <div className="flex-1">
                    <div className="flex items-center gap-2 mb-1">
                      <span className="text-sm font-medium">{flag.label}</span>
                      <Badge variant="outline" className="text-xs">{flag.severity}</Badge>
                    </div>
                    
                    {/* Enhanced flag details */}
                    {enhancedData?.flagDetails?.[idx] && (
                      <div className="text-xs text-gray-600 space-y-1">
                        <div><strong>Details:</strong> {enhancedData.flagDetails[idx].explanation}</div>
                        {enhancedData.flagDetails[idx].recommendations && (
                          <div>
                            <strong>Recommendations:</strong>
                            <ul className="list-disc list-inside ml-2">
                              {enhancedData.flagDetails[idx].recommendations.map((rec, recIdx) => (
                                <li key={recIdx}>{rec}</li>
                              ))}
                            </ul>
                          </div>
                        )}
                      </div>
                    )}
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div className="flex items-center gap-2 p-3 bg-green-50 rounded-lg text-green-700">
              <CheckCircle className="h-4 w-4" />
              <span className="text-sm">No critical issues detected in this job description</span>
            </div>
          )}

          {/* Additional Analysis Insights */}
          {enhancedData?.additionalInsights && (
            <div className="mt-6">
              <h4 className="font-medium mb-3">Additional Analysis Insights</h4>
              <div className="space-y-2">
                {enhancedData.additionalInsights.map((insight, idx) => (
                  <Alert key={idx}>
                    <Info className="h-4 w-4" />
                    <AlertDescription className="text-xs">
                      {insight}
                    </AlertDescription>
                  </Alert>
                ))}
              </div>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
};

export default DeepAnalysisTab;