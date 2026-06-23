// components/single-jd/tabs/MarketInsightsTab.jsx
'use client'
import React from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Progress } from '@/components/ui/progress';
import { Badge } from '@/components/ui/badge';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { TrendingUp, MapPin, DollarSign, AlertTriangle } from 'lucide-react';

const MarketInsightsTab = ({ analysis, enhancedData }) => {
  const getBangladeshSalary = () => {
    if (!enhancedData?.bangladeshMarket?.salaryRange) return null;
    return enhancedData.bangladeshMarket.salaryRange;
  };

  const getMarketContext = () => {
    if (!enhancedData?.bangladeshMarket?.context) return null;
    return enhancedData.bangladeshMarket.context;
  };

  const renderSalarySection = () => {
    const salaryData = getBangladeshSalary();
    
    if (!salaryData) {
      return (
        <div className="p-3 bg-gray-50 rounded-lg">
          <h4 className="font-medium mb-2 flex items-center gap-2">
            <DollarSign className="h-4 w-4" />
            Salary Range (Bangladesh)
          </h4>
          <div className="text-sm text-gray-600">
            No reliable salary data available
          </div>
        </div>
      );
    }

    if (salaryData.min === null || salaryData.max === null) {
      return (
        <div className="p-3 bg-yellow-50 rounded-lg">
          <h4 className="font-medium mb-2 flex items-center gap-2">
            <AlertTriangle className="h-4 w-4 text-yellow-600" />
            Salary Range (Bangladesh)
          </h4>
          <div className="text-sm text-gray-600 mb-2">
            <strong>Data Availability:</strong> {salaryData.dataAvailability}
          </div>
          <div className="text-xs text-gray-500">
            <strong>Source:</strong> {salaryData.source}
          </div>
        </div>
      );
    }

    return (
      <div className="p-3 bg-green-50 rounded-lg">
        <h4 className="font-medium mb-2 flex items-center gap-2">
          <DollarSign className="h-4 w-4" />
          Salary Range (Bangladesh)
        </h4>
        <div className="text-lg font-bold text-green-600">
          ৳{salaryData.min.toLocaleString()} - ৳{salaryData.max.toLocaleString()}
        </div>
        <div className="text-xs text-gray-500 mt-1">
          Monthly salary range • {salaryData.dataAvailability}
        </div>
      </div>
    );
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <MapPin className="h-5 w-5" />
            Bangladesh Market Analysis
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="grid grid-cols-1 gap-4">
            {renderSalarySection()}
            
            <div>
              <h4 className="font-medium mb-2">Market Demand</h4>
              <Badge variant={analysis.marketAnalysis.demandLevel === 'High' ? 'default' : 'secondary'}>
                {analysis.marketAnalysis.demandLevel}
              </Badge>
            </div>
          </div>

          <div>
            <h4 className="font-medium mb-2">Remote Compatibility</h4>
            <div className="flex items-center gap-2">
              <Progress value={analysis.marketAnalysis.remoteCompatibility} className="h-2 flex-1" />
              <span className="text-sm font-medium">{analysis.marketAnalysis.remoteCompatibility}%</span>
            </div>
          </div>

          <div>
            <h4 className="font-medium mb-2">Industry Growth</h4>
            <Badge variant={analysis.marketAnalysis.industryGrowth === 'Growing' ? 'default' : 'secondary'}>
              {analysis.marketAnalysis.industryGrowth}
            </Badge>
          </div>

          {/* Bangladesh Market Context */}
          {getMarketContext() && (
            <Alert>
              <MapPin className="h-4 w-4" />
              <AlertDescription className="text-xs">
                <div className="space-y-2">
                  <div><strong>Bangladesh Market Context:</strong></div>
                  <div>{getMarketContext().overview}</div>
                  
                  {getMarketContext().opportunities && (
                    <div>
                      <strong>Market Opportunities:</strong>
                      <ul className="list-disc list-inside ml-2">
                        {getMarketContext().opportunities.map((opp, idx) => (
                          <li key={idx}>{opp}</li>
                        ))}
                      </ul>
                    </div>
                  )}
                  
                  {getMarketContext().challenges && (
                    <div>
                      <strong>Local Challenges:</strong>
                      <ul className="list-disc list-inside ml-2">
                        {getMarketContext().challenges.map((challenge, idx) => (
                          <li key={idx}>{challenge}</li>
                        ))}
                      </ul>
                    </div>
                  )}
                </div>
              </AlertDescription>
            </Alert>
          )}
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Skills Gap Analysis</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-3">
            {analysis.marketAnalysis.skillsGap.map((skill, idx) => (
              <div key={idx} className="flex items-center gap-2 p-2 bg-yellow-50 rounded">
                <TrendingUp className="h-4 w-4 text-yellow-600" />
                <span className="text-sm">{skill}</span>
              </div>
            ))}
          </div>

          {/* Enhanced Skills Analysis */}
          {enhancedData?.skillsAnalysis && (
            <div className="mt-6">
              <h4 className="font-medium mb-3">Bangladesh Skills Landscape</h4>
              <Alert>
                <TrendingUp className="h-4 w-4" />
                <AlertDescription className="text-xs">
                  <div className="space-y-2">
                    {enhancedData.skillsAnalysis.trends && (
                      <div>
                        <strong>Current Trends:</strong> {enhancedData.skillsAnalysis.trends}
                      </div>
                    )}
                    
                    {enhancedData.skillsAnalysis.recommendations && (
                      <div>
                        <strong>Hiring Recommendations:</strong>
                        <ul className="list-disc list-inside ml-2">
                          {enhancedData.skillsAnalysis.recommendations.map((rec, idx) => (
                            <li key={idx}>{rec}</li>
                          ))}
                        </ul>
                      </div>
                    )}
                  </div>
                </AlertDescription>
              </Alert>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
};

export default MarketInsightsTab;