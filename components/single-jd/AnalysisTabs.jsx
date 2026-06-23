// components/single-jd/AnalysisTabs.jsx
'use client'
import React from 'react';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import OverviewTab from './tabs/OverviewTab';
import DeepAnalysisTab from './tabs/DeepAnalysisTab';
import MarketInsightsTab from './tabs/MarketInsightsTab';
import RecommendationsTab from './tabs/RecommendationsTab';
import AccessibilityTab from './tabs/AccessibilityTab';

const AnalysisTabs = ({ analysis, enhancedData }) => {
  if (!analysis) return null;

  return (
    <Tabs defaultValue="overview" className="space-y-4">
      <TabsList className="grid w-full grid-cols-5">
        <TabsTrigger value="overview">Overview</TabsTrigger>
        <TabsTrigger value="analysis">Deep Analysis</TabsTrigger>
        <TabsTrigger value="market">Market Insights</TabsTrigger>
        <TabsTrigger value="suggestions">Recommendations</TabsTrigger>
        <TabsTrigger value="accessibility">Accessibility</TabsTrigger>
      </TabsList>

      <TabsContent value="overview">
        <OverviewTab analysis={analysis} enhancedData={enhancedData} />
      </TabsContent>

      <TabsContent value="analysis">
        <DeepAnalysisTab analysis={analysis} enhancedData={enhancedData} />
      </TabsContent>

      <TabsContent value="market">
        <MarketInsightsTab analysis={analysis} enhancedData={enhancedData} />
      </TabsContent>

      <TabsContent value="suggestions">
        <RecommendationsTab analysis={analysis} enhancedData={enhancedData} />
      </TabsContent>

      <TabsContent value="accessibility">
        <AccessibilityTab analysis={analysis} enhancedData={enhancedData} />
      </TabsContent>
    </Tabs>
  );
};

export default AnalysisTabs;