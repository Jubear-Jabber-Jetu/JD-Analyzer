// components/single-jd/shared/ImpactSummary.jsx
'use client'
import React from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { MessageSquare } from 'lucide-react';

const ImpactSummary = ({ analysis }) => {
  if (!analysis) return null;

  return (
    <Card className="bg-gradient-to-r from-blue-50 to-purple-50">
      <CardHeader>
        <CardTitle className="text-center">Expected Impact Summary</CardTitle>
      </CardHeader>
      <CardContent>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 text-center">
          <div>
            <div className="text-3xl font-bold text-blue-600 mb-2">
              {analysis.impact.productivityGains}%
            </div>
            <div className="text-sm text-gray-600">Productivity Gains</div>
          </div>
          <div>
            <div className="text-3xl font-bold text-green-600 mb-2">
              ৳{(analysis.impact.annualSavings/1000).toFixed(0)}K
            </div>
            <div className="text-sm text-gray-600">Annual Savings</div>
          </div>
          <div>
            <div className="text-3xl font-bold text-purple-600 mb-2">
              {analysis.impact.fteImpact}
            </div>
            <div className="text-sm text-gray-600">FTE Impact</div>
          </div>
        </div>
        <div className="mt-4 p-3 bg-white rounded-lg">
          <div className="flex items-center gap-2 text-sm">
            <MessageSquare className="h-4 w-4 text-blue-600" />
            <span className="font-medium">Retention Impact:</span>
            <span className="text-gray-600">{analysis.impact.retentionImpact}</span>
          </div>
        </div>
      </CardContent>
    </Card>
  );
};

export default ImpactSummary;