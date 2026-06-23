import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { 
  Building2, 
  Users, 
  DollarSign, 
  Target, 
  ArrowRight, 
  ArrowLeft,
  Info,
  Link,
  Upload,
  CheckCircle,
  X,
  Globe,
  FileText,
  Edit3,
  Eye,
  EyeOff
} from 'lucide-react';

const CompanyContext = ({ onNext, onBack, projectData, fileData }) => {
  const [autoPopulateMethod, setAutoPopulateMethod] = useState('');
  const [websiteUrl, setWebsiteUrl] = useState('');
  const [isAutoPopulating, setIsAutoPopulating] = useState(false);
  const [autoPopulated, setAutoPopulated] = useState(false);
  const [showManualForm, setShowManualForm] = useState(false);
  const [organogramFile, setOrganogramFile] = useState(null);
  
  const [companyInfo, setCompanyInfo] = useState({
    companyName: '',
    industry: '',
    size: '',
    revenue: '',
    mission: '',
    vision: '',
    currentChallenges: [],
    goals: [],
    timeline: '',
    budget: '',
    additionalNotes: ''
  });

  const industries = [
    'Technology', 'Healthcare', 'Financial Services', 'Manufacturing', 
    'Retail', 'Education', 'Government', 'Non-profit', 'Other'
  ];

  const companySizes = [
    { value: 'startup', label: '1-50 employees' },
    { value: 'small', label: '51-200 employees' },
    { value: 'medium', label: '201-1000 employees' },
    { value: 'large', label: '1000+ employees' }
  ];

  const challenges = [
    'High operational costs', 'Role redundancies', 'Unclear reporting structures',
    'Skills gaps', 'Low productivity', 'Rapid growth scaling', 'Post-merger integration'
  ];

  const businessGoals = [
    'Reduce operational costs', 'Improve efficiency', 'Restructure teams',
    'Eliminate redundancies', 'Optimize workflows', 'Prepare for growth', 'Improve employee satisfaction'
  ];

  const timelines = [
    { value: 'immediate', label: 'Immediate (within 30 days)' },
    { value: 'short', label: 'Short-term (1-3 months)' },
    { value: 'medium', label: 'Medium-term (3-6 months)' },
    { value: 'long', label: 'Long-term (6+ months)' }
  ];

  const budgets = [
    { value: 'under-50k', label: 'Under $50K' },
    { value: '50k-200k', label: '$50K - $200K' },
    { value: '200k-500k', label: '$200K - $500K' },
    { value: 'over-500k', label: 'Over $500K' }
  ];

  const handleAutoPopulate = async () => {
    if (!websiteUrl && !autoPopulateMethod) return;
    
    setIsAutoPopulating(true);
    
    // Simulate auto-population process
    setTimeout(() => {
      const mockData = {
        companyName: 'TechCorp Solutions',
        industry: 'Technology',
        size: 'medium',
        mission: 'To deliver innovative technology solutions that transform businesses',
        vision: 'To be the leading provider of digital transformation services globally',
        goals: ['Improve efficiency', 'Reduce operational costs'],
        currentChallenges: ['Rapid growth scaling', 'Skills gaps']
      };
      
      setCompanyInfo(prev => ({ ...prev, ...mockData }));
      setAutoPopulated(true);
      setIsAutoPopulating(false);
    }, 2000);
  };

  const handleOrganogramUpload = (event) => {
    const file = event.target.files[0];
    if (file) {
      setOrganogramFile(file);
    }
  };

  const toggleArrayItem = (array, item, setter) => {
    if (array.includes(item)) {
      setter(array.filter(i => i !== item));
    } else {
      setter([...array, item]);
    }
  };

  const canProceed = companyInfo.companyName || autoPopulated || showManualForm;
  const hasAnyData = companyInfo.companyName || companyInfo.industry || companyInfo.size;

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 to-blue-50 flex items-center justify-center p-4">
      <div className="max-w-2xl w-full">
        <motion.div 
          className="text-center mb-8"
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
        >
          <div className="w-16 h-16 bg-gradient-to-br from-blue-600 to-purple-600 rounded-2xl flex items-center justify-center mx-auto mb-4">
            <Building2 className="w-8 h-8 text-white" />
          </div>
          <h1 className="text-3xl font-bold text-slate-900 mb-2">Company Context</h1>
          <p className="text-slate-600">Auto-populate from website or fill manually</p>
        </motion.div>

        {/* Auto-populate Options */}
        {!autoPopulated && !showManualForm && (
          <motion.div 
            className="bg-white rounded-2xl p-6 mb-6 shadow-sm border border-slate-200"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.1 }}
          >
            <h3 className="text-lg font-semibold text-slate-900 mb-4">Quick Setup Options</h3>
            
            {/* Website URL */}
            <div className="mb-4">
              <label className="block text-sm font-medium text-slate-700 mb-2">
                Company Website URL
              </label>
              <div className="flex space-x-3">
                <div className="flex-1 relative">
                  <Globe className="absolute left-3 top-1/2 transform -translate-y-1/2 w-5 h-5 text-slate-400" />
                  <input
                    type="url"
                    value={websiteUrl}
                    onChange={(e) => setWebsiteUrl(e.target.value)}
                    placeholder="https://yourcompany.com"
                    className="w-full pl-10 pr-4 py-3 border border-slate-300 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  />
                </div>
                <button
                  onClick={handleAutoPopulate}
                  disabled={!websiteUrl || isAutoPopulating}
                  className={`px-6 py-3 rounded-xl font-medium transition-all ${
                    websiteUrl && !isAutoPopulating
                      ? 'bg-blue-600 text-white hover:bg-blue-700'
                      : 'bg-slate-200 text-slate-400 cursor-not-allowed'
                  }`}
                >
                  {isAutoPopulating ? (
                    <div className="animate-spin rounded-full h-5 w-5 border-b-2 border-white" />
                  ) : (
                    'Extract'
                  )}
                </button>
              </div>
            </div>

            {/* Company Profile Upload */}
            <div className="mb-4">
              <label className="block text-sm font-medium text-slate-700 mb-2">
                Or Upload Company Profile Document
              </label>
              <input
                type="file"
                accept=".pdf,.docx,.txt"
                onChange={(e) => {
                  if (e.target.files[0]) {
                    setAutoPopulateMethod('document');
                    handleAutoPopulate();
                  }
                }}
                className="hidden"
                id="company-profile-upload"
              />
              <label
                htmlFor="company-profile-upload"
                className="flex items-center justify-center w-full px-4 py-3 border-2 border-dashed border-slate-300 rounded-xl hover:border-blue-400 transition-colors cursor-pointer"
              >
                <Upload className="w-5 h-5 text-slate-400 mr-2" />
                <span className="text-slate-600">Upload company profile, about us, or annual report</span>
              </label>
            </div>

            {/* Manual Option */}
            <div className="text-center">
              <span className="text-slate-500 text-sm">or</span>
              <button
                onClick={() => setShowManualForm(true)}
                className="block w-full mt-3 px-4 py-3 text-slate-600 hover:text-slate-800 font-medium transition-colors border border-slate-200 rounded-xl hover:border-slate-300"
              >
                Fill Information Manually
              </button>
            </div>
          </motion.div>
        )}

        {/* Auto-populated Data Review */}
        {autoPopulated && (
          <motion.div 
            className="bg-emerald-50 rounded-2xl p-6 mb-6 border border-emerald-200"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
          >
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-lg font-semibold text-emerald-900 flex items-center">
                <CheckCircle className="w-5 h-5 mr-2" />
                Information Extracted
              </h3>
              <button
                onClick={() => setShowManualForm(true)}
                className="text-emerald-700 hover:text-emerald-900 text-sm font-medium transition-colors flex items-center"
              >
                <Edit3 className="w-4 h-4 mr-1" />
                Edit Details
              </button>
            </div>
            
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-sm">
              <div>
                <span className="text-emerald-700">Company:</span>
                <div className="font-medium text-emerald-900">{companyInfo.companyName}</div>
              </div>
              <div>
                <span className="text-emerald-700">Industry:</span>
                <div className="font-medium text-emerald-900">{companyInfo.industry}</div>
              </div>
              <div>
                <span className="text-emerald-700">Size:</span>
                <div className="font-medium text-emerald-900">{companySizes.find(s => s.value === companyInfo.size)?.label}</div>
              </div>
              <div>
                <span className="text-emerald-700">Goals:</span>
                <div className="font-medium text-emerald-900">{companyInfo.goals.join(', ')}</div>
              </div>
            </div>
            
            {companyInfo.mission && (
              <div className="mt-4">
                <span className="text-emerald-700 text-sm">Mission:</span>
                <p className="text-emerald-900 text-sm mt-1">{companyInfo.mission}</p>
              </div>
            )}
          </motion.div>
        )}

        {/* Manual Form */}
        {(showManualForm || (!autoPopulated && hasAnyData)) && (
          <motion.div 
            className="bg-white rounded-2xl p-6 mb-6 shadow-sm border border-slate-200"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.1 }}
          >
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-lg font-semibold text-slate-900">Company Information</h3>
              {showManualForm && (
                <button
                  onClick={() => setShowManualForm(false)}
                  className="text-slate-400 hover:text-slate-600 transition-colors"
                >
                  <EyeOff className="w-5 h-5" />
                </button>
              )}
            </div>

            {/* Basic Info */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-6">
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-2">
                  Company Name
                </label>
                <input
                  type="text"
                  value={companyInfo.companyName}
                  onChange={(e) => setCompanyInfo(prev => ({ ...prev, companyName: e.target.value }))}
                  placeholder="Your company name"
                  className="w-full px-4 py-3 border border-slate-300 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-2">
                  Industry
                </label>
                <select
                  value={companyInfo.industry}
                  onChange={(e) => setCompanyInfo(prev => ({ ...prev, industry: e.target.value }))}
                  className="w-full px-4 py-3 border border-slate-300 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                >
                  <option value="">Select industry</option>
                  {industries.map(industry => (
                    <option key={industry} value={industry}>{industry}</option>
                  ))}
                </select>
              </div>
            </div>

            {/* Company Size */}
            <div className="mb-6">
              <label className="block text-sm font-medium text-slate-700 mb-4">
                Company Size
              </label>
              <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
                {companySizes.map((size) => (
                  <button
                    key={size.value}
                    onClick={() => setCompanyInfo(prev => ({ ...prev, size: size.value }))}
                    className={`p-3 border rounded-xl text-sm font-medium transition-all ${
                      companyInfo.size === size.value
                        ? 'border-blue-300 bg-blue-50 text-blue-900'
                        : 'border-slate-200 hover:border-slate-300 text-slate-700'
                    }`}
                  >
                    {size.label}
                  </button>
                ))}
              </div>
            </div>

            {/* Mission & Vision */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-6">
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-2">
                  Mission Statement (optional)
                </label>
                <textarea
                  value={companyInfo.mission}
                  onChange={(e) => setCompanyInfo(prev => ({ ...prev, mission: e.target.value }))}
                  placeholder="Your company's mission..."
                  rows={3}
                  className="w-full px-4 py-3 border border-slate-300 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-transparent resize-none"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-2">
                  Vision Statement (optional)
                </label>
                <textarea
                  value={companyInfo.vision}
                  onChange={(e) => setCompanyInfo(prev => ({ ...prev, vision: e.target.value }))}
                  placeholder="Your company's vision..."
                  rows={3}
                  className="w-full px-4 py-3 border border-slate-300 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-transparent resize-none"
                />
              </div>
            </div>

            {/* Goals & Challenges */}
            <div className="mb-6">
              <label className="block text-sm font-medium text-slate-700 mb-4">
                Primary Goals (optional)
              </label>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                {businessGoals.map((goal) => (
                  <button
                    key={goal}
                    onClick={() => toggleArrayItem(
                      companyInfo.goals, 
                      goal, 
                      (newGoals) => setCompanyInfo(prev => ({ ...prev, goals: newGoals }))
                    )}
                    className={`p-3 border rounded-xl text-sm font-medium transition-all text-left ${
                      companyInfo.goals.includes(goal)
                        ? 'border-blue-300 bg-blue-50 text-blue-900'
                        : 'border-slate-200 hover:border-slate-300 text-slate-700'
                    }`}
                  >
                    {goal}
                  </button>
                ))}
              </div>
            </div>

            {/* Timeline & Budget */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-2">
                  Timeline (optional)
                </label>
                <select
                  value={companyInfo.timeline}
                  onChange={(e) => setCompanyInfo(prev => ({ ...prev, timeline: e.target.value }))}
                  className="w-full px-4 py-3 border border-slate-300 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                >
                  <option value="">Select timeline</option>
                  {timelines.map(timeline => (
                    <option key={timeline.value} value={timeline.value}>{timeline.label}</option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-2">
                  Budget (optional)
                </label>
                <select
                  value={companyInfo.budget}
                  onChange={(e) => setCompanyInfo(prev => ({ ...prev, budget: e.target.value }))}
                  className="w-full px-4 py-3 border border-slate-300 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                >
                  <option value="">Select budget range</option>
                  {budgets.map(budget => (
                    <option key={budget.value} value={budget.value}>{budget.label}</option>
                  ))}
                </select>
              </div>
            </div>
          </motion.div>
        )}

        {/* Organogram Upload */}
        <motion.div 
          className="bg-white rounded-2xl p-6 mb-6 shadow-sm border border-slate-200"
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2 }}
        >
          <h3 className="text-lg font-semibold text-slate-900 mb-4">Organizational Chart (Optional)</h3>
          <div className="flex items-center justify-between">
            <div className="flex-1">
              <p className="text-slate-600 text-sm mb-3">
                Upload your organizational chart to enhance analysis accuracy
              </p>
              {organogramFile && (
                <div className="flex items-center text-sm text-emerald-600 mb-3">
                  <CheckCircle className="w-4 h-4 mr-2" />
                  {organogramFile.name} uploaded
                </div>
              )}
            </div>
            <div>
              <input
                type="file"
                accept=".pdf,.jpg,.jpeg,.png,.svg"
                onChange={handleOrganogramUpload}
                className="hidden"
                id="organogram-upload"
              />
              <label
                htmlFor="organogram-upload"
                className="flex items-center px-4 py-2 bg-blue-600 text-white rounded-xl font-medium hover:bg-blue-700 transition-colors cursor-pointer"
              >
                <Upload className="w-4 h-4 mr-2" />
                {organogramFile ? 'Replace' : 'Upload'}
              </label>
            </div>
          </div>
        </motion.div>

        {/* Skip Option */}
        {!hasAnyData && !autoPopulated && !showManualForm && (
          <motion.div 
            className="text-center mb-6"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.3 }}
          >
            <button
              onClick={() => onNext?.({ companyInfo: {}, skipped: true })}
              className="text-slate-600 hover:text-slate-800 text-sm font-medium transition-colors"
            >
              Skip company context for now
            </button>
          </motion.div>
        )}

        <motion.div 
          className="flex justify-between"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.4 }}
        >
          <button
            onClick={() => onBack?.()}
            className="flex items-center px-6 py-3 text-slate-600 hover:text-slate-800 font-medium transition-colors"
          >
            <ArrowLeft className="w-5 h-5 mr-2" />
            Back
          </button>
          <button
            onClick={() => onNext?.({ companyInfo, organogram: organogramFile })}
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

export default CompanyContext;