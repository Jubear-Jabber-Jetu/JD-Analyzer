// app/(dashboard)/dashboard/analysis/start/report/page.js
'use client'
import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { 
  Download,
  Share,
  FileText,
  Users,
  BarChart3
} from 'lucide-react';

// Import the three components
import Overview from '../../../../../../components/reports/Overview';
import Details from '../../../../../../components/reports/Details';
import Recommendations from '../../../../../../components/reports/Recommendations';

const ResultsDashboard = () => {
  const [currentView, setCurrentView] = useState('overview');
  const [selectedDepartment, setSelectedDepartment] = useState('all');

  const departmentData = [
    'Engineering', 'Sales', 'Marketing', 'Operations', 'HR', 'Finance'
  ];

  const fadeInUp = {
    initial: { opacity: 0, y: 20 },
    animate: { opacity: 1, y: 0 },
    transition: { duration: 0.5 }
  };

  const renderCurrentView = () => {
    switch (currentView) {
      case 'overview':
        return <Overview />;
      case 'details':
        return <Details />;
      case 'recommendations':
        return <Recommendations />;
      default:
        return <Overview />;
    }
  };

  return (
    <div className="p-6 space-y-6 bg-slate-50 min-h-screen">
      {/* Header */}
      <motion.div 
        className="flex flex-col lg:flex-row lg:items-center lg:justify-between space-y-4 lg:space-y-0"
        {...fadeInUp}
      >
        <div>
          <h1 className="text-3xl font-bold text-slate-900">Q1 Workforce Analysis Results</h1>
          <p className="text-slate-600 mt-1">Analysis completed on March 20, 2024 • 127 roles analyzed</p>
        </div>
        <div className="flex items-center space-x-3">
          <select 
            value={selectedDepartment} 
            onChange={(e) => setSelectedDepartment(e.target.value)}
            className="px-4 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-500"
          >
            <option value="all">All Departments</option>
            {departmentData.map(dept => (
              <option key={dept} value={dept}>{dept}</option>
            ))}
          </select>
          <button className="flex items-center px-4 py-2 bg-white border border-slate-300 text-slate-700 rounded-lg hover:bg-slate-50">
            <Share className="w-4 h-4 mr-2" />
            Share
          </button>
          <button className="flex items-center px-4 py-2 bg-gradient-to-r from-blue-600 to-purple-600 text-white rounded-lg hover:from-blue-700 hover:to-purple-700">
            <Download className="w-4 h-4 mr-2" />
            Export Report
          </button>
        </div>
      </motion.div>

      {/* View Mode Tabs */}
      <motion.div 
        className="bg-white rounded-xl p-1 border border-slate-200 inline-flex"
        {...fadeInUp}
        transition={{ delay: 0.1 }}
      >
        {[
          { key: 'overview', label: 'Overview', icon: BarChart3 },
          { key: 'details', label: 'Details', icon: FileText },
          { key: 'recommendations', label: 'Recommendations', icon: Users }
        ].map((tab) => (
          <button
            key={tab.key}
            onClick={() => setCurrentView(tab.key)}
            className={`flex items-center px-6 py-2 rounded-lg font-medium transition-all ${
              currentView === tab.key 
                ? 'bg-gradient-to-r from-blue-600 to-purple-600 text-white' 
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            <tab.icon className="w-4 h-4 mr-2" />
            {tab.label}
          </button>
        ))}
      </motion.div>

      {/* Main Content */}
      <motion.div 
        key={currentView}
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.3 }}
      >
        {renderCurrentView()}
      </motion.div>

      {/* Action Center */}
      <motion.div 
        className="bg-gradient-to-br from-blue-50 to-purple-50 rounded-2xl p-6 border border-blue-200"
        {...fadeInUp}
        transition={{ delay: 0.5 }}
      >
        <h3 className="text-xl font-semibold text-slate-900 mb-4">Next Steps</h3>
        <div className="grid md:grid-cols-3 gap-4">
          <button className="flex items-center p-4 bg-white rounded-xl border border-slate-200 hover:shadow-md transition-all">
            <FileText className="w-5 h-5 text-blue-600 mr-3" />
            <span className="font-medium text-slate-900">Generate Executive Report</span>
          </button>
          <button className="flex items-center p-4 bg-white rounded-xl border border-slate-200 hover:shadow-md transition-all">
            <Users className="w-5 h-5 text-purple-600 mr-3" />
            <span className="font-medium text-slate-900">Schedule Implementation</span>
          </button>
          <button className="flex items-center p-4 bg-white rounded-xl border border-slate-200 hover:shadow-md transition-all">
            <BarChart3 className="w-5 h-5 text-emerald-600 mr-3" />
            <span className="font-medium text-slate-900">Track Progress</span>
          </button>
        </div>
      </motion.div>
    </div>
  );
};

export default ResultsDashboard;