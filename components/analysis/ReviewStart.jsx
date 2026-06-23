import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { 
  CheckCircle, 
  Edit3, 
  Play, 
  ArrowLeft,
  FolderPlus,
  Upload,
  Building2,
  Clock,
  Target,
  Users,
  FileText,
  Zap
} from 'lucide-react';

const ReviewStart = ({ onStart, onBack, projectData, fileData, companyData }) => {
  const [isStarting, setIsStarting] = useState(false);

  const handleStart = async () => {
    setIsStarting(true);
    // Simulate brief loading before starting analysis
    setTimeout(() => {
      onStart?.({
        project: projectData,
        files: fileData,
        company: companyData
      });
    }, 1000);
  };

  const getAnalysisTypeLabel = (type) => {
    const types = {
      comprehensive: 'Comprehensive Analysis',
      focused: 'Focused Review',
      quick: 'Quick Scan'
    };
    return types[type] || type;
  };

  const getPriorityLabel = (priority) => {
    const priorities = {
      'cost-optimization': 'Cost Optimization',
      'efficiency': 'Operational Efficiency',
      'restructuring': 'Org Restructuring'
    };
    return priorities[priority] || priority;
  };

  const getSizeLabel = (size) => {
    const sizes = {
      startup: '1-50 employees',
      small: '51-200 employees',
      medium: '201-1000 employees',
      large: '1000+ employees'
    };
    return sizes[size] || size;
  };

  const estimatedDuration = projectData?.analysisType === 'comprehensive' ? '15-20 minutes' :
                           projectData?.analysisType === 'focused' ? '8-12 minutes' : '3-5 minutes';

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 to-blue-50 flex items-center justify-center p-4">
      <div className="max-w-2xl w-full">
        <motion.div 
          className="text-center mb-8"
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
        >
          <div className="w-16 h-16 bg-gradient-to-br from-blue-600 to-purple-600 rounded-2xl flex items-center justify-center mx-auto mb-4">
            <CheckCircle className="w-8 h-8 text-white" />
          </div>
          <h1 className="text-3xl font-bold text-slate-900 mb-2">Review & Start Analysis</h1>
          <p className="text-slate-600">Confirm your settings before beginning the analysis</p>
        </motion.div>

        {/* Project Summary */}
        <motion.div 
          className="bg-white rounded-2xl p-6 mb-6 shadow-sm border border-slate-200"
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1 }}
        >
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-lg font-semibold text-slate-900 flex items-center">
              <FolderPlus className="w-5 h-5 mr-2 text-blue-600" />
              Project Setup
            </h3>
            <button className="text-blue-600 hover:text-blue-800 text-sm font-medium transition-colors">
              <Edit3 className="w-4 h-4" />
            </button>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-sm">
            <div>
              <span className="text-slate-600">Project Name:</span>
              <div className="font-medium text-slate-900">{projectData?.projectName}</div>
            </div>
            <div>
              <span className="text-slate-600">Analysis Type:</span>
              <div className="font-medium text-slate-900">{getAnalysisTypeLabel(projectData?.analysisType)}</div>
            </div>
            <div>
              <span className="text-slate-600">Primary Focus:</span>
              <div className="font-medium text-slate-900">{getPriorityLabel(projectData?.priority)}</div>
            </div>
            <div>
              <span className="text-slate-600">Estimated Duration:</span>
              <div className="font-medium text-slate-900">{estimatedDuration}</div>
            </div>
          </div>
        </motion.div>

        {/* Files Summary */}
        <motion.div 
          className="bg-white rounded-2xl p-6 mb-6 shadow-sm border border-slate-200"
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2 }}
        >
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-lg font-semibold text-slate-900 flex items-center">
              <Upload className="w-5 h-5 mr-2 text-blue-600" />
              Uploaded Files
            </h3>
            <button className="text-blue-600 hover:text-blue-800 text-sm font-medium transition-colors">
              <Edit3 className="w-4 h-4" />
            </button>
          </div>
          <div className="space-y-2">
            {fileData?.files?.slice(0, 3).map((file, index) => (
              <div key={index} className="flex items-center space-x-3 text-sm">
                <FileText className="w-4 h-4 text-slate-400" />
                <span className="text-slate-700 truncate">{file.name}</span>
                <CheckCircle className="w-4 h-4 text-emerald-500" />
              </div>
            ))}
            {fileData?.files?.length > 3 && (
              <div className="text-sm text-slate-600">
                +{fileData.files.length - 3} more files
              </div>
            )}
          </div>
          <div className="mt-3 text-sm text-slate-600">
            Total: {fileData?.files?.length || 0} files uploaded
          </div>
        </motion.div>

        {/* Company Context Summary */}
        <motion.div 
          className="bg-white rounded-2xl p-6 mb-6 shadow-sm border border-slate-200"
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.3 }}
        >
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-lg font-semibold text-slate-900 flex items-center">
              <Building2 className="w-5 h-5 mr-2 text-blue-600" />
              Company Context
            </h3>
            <button className="text-blue-600 hover:text-blue-800 text-sm font-medium transition-colors">
              <Edit3 className="w-4 h-4" />
            </button>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-sm">
            <div>
              <span className="text-slate-600">Company:</span>
              <div className="font-medium text-slate-900">{companyData?.companyInfo?.companyName}</div>
            </div>
            <div>
              <span className="text-slate-600">Industry:</span>
              <div className="font-medium text-slate-900">{companyData?.companyInfo?.industry}</div>
            </div>
            <div>
              <span className="text-slate-600">Size:</span>
              <div className="font-medium text-slate-900">{getSizeLabel(companyData?.companyInfo?.size)}</div>
            </div>
            <div>
              <span className="text-slate-600">Primary Goals:</span>
              <div className="font-medium text-slate-900">
                {companyData?.companyInfo?.goals?.slice(0, 2).join(', ')}
                {companyData?.companyInfo?.goals?.length > 2 && '...'}
              </div>
            </div>
          </div>
        </motion.div>

        {/* Analysis Preview */}
        <motion.div 
          className="bg-gradient-to-br from-blue-50 to-purple-50 rounded-2xl p-6 mb-6 border border-blue-200"
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.4 }}
        >
          <h3 className="text-lg font-semibold text-slate-900 mb-4 flex items-center">
            <Target className="w-5 h-5 mr-2 text-blue-600" />
            What We'll Analyze
          </h3>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="space-y-3">
              <div className="flex items-center text-sm">
                <Users className="w-4 h-4 text-blue-600 mr-2" />
                <span className="text-slate-700">Role overlap analysis</span>
              </div>
              <div className="flex items-center text-sm">
                <Target className="w-4 h-4 text-blue-600 mr-2" />
                <span className="text-slate-700">Redundancy identification</span>
              </div>
            </div>
            <div className="space-y-3">
              <div className="flex items-center text-sm">
                <Zap className="w-4 h-4 text-blue-600 mr-2" />
                <span className="text-slate-700">Optimization opportunities</span>
              </div>
              <div className="flex items-center text-sm">
                <CheckCircle className="w-4 h-4 text-blue-600 mr-2" />
                <span className="text-slate-700">Actionable recommendations</span>
              </div>
            </div>
          </div>
        </motion.div>

        {/* Start Analysis */}
        <motion.div 
          className="bg-white rounded-2xl p-6 mb-6 shadow-sm border border-slate-200"
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.5 }}
        >
          <div className="text-center">
            <div className="flex items-center justify-center mb-4">
              <Clock className="w-6 h-6 text-slate-600 mr-2" />
              <span className="text-slate-700">Estimated completion: {estimatedDuration}</span>
            </div>
            <p className="text-slate-600 mb-6">
              Our AI will process your data and generate comprehensive insights. 
              You can close this window and return later - we'll save your progress.
            </p>
            <button
              onClick={handleStart}
              disabled={isStarting}
              className={`flex items-center mx-auto px-8 py-4 rounded-xl font-semibold text-lg transition-all ${
                isStarting
                  ? 'bg-slate-200 text-slate-400 cursor-not-allowed'
                  : 'bg-gradient-to-r from-emerald-600 to-teal-600 text-white hover:from-emerald-700 hover:to-teal-700 transform hover:scale-105 shadow-lg'
              }`}
            >
              {isStarting ? (
                <>
                  <div className="animate-spin rounded-full h-5 w-5 border-b-2 border-slate-400 mr-3" />
                  Starting Analysis...
                </>
              ) : (
                <>
                  <Play className="w-6 h-6 mr-3" />
                  Start Analysis
                </>
              )}
            </button>
          </div>
        </motion.div>

        <motion.div 
          className="flex justify-between"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.6 }}
        >
          <button
            onClick={() => onBack?.()}
            disabled={isStarting}
            className={`flex items-center px-6 py-3 font-medium transition-colors ${
              isStarting 
                ? 'text-slate-400 cursor-not-allowed'
                : 'text-slate-600 hover:text-slate-800'
            }`}
          >
            <ArrowLeft className="w-5 h-5 mr-2" />
            Back
          </button>
          <div className="text-sm text-slate-500 flex items-center">
            <CheckCircle className="w-4 h-4 mr-1" />
            All data encrypted & secure
          </div>
        </motion.div>
      </div>
    </div>
  );
};

export default ReviewStart;