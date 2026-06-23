// components/single-jd/tabs/RecommendationsTab.jsx
'use client'
import React from 'react';
import { Card, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { Clock, Lightbulb, Zap } from 'lucide-react';

const RecommendationsTab = ({ analysis, enhancedData }) => {
  return (
    <div className="space-y-4">
      {analysis.suggestions.map((suggestion, idx) => (
        <Card key={idx}>
          <CardContent className="pt-4">
            <div className="flex justify-between items-start mb-3">
              <div className="flex items-center gap-2">
                <Badge variant="outline">{suggestion.category}</Badge>
                <Badge variant={suggestion.priority === 'High' ? 'destructive' : 
                              suggestion.priority === 'Medium' ? 'default' : 'secondary'}>
                  {suggestion.priority}
                </Badge>
                <Badge variant="outline" className="text-xs">
                  {suggestion.timeframe}
                </Badge>
              </div>
            </div>
            
            <h3 className="font-semibold mb-2">{suggestion.action}</h3>
            <p className="text-gray-600 text-sm mb-2">{suggestion.description}</p>
            
            <div className="flex items-center gap-2 text-xs text-gray-500">
              <Clock className="h-3 w-3" />
              <span>Impact: {suggestion.estimatedImpact}</span>
            </div>
          </CardContent>
        </Card>
      ))}

      {enhancedData?.roleOptimization && (
        <div className="space-y-4 mt-6">
          <h3 className="font-semibold text-lg">Additional Optimization Insights</h3>
          
          {enhancedData.roleOptimization.insights?.map((insight, idx) => (
            <Alert key={idx}>
              <Lightbulb className="h-4 w-4" />
              <AlertDescription className="text-sm">{insight}</AlertDescription>
            </Alert>
          ))}

          {enhancedData.roleOptimization.automationOpportunities && (
            <Card>
              <CardContent className="pt-4">
                <h4 className="font-medium mb-3 flex items-center gap-2">
                  <Zap className="h-4 w-4" />
                  Automation Opportunities
                </h4>
                <ul className="space-y-2 text-sm">
                  {enhancedData.roleOptimization.automationOpportunities.map((opp, idx) => (
                    <li key={idx} className="text-gray-600">• {opp}</li>
                  ))}
                </ul>
              </CardContent>
            </Card>
          )}
        </div>
      )}
    </div>
  );
};

export default RecommendationsTab;