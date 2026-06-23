'use client'
import React from 'react';
import { motion } from 'framer-motion';
import { 
  DollarSign,
  Users,
  TrendingDown,
  Target,
  Eye
} from 'lucide-react';

const Overview = () => {
  const kpiMetrics = [
    {
      title: 'Potential Annual Savings',
      value: '$2.4M',
      change: '+12%',
      icon: DollarSign,
      color: 'emerald',
      description: 'Total cost reduction opportunity identified'
    },
    {
      title: 'Role Redundancy Detected',
      value: '23%',
      change: '-8%',
      icon: Users,
      color: 'red',
      description: 'Percentage of overlapping responsibilities'
    },
    {
      title: 'Optimization Opportunities',
      value: '47',
      change: '+15',
      icon: Target,
      color: 'blue',
      description: 'Actionable recommendations generated'
    },
    {
      title: 'Efficiency Improvement',
      value: '34%',
      change: '+22%',
      icon: TrendingDown,
      color: 'purple',
      description: 'Projected productivity increase'
    }
  ];

  const departmentData = [
    { dept: 'Engineering', roles: 45, redundancy: 15, savings: 890000, priority: 'medium' },
    { dept: 'Sales', roles: 32, redundancy: 28, savings: 650000, priority: 'high' },
    { dept: 'Marketing', roles: 18, redundancy: 31, savings: 420000, priority: 'high' },
    { dept: 'Operations', roles: 22, redundancy: 22, savings: 380000, priority: 'medium' },
    { dept: 'HR', roles: 10, redundancy: 18, savings: 160000, priority: 'low' }
  ];

  const overlapMatrix = [
    { role1: 'Marketing Manager', role2: 'Campaign Manager', similarity: 78 },
    { role1: 'Sales Coordinator', role2: 'Customer Success Coordinator', similarity: 65 },
    { role1: 'Data Analyst', role2: 'Business Analyst', similarity: 71 },
    { role1: 'HR Generalist', role2: 'People Operations Specialist', similarity: 82 },
    { role1: 'Product Manager', role2: 'Product Owner', similarity: 89 }
  ];

  const fadeInUp = {
    initial: { opacity: 0, y: 20 },
    animate: { opacity: 1, y: 0 },
    transition: { duration: 0.5 }
  };

  return (
    <div className="space-y-6">
      {/* KPI Cards */}
      <motion.div 
        className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6"
        {...fadeInUp}
      >
        {kpiMetrics.map((metric, index) => (
          <div key={index} className="bg-white rounded-2xl p-6 border border-slate-200 hover:shadow-lg transition-all">
            <div className="flex items-center justify-between mb-4">
              <div className={`p-3 rounded-xl bg-gradient-to-br ${
                metric.color === 'emerald' ? 'from-emerald-500 to-teal-500' :
                metric.color === 'red' ? 'from-red-500 to-orange-500' :
                metric.color === 'blue' ? 'from-blue-500 to-cyan-500' :
                'from-purple-500 to-pink-500'
              }`}>
                <metric.icon className="w-6 h-6 text-white" />
              </div>
              <span className={`text-sm font-medium ${
                metric.change.startsWith('+') ? 'text-emerald-600' : 'text-red-600'
              }`}>
                {metric.change}
              </span>
            </div>
            <div className="text-2xl font-bold text-slate-900 mb-1">{metric.value}</div>
            <div className="text-slate-600 text-sm font-medium mb-2">{metric.title}</div>
            <div className="text-slate-500 text-xs">{metric.description}</div>
          </div>
        ))}
      </motion.div>

      {/* Department Analysis */}
      <motion.div 
        className="bg-white rounded-2xl p-6 border border-slate-200"
        {...fadeInUp}
        transition={{ delay: 0.1 }}
      >
        <div className="flex items-center justify-between mb-6">
          <h3 className="text-xl font-semibold text-slate-900">Department Breakdown</h3>
          <button className="text-blue-600 hover:text-blue-700 font-medium text-sm">
            View Details →
          </button>
        </div>
        <div className="space-y-4">
          {departmentData.map((dept, index) => (
            <div key={index} className="flex items-center justify-between p-4 bg-slate-50 rounded-xl">
              <div className="flex items-center space-x-4">
                <div className={`w-3 h-3 rounded-full ${
                  dept.priority === 'high' ? 'bg-red-500' :
                  dept.priority === 'medium' ? 'bg-orange-500' : 'bg-emerald-500'
                }`}></div>
                <div>
                  <div className="font-semibold text-slate-900">{dept.dept}</div>
                  <div className="text-sm text-slate-600">{dept.roles} roles analyzed</div>
                </div>
              </div>
              <div className="text-right">
                <div className="font-semibold text-slate-900">${(dept.savings / 1000).toFixed(0)}K</div>
                <div className="text-sm text-slate-600">{dept.redundancy}% redundancy</div>
              </div>
            </div>
          ))}
        </div>
      </motion.div>

      {/* Top Overlaps */}
      <motion.div 
        className="bg-white rounded-2xl p-6 border border-slate-200"
        {...fadeInUp}
        transition={{ delay: 0.2 }}
      >
        <h3 className="text-xl font-semibold text-slate-900 mb-6">Highest Role Overlaps</h3>
        <div className="space-y-4">
          {overlapMatrix.map((overlap, index) => (
            <div key={index} className="flex items-center justify-between p-4 border border-slate-200 rounded-xl">
              <div>
                <div className="font-medium text-slate-900">
                  {overlap.role1} ↔ {overlap.role2}
                </div>
                <div className="text-sm text-slate-600">Role similarity analysis</div>
              </div>
              <div className="flex items-center space-x-3">
                <div className="text-right">
                  <div className="font-semibold text-slate-900">{overlap.similarity}%</div>
                  <div className="text-xs text-slate-500">similarity</div>
                </div>
                <button className="p-2 hover:bg-slate-100 rounded-lg transition-colors">
                  <Eye className="w-4 h-4 text-slate-600" />
                </button>
              </div>
            </div>
          ))}
        </div>
      </motion.div>
    </div>
  );
};

export default Overview;