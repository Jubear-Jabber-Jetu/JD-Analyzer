// components/single-jd/QuickStats.jsx
'use client'
import React, { memo, useMemo } from 'react';
import { Card, CardContent } from '@/components/ui/card';
import { 
  TrendingUp, Target, Zap, BarChart3, DollarSign, Users
} from 'lucide-react';

const QuickStats = memo(({ analysis }) => {
  const stats = useMemo(() => {
    if (!analysis?.metrics || !analysis?.impact) return [];

    const metrics = analysis.metrics;
    const impact = analysis.impact;

    return [
      {
        icon: TrendingUp,
        value: `${metrics.transactionalLoad || 0}%`,
        label: 'Transactional',
        color: 'text-blue-600'
      },
      {
        icon: Target,
        value: `${metrics.strategicLoad || 0}%`,
        label: 'Strategic',
        color: 'text-purple-600'
      },
      {
        icon: Zap,
        value: `${metrics.creativityLoad || 0}%`,
        label: 'Creative',
        color: 'text-orange-600'
      },
      {
        icon: BarChart3,
        value: metrics.complexityScore || 0,
        label: 'Complexity',
        color: 'text-indigo-600'
      },
      {
        icon: DollarSign,
        value: `${Math.round((impact.annualSavings || 0) / 1000)}K`,
        label: 'Potential Impact',
        color: 'text-green-600'
      },
      {
        icon: Users,
        value: impact.fteImpact || '0',
        label: 'FTE Impact',
        color: 'text-teal-600'
      }
    ];
  }, [analysis?.metrics, analysis?.impact]);

  if (!analysis || stats.length === 0) return null;

  return (
    <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-4">
      {stats.map((stat, index) => {
        const IconComponent = stat.icon;
        return (
          <Card key={index} className="text-center">
            <CardContent className="pt-4">
              <IconComponent className={`h-6 w-6 mx-auto mb-2 ${stat.color}`} />
              <div className="text-lg font-bold">{stat.value}</div>
              <div className="text-xs text-gray-600">{stat.label}</div>
            </CardContent>
          </Card>
        );
      })}
    </div>
  );
});

QuickStats.displayName = 'QuickStats';

export default QuickStats;