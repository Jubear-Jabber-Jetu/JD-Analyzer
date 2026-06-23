import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { FolderPlus, Target, ArrowRight, Building } from 'lucide-react';

const ProjectSetup = ({ onNext }) => {
  const [projectName, setProjectName] = useState('');
  const [analysisType, setAnalysisType] = useState('comprehensive');
  const [priority, setPriority] = useState('cost-optimization');
  const [department, setDepartment] = useState('All Departments');

  const analysisTypes = [
    {
      id: 'comprehensive',
      title: 'Comprehensive Analysis',
      description: 'Full organizational review including roles, redundancies, and optimization opportunities',
      duration: '15-20 minutes'
    },
    {
      id: 'focused',
      title: 'Focused Review',
      description: 'Targeted analysis of specific departments or role categories',
      duration: '8-12 minutes'
    },
    {
      id: 'quick',
      title: 'Quick Scan',
      description: 'High-level overview of major inefficiencies and opportunities',
      duration: '3-5 minutes'
    }
  ];

  const departments = [
    'All Departments', 'Human Resources', 'Finance', 'Engineering', 'Sales', 'Marketing', 
    'Operations', 'Customer Service', 'Legal', 'IT', 'Research & Development', 'Other'
  ];

  const priorities = [
    { id: 'cost-optimization', label: 'Cost Optimization', icon: Target },
    { id: 'efficiency', label: 'Operational Efficiency', icon: Building },
    { id: 'restructuring', label: 'Org Restructuring', icon: FolderPlus }
  ];

  const canProceed = projectName.trim().length > 0;

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 to-blue-50 flex items-center justify-center p-4">
      <div className="max-w-2xl w-full">
        <motion.div 
          className="text-center mb-8"
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
        >
          <div className="w-16 h-16 bg-gradient-to-br from-blue-600 to-purple-600 rounded-2xl flex items-center justify-center mx-auto mb-4">
            <FolderPlus className="w-8 h-8 text-white" />
          </div>
          <h1 className="text-3xl font-bold text-slate-900 mb-2">Create New Analysis Project</h1>
          <p className="text-slate-600">Set up your organizational analysis parameters</p>
        </motion.div>

        <motion.div 
          className="bg-white rounded-2xl p-6 mb-6 shadow-sm border border-slate-200"
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1 }}
        >
          <div className="mb-6">
            <label className="block text-sm font-medium text-slate-700 mb-2">
              Project Name
            </label>
            <input
              type="text"
              value={projectName}
              onChange={(e) => setProjectName(e.target.value)}
              placeholder="e.g., Q1 2024 Organizational Review"
              className="w-full px-4 py-3 border border-slate-300 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            />
          </div>

          <div className="mb-6">
            <label className="block text-sm font-medium text-slate-700 mb-2">
              Department Focus
            </label>
            <select
              value={department}
              onChange={(e) => setDepartment(e.target.value)}
              className="w-full px-4 py-3 border border-slate-300 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            >
              {departments.map(dept => (
                <option key={dept} value={dept}>{dept}</option>
              ))}
            </select>
          </div>

          <div className="mb-6">
            <label className="block text-sm font-medium text-slate-700 mb-4">
              Analysis Type
            </label>
            <div className="space-y-3">
              {analysisTypes.map((type) => (
                <div
                  key={type.id}
                  className={`p-4 border rounded-xl cursor-pointer transition-all ${
                    analysisType === type.id
                      ? 'border-blue-300 bg-blue-50'
                      : 'border-slate-200 hover:border-slate-300'
                  }`}
                  onClick={() => setAnalysisType(type.id)}
                >
                  <div className="flex items-start justify-between">
                    <div className="flex-1">
                      <h3 className="font-medium text-slate-900">{type.title}</h3>
                      <p className="text-sm text-slate-600 mt-1">{type.description}</p>
                    </div>
                    <div className="ml-4">
                      <span className="text-xs px-2 py-1 bg-slate-100 rounded-full text-slate-600">
                        {type.duration}
                      </span>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div className="mb-6">
            <label className="block text-sm font-medium text-slate-700 mb-4">
              Primary Focus
            </label>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
              {priorities.map((item) => {
                const Icon = item.icon;
                return (
                  <div
                    key={item.id}
                    className={`p-4 border rounded-xl cursor-pointer transition-all text-center ${
                      priority === item.id
                        ? 'border-blue-300 bg-blue-50'
                        : 'border-slate-200 hover:border-slate-300'
                    }`}
                    onClick={() => setPriority(item.id)}
                  >
                    <Icon className={`w-6 h-6 mx-auto mb-2 ${
                      priority === item.id ? 'text-blue-600' : 'text-slate-400'
                    }`} />
                    <div className="text-sm font-medium text-slate-900">{item.label}</div>
                  </div>
                );
              })}
            </div>
          </div>
        </motion.div>

        <motion.div 
          className="flex justify-between"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.3 }}
        >
          <button className="px-6 py-3 text-slate-600 hover:text-slate-800 font-medium transition-colors">
            Cancel
          </button>
          <button
            onClick={() => onNext?.({ projectName, analysisType, priority, department })}
            disabled={!canProceed}
            className={`flex items-center px-6 py-3 rounded-xl font-medium transition-all ${
              canProceed
                ? 'bg-gradient-to-r from-blue-600 to-purple-600 text-white hover:from-blue-700 hover:to-purple-700 transform hover:scale-105'
                : 'bg-slate-200 text-slate-400 cursor-not-allowed'
            }`}
          >
            Continue
            <ArrowRight className="w-5 h-5 ml-2" />
          </button>
        </motion.div>
      </div>
    </div>
  );
};

export default ProjectSetup;