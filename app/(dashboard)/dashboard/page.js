// app/(dashboard)/dashboard/page.js
'use client'
import React from 'react';
import { motion } from 'framer-motion';
import { 
  TrendingUp,
  Users,
  DollarSign,
  Zap,
  ArrowRight,
  BarChart3,
  FileText,
  Target
} from 'lucide-react';
import Link from 'next/link';

const Dashboard = () => {
  const benefits = [
    {
      icon: DollarSign,
      title: 'Cost Optimization',
      description: 'Identify potential savings up to 30% through role redundancy analysis',
      color: 'emerald'
    },
    {
      icon: Users,
      title: 'Role Efficiency',
      description: 'Detect overlapping responsibilities and optimize team structures',
      color: 'blue'
    },
    {
      icon: BarChart3,
      title: 'Data-Driven Insights',
      description: 'Get detailed analytics and actionable recommendations',
      color: 'purple'
    },
    {
      icon: Zap,
      title: 'AI-Powered Analysis',
      description: 'Advanced algorithms process job descriptions in minutes',
      color: 'orange'
    }
  ];

  const features = [
    'Upload job descriptions or paste text directly',
    'AI analyzes role similarities and redundancies',
    'Get detailed cost breakdowns and ROI projections',
    'Receive implementation roadmaps',
    'Export comprehensive reports'
  ];

  return (
    <div className="p-6 max-w-6xl mx-auto">
      {/* Header */}
      <motion.div 
        className="text-center mb-12"
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.6 }}
      >
        <h1 className="text-4xl font-bold text-slate-900 mb-4">
          Workforce Optimization Platform
        </h1>
        <p className="text-xl text-slate-600 mb-8 max-w-3xl mx-auto">
          Leverage AI to analyze your organizational structure, identify redundancies, 
          and unlock significant cost savings through intelligent workforce optimization.
        </p>
        
        <Link href="/dashboard/analysis">
          <motion.button 
            className="inline-flex items-center px-8 py-4 bg-gradient-to-r from-blue-600 to-purple-600 text-white text-lg font-semibold rounded-2xl hover:from-blue-700 hover:to-purple-700 transform hover:scale-105 transition-all shadow-lg"
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
          >
            <Target className="w-6 h-6 mr-3" />
            Start Your Analysis
            <ArrowRight className="w-6 h-6 ml-3" />
          </motion.button>
        </Link>
      </motion.div>

      {/* Benefits Grid */}
      <motion.div 
        className="grid md:grid-cols-2 lg:grid-cols-4 gap-6 mb-12"
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.6, delay: 0.2 }}
      >
        {benefits.map((benefit, index) => (
          <div key={index} className="bg-white rounded-2xl p-6 border border-slate-200 hover:shadow-lg transition-all">
            <div className={`inline-flex p-3 rounded-xl mb-4 bg-gradient-to-br ${
              benefit.color === 'emerald' ? 'from-emerald-500 to-teal-500' :
              benefit.color === 'blue' ? 'from-blue-500 to-cyan-500' :
              benefit.color === 'purple' ? 'from-purple-500 to-pink-500' :
              'from-orange-500 to-red-500'
            }`}>
              <benefit.icon className="w-6 h-6 text-white" />
            </div>
            <h3 className="text-lg font-semibold text-slate-900 mb-2">{benefit.title}</h3>
            <p className="text-slate-600 text-sm">{benefit.description}</p>
          </div>
        ))}
      </motion.div>

      {/* How It Works */}
      <motion.div 
        className="bg-gradient-to-br from-blue-50 to-purple-50 rounded-3xl p-8 border border-blue-200 mb-12"
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.6, delay: 0.4 }}
      >
        <h2 className="text-2xl font-bold text-slate-900 text-center mb-8">How It Works</h2>
        <div className="max-w-2xl mx-auto">
          <div className="space-y-4">
            {features.map((feature, index) => (
              <div key={index} className="flex items-center space-x-4">
                <div className="w-8 h-8 bg-gradient-to-r from-blue-600 to-purple-600 text-white rounded-full flex items-center justify-center text-sm font-semibold">
                  {index + 1}
                </div>
                <p className="text-slate-700">{feature}</p>
              </div>
            ))}
          </div>
        </div>
      </motion.div>

      {/* Stats */}
      <motion.div 
        className="grid md:grid-cols-3 gap-8 text-center"
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.6, delay: 0.6 }}
      >
        <div className="bg-white rounded-2xl p-6 border border-slate-200">
          <div className="text-3xl font-bold text-blue-600 mb-2">2.4M+</div>
          <div className="text-slate-600">Average Savings Identified</div>
        </div>
        <div className="bg-white rounded-2xl p-6 border border-slate-200">
          <div className="text-3xl font-bold text-purple-600 mb-2">85%</div>
          <div className="text-slate-600">Accuracy Rate</div>
        </div>
        <div className="bg-white rounded-2xl p-6 border border-slate-200">
          <div className="text-3xl font-bold text-emerald-600 mb-2">15min</div>
          <div className="text-slate-600">Average Analysis Time</div>
        </div>
      </motion.div>
    </div>
  );
};

export default Dashboard;