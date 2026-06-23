// components/single-jd/StreamingAnalysisTabs.jsx
'use client'
import React from 'react';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Badge } from '@/components/ui/badge';
import OverviewTab from './tabs/OverviewTab';
import DeepAnalysisTab from './tabs/DeepAnalysisTab';
import MarketInsightsTab from './tabs/MarketInsightsTab';
import RecommendationsTab from './tabs/RecommendationsTab';
import AccessibilityTab from './tabs/AccessibilityTab';

const StreamingAnalysisTabs = ({ analysisState }) => {
  const { steps, finalResult } = analysisState;
  
  const getTabAvailability = (tabName) => {
    const requirements = {
      overview: ['main', 'workDistribution'],
      analysis: ['main', 'scoreJustification'],
      market: ['main', 'bangladeshMarket'],
      suggestions: ['main', 'roleOptimization'],
      accessibility: ['main', 'accessibilityDetails']
    };
    
    return requirements[tabName]?.every(step => 
      steps[step]?.status === 'completed' && steps[step]?.data
    );
  };

  const getTabData = (tabName) => {
    if (!getTabAvailability(tabName)) return null;
    
    return {
      analysis: finalResult?.analysis || steps.main?.data,
      enhancedData: finalResult?.enhancedData || {
        workDistribution: steps.workDistribution?.data,
        scoreDetails: steps.scoreJustification?.data,
        detailedJustifications: steps.scoreJustification?.data?.detailedJustifications,
        bangladeshMarket: steps.bangladeshMarket?.data,
        accessibilityDetails: steps.accessibilityDetails?.data,
        roleOptimization: steps.roleOptimization?.data,
        flagDetails: steps.scoreJustification?.data?.flagDetails,
        additionalInsights: steps.roleOptimization?.data?.insights,
        skillsAnalysis: steps.bangladeshMarket?.data?.skillsAnalysis
      }
    };
  };

  const TabTriggerWithBadge = ({ value, children, available }) => (
    <TabsTrigger value={value} disabled={!available} className="relative">
      {children}
      {available && (
        <Badge variant="secondary" className="ml-2 text-xs">
          Ready
        </Badge>
      )}
    </TabsTrigger>
  );

  return (
    <Tabs defaultValue="overview" className="space-y-4">
      <TabsList className="grid w-full grid-cols-5">
        <TabTriggerWithBadge value="overview" available={getTabAvailability('overview')}>
          Overview
        </TabTriggerWithBadge>
        <TabTriggerWithBadge value="analysis" available={getTabAvailability('analysis')}>
          Analysis
        </TabTriggerWithBadge>
        <TabTriggerWithBadge value="market" available={getTabAvailability('market')}>
          Market
        </TabTriggerWithBadge>
        <TabTriggerWithBadge value="suggestions" available={getTabAvailability('suggestions')}>
          Suggestions
        </TabTriggerWithBadge>
        <TabTriggerWithBadge value="accessibility" available={getTabAvailability('accessibility')}>
          Accessibility
        </TabTriggerWithBadge>
      </TabsList>

      <TabsContent value="overview">
        {getTabAvailability('overview') ? (
          <OverviewTab {...getTabData('overview')} />
        ) : (
          <div className="p-8 text-center text-gray-500">
            Waiting for analysis data...
          </div>
        )}
      </TabsContent>

      <TabsContent value="analysis">
        {getTabAvailability('analysis') ? (
          <DeepAnalysisTab {...getTabData('analysis')} />
        ) : (
          <div className="p-8 text-center text-gray-500">
            Waiting for detailed analysis...
          </div>
        )}
      </TabsContent>

      <TabsContent value="market">
        {getTabAvailability('market') ? (
          <MarketInsightsTab {...getTabData('market')} />
        ) : (
          <div className="p-8 text-center text-gray-500">
            Waiting for market analysis...
          </div>
        )}
      </TabsContent>

      <TabsContent value="suggestions">
        {getTabAvailability('suggestions') ? (
          <RecommendationsTab {...getTabData('suggestions')} />
        ) : (
          <div className="p-8 text-center text-gray-500">
            Waiting for optimization insights...
          </div>
        )}
      </TabsContent>

      <TabsContent value="accessibility">
        {getTabAvailability('accessibility') ? (
          <AccessibilityTab {...getTabData('accessibility')} />
        ) : (
          <div className="p-8 text-center text-gray-500">
            Waiting for accessibility analysis...
          </div>
        )}
      </TabsContent>
    </Tabs>
  );
};

export default StreamingAnalysisTabs;