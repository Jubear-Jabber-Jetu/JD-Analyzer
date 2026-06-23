'use client'
import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { 
  ArrowRight,
  Clock,
  DollarSign,
  Users,
  TrendingUp,
  AlertTriangle,
  CheckCircle,
  Calendar,
  Target,
  Zap,
  Briefcase,
  Settings
} from 'lucide-react';

const Recommendations = () => {
  const [selectedPriority, setSelectedPriority] = useState('all');
  const [selectedType, setSelectedType] = useState('all');

  const recommendations = [
    {
      id: 1,
      type: 'merge',
      title: 'Merge Marketing Coordinator Roles',
      impact: '$180K savings',
      affected: 3,
      description: 'Combine similar coordinator positions across campaigns and content teams',
      priority: 'high',
      timeframe: '2-4 weeks',
      confidence: 92,
      details: [
        'Consolidate 3 coordinator roles into 2 senior positions',
        'Redistribute campaign and content responsibilities',
        'Provide cross-training for expanded skill sets'
      ],
      risks: ['Temporary workload increase', 'Learning curve for new responsibilities'],
      dependencies: ['Manager approval', 'Team restructuring']
    },
    {
      id: 2,
      type: 'automate',
      title: 'Automate Data Entry Functions',
      impact: '$250K savings',
      affected: 5,
      description: 'Replace manual data processing with automated workflows',
      priority: 'high',
      timeframe: '6-8 weeks',
      confidence: 87,
      details: [
        'Implement RPA for routine data entry tasks',
        'Redeploy staff to higher-value analysis work',
        'Create automated reporting dashboards'
      ],
      risks: ['Initial implementation costs', 'Change management resistance'],
      dependencies: ['Technology procurement', 'Training budget allocation']
    },
    {
      id: 3,
      type: 'restructure',
      title: 'Optimize Sales Team Structure',
      impact: '$320K savings',
      affected: 8,
      description: 'Eliminate redundant sales support roles and redistribute responsibilities',
      priority: 'medium',
      timeframe: '8-12 weeks',
      confidence: 78,
      details: [
        'Merge inside sales and sales coordination functions',
        'Create specialized customer success tracks',
        'Implement territory-based account management'
      ],
      risks: ['Customer relationship disruption', 'Team morale impact'],
      dependencies: ['Sales leadership alignment', 'CRM system updates']
    },
    {
      id: 4,
      type: 'delegate',
      title: 'Delegate Administrative Tasks',
      impact: '$95K savings',
      affected: 12,
      description: 'Move routine admin work to junior roles or automated systems',
      priority: 'low',
      timeframe: '4-6 weeks',
      confidence: 95,
      details: [
        'Transfer scheduling and basic admin to virtual assistants',
        'Automate expense reporting and approvals',
        'Implement self-service HR processes'
      ],
      risks: ['Quality control concerns', 'Process standardization needs'],
      dependencies: ['Policy updates', 'Tool implementation']
    },
    {
      id: 5,
      type: 'upskill',
      title: 'Cross-Train Technical Specialists',
      impact: '$140K savings',
      affected: 6,
      description: 'Develop multi-skilled technical team members to reduce specialist redundancy',
      priority: 'medium',
      timeframe: '12-16 weeks',
      confidence: 84,
      details: [
        'Create full-stack development training program',
        'Cross-train DevOps and QA specialists',
        'Implement mentorship and knowledge sharing'
      ],
      risks: ['Training time investment', 'Skill development curve'],
      dependencies: ['Learning budget', 'Senior engineer availability']
    }
  ];

  const implementationPhases = [
    {
      phase: 'Phase 1: Quick Wins',
      duration: '1-4 weeks',
      initiatives: ['Administrative delegation', 'Process automation setup'],
      savings: '$95K',
      complexity: 'low'
    },
    {
      phase: 'Phase 2: Role Consolidation',
      duration: '4-8 weeks', 
      initiatives: ['Marketing role mergers', 'Data entry automation'],
      savings: '$430K',
      complexity: 'medium'
    },
    {
      phase: 'Phase 3: Structural Changes',
      duration: '8-16 weeks',
      initiatives: ['Sales restructuring', 'Technical cross-training'],
      savings: '$460K',
      complexity: 'high'
    }
  ];

  const filteredRecommendations = recommendations.filter(rec => 
    (selectedPriority === 'all' || rec.priority === selectedPriority) &&
    (selectedType === 'all' || rec.type === selectedType)
  );

  const getTypeIcon = (type) => {
    switch(type) {
      case 'merge': return Users;
      case 'automate': return Zap;
      case 'restructure': return Briefcase;
      case 'delegate': return ArrowRight;
      case 'upskill': return TrendingUp;
      default: return Settings;
    }
  };

  const getTypeColor = (type) => {
    switch(type) {
      case 'merge': return 'blue';
      case 'automate': return 'purple';
      case 'restructure': return 'orange';
      case 'delegate': return 'emerald';
      case 'upskill': return 'indigo';
      default: return 'slate';
    }
  };

  return (
    <div className="space-y-6">
      {/* Filters */}
      <motion.div 
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="bg-white rounded-2xl p-4 border border-slate-200"
      >
        <div className="flex items-center space-x-4">
          <select 
            value={selectedPriority}
            onChange={(e) => setSelectedPriority(e.target.value)}
            className="px-3 py-2 border border-slate-300 rounded-lg text-sm"
          >
            <option value="all">All Priorities</option>
            <option value="high">High Priority</option>
            <option value="medium">Medium Priority</option>
            <option value="low">Low Priority</option>
          </select>
          
          <select 
            value={selectedType}
            onChange={(e) => setSelectedType(e.target.value)}
            className="px-3 py-2 border border-slate-300 rounded-lg text-sm"
          >
            <option value="all">All Types</option>
            <option value="merge">Merge Roles</option>
            <option value="automate">Automation</option>
            <option value="restructure">Restructure</option>
            <option value="delegate">Delegation</option>
            <option value="upskill">Upskilling</option>
          </select>
        </div>
      </motion.div>

      {/* Recommendations List */}
      <div className="space-y-4">
        {filteredRecommendations.map((rec, index) => {
          const TypeIcon = getTypeIcon(rec.type);
          const typeColor = getTypeColor(rec.type);
          
          return (
            <motion.div 
              key={rec.id}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: index * 0.1 }}
              className="bg-white rounded-2xl p-6 border border-slate-200 hover:shadow-lg transition-all"
            >
              <div className="flex items-start justify-between mb-4">
                <div className="flex items-start space-x-4">
                  <div className={`p-3 rounded-xl bg-${typeColor}-100`}>
                    <TypeIcon className={`w-6 h-6 text-${typeColor}-600`} />
                  </div>
                  <div className="flex-1">
                    <div className="flex items-center space-x-3 mb-2">
                      <div className={`px-3 py-1 rounded-full text-xs font-medium bg-${typeColor}-100 text-${typeColor}-700`}>
                        {rec.type.toUpperCase()}
                      </div>
                      <div className={`px-2 py-1 rounded text-xs font-medium ${
                        rec.priority === 'high' ? 'bg-red-100 text-red-700' :
                        rec.priority === 'medium' ? 'bg-orange-100 text-orange-700' :
                        'bg-emerald-100 text-emerald-700'
                      }`}>
                        {rec.priority.toUpperCase()} PRIORITY
                      </div>
                      <div className="flex items-center text-xs text-slate-500">
                        <CheckCircle className="w-3 h-3 mr-1" />
                        {rec.confidence}% confidence
                      </div>
                    </div>
                    <h4 className="font-semibold text-slate-900 mb-2">{rec.title}</h4>
                    <p className="text-slate-600 text-sm mb-3">{rec.description}</p>
                    
                    <div className="flex items-center space-x-6 text-sm mb-4">
                      <div className="flex items-center">
                        <DollarSign className="w-4 h-4 text-emerald-600 mr-1" />
                        <span className="text-emerald-600 font-medium">{rec.impact}</span>
                      </div>
                      <div className="flex items-center">
                        <Users className="w-4 h-4 text-slate-500 mr-1" />
                        <span className="text-slate-600">{rec.affected} roles affected</span>
                      </div>
                      <div className="flex items-center">
                        <Clock className="w-4 h-4 text-slate-500 mr-1" />
                        <span className="text-slate-600">{rec.timeframe}</span>
                      </div>
                    </div>

                    <div className="grid md:grid-cols-3 gap-4 text-sm">
                      <div>
                        <h5 className="font-medium text-slate-900 mb-2">Implementation Details</h5>
                        <ul className="space-y-1">
                          {rec.details.map((detail, i) => (
                            <li key={i} className="text-slate-600">• {detail}</li>
                          ))}
                        </ul>
                      </div>
                      <div>
                        <h5 className="font-medium text-slate-900 mb-2">Potential Risks</h5>
                        <ul className="space-y-1">
                          {rec.risks.map((risk, i) => (
                            <li key={i} className="text-orange-600 flex items-start">
                              <AlertTriangle className="w-3 h-3 mr-1 mt-0.5 flex-shrink-0" />
                              {risk}
                            </li>
                          ))}
                        </ul>
                      </div>
                      <div>
                        <h5 className="font-medium text-slate-900 mb-2">Dependencies</h5>
                        <ul className="space-y-1">
                          {rec.dependencies.map((dep, i) => (
                            <li key={i} className="text-blue-600">• {dep}</li>
                          ))}
                        </ul>
                      </div>
                    </div>
                  </div>
                </div>
                <button className="p-2 hover:bg-slate-100 rounded-lg transition-colors">
                  <ArrowRight className="w-5 h-5 text-slate-600" />
                </button>
              </div>
            </motion.div>
          );
        })}
      </div>

      {/* Implementation Roadmap */}
      <motion.div 
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.3 }}
        className="bg-white rounded-2xl p-6 border border-slate-200"
      >
        <h3 className="text-xl font-semibold text-slate-900 mb-6">Implementation Roadmap</h3>
        <div className="space-y-6">
          {implementationPhases.map((phase, index) => (
            <div key={index} className="relative">
              {index < implementationPhases.length - 1 && (
                <div className="absolute left-6 top-12 w-0.5 h-16 bg-slate-200"></div>
              )}
              <div className="flex items-start space-x-4">
                <div className={`w-12 h-12 rounded-full flex items-center justify-center ${
                  phase.complexity === 'low' ? 'bg-emerald-100' :
                  phase.complexity === 'medium' ? 'bg-orange-100' : 'bg-red-100'
                }`}>
                  <span className={`font-semibold ${
                    phase.complexity === 'low' ? 'text-emerald-600' :
                    phase.complexity === 'medium' ? 'text-orange-600' : 'text-red-600'
                  }`}>
                    {index + 1}
                  </span>
                </div>
                <div className="flex-1">
                  <div className="flex items-center justify-between mb-2">
                    <h4 className="font-semibold text-slate-900">{phase.phase}</h4>
                    <div className="flex items-center space-x-4">
                      <span className="text-sm text-slate-600">{phase.duration}</span>
                      <span className="text-sm font-medium text-emerald-600">{phase.savings}</span>
                    </div>
                  </div>
                  <div className="flex flex-wrap gap-2">
                    {phase.initiatives.map((initiative, i) => (
                      <span key={i} className="px-3 py-1 bg-slate-100 text-slate-700 rounded-full text-sm">
                        {initiative}
                      </span>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>
        
        <div className="mt-6 p-4 bg-blue-50 rounded-xl">
          <div className="flex items-center justify-between">
            <div>
              <h4 className="font-semibold text-blue-900 mb-1">Total Projected Impact</h4>
              <p className="text-sm text-blue-700">Combined annual savings across all phases</p>
            </div>
            <div className="text-right">
              <div className="text-2xl font-bold text-blue-600">$985K</div>
              <div className="text-sm text-blue-600">First year savings</div>
            </div>
          </div>
        </div>
      </motion.div>

      {/* Success Metrics */}
      <motion.div 
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.4 }}
        className="bg-white rounded-2xl p-6 border border-slate-200"
      >
        <h3 className="text-xl font-semibold text-slate-900 mb-6">Success Metrics & KPIs</h3>
        <div className="grid md:grid-cols-3 gap-6">
          <div className="text-center p-4 bg-emerald-50 rounded-xl">
            <Target className="w-8 h-8 text-emerald-600 mx-auto mb-2" />
            <div className="text-2xl font-bold text-emerald-600 mb-1">85%</div>
            <div className="text-sm font-medium text-emerald-700 mb-1">Cost Reduction Target</div>
            <div className="text-xs text-emerald-600">Achieve within 12 months</div>
          </div>
          <div className="text-center p-4 bg-blue-50 rounded-xl">
            <TrendingUp className="w-8 h-8 text-blue-600 mx-auto mb-2" />
            <div className="text-2xl font-bold text-blue-600 mb-1">95%</div>
            <div className="text-sm font-medium text-blue-700 mb-1">Employee Retention</div>
            <div className="text-xs text-blue-600">Maintain during transition</div>
          </div>
          <div className="text-center p-4 bg-purple-50 rounded-xl">
            <Calendar className="w-8 h-8 text-purple-600 mx-auto mb-2" />
            <div className="text-2xl font-bold text-purple-600 mb-1">16</div>
            <div className="text-sm font-medium text-purple-700 mb-1">Weeks to Complete</div>
            <div className="text-xs text-purple-600">Full implementation timeline</div>
          </div>
        </div>
      </motion.div>
    </div>
  );
};

export default Recommendations;