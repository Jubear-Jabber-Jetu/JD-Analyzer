'use client'
import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { 
  Filter,
  Eye,
  Search,
  Users,
  TrendingUp,
  AlertTriangle,
  CheckCircle,
  BarChart3
} from 'lucide-react';

const Details = () => {
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedDepartment, setSelectedDepartment] = useState('all');

  const roleData = [
    { role: 'Marketing Manager', dept: 'Marketing', salary: '$95K', redundancy: 78, skills: '12/15', action: 'Merge', priority: 'high' },
    { role: 'Campaign Manager', dept: 'Marketing', salary: '$85K', redundancy: 78, skills: '11/15', action: 'Merge', priority: 'high' },
    { role: 'Sales Coordinator', dept: 'Sales', salary: '$65K', redundancy: 65, skills: '8/12', action: 'Restructure', priority: 'medium' },
    { role: 'Customer Success Coordinator', dept: 'Sales', salary: '$68K', redundancy: 65, skills: '9/12', action: 'Restructure', priority: 'medium' },
    { role: 'Data Analyst', dept: 'Operations', salary: '$80K', redundancy: 71, skills: '9/13', action: 'Optimize', priority: 'medium' },
    { role: 'Business Analyst', dept: 'Operations', salary: '$82K', redundancy: 71, skills: '10/13', action: 'Optimize', priority: 'medium' },
    { role: 'HR Generalist', dept: 'HR', salary: '$70K', redundancy: 82, skills: '10/12', action: 'Merge', priority: 'high' },
    { role: 'People Operations Specialist', dept: 'HR', salary: '$72K', redundancy: 82, skills: '11/12', action: 'Merge', priority: 'high' }
  ];

  const filteredRoles = roleData.filter(role => 
    role.role.toLowerCase().includes(searchTerm.toLowerCase()) &&
    (selectedDepartment === 'all' || role.dept === selectedDepartment)
  );

  const skillsMatrix = [
    ['Marketing Mgr', [100, 78, 45, 32, 28, 25, 18, 22]],
    ['Campaign Mgr', [78, 100, 38, 35, 25, 28, 15, 20]],
    ['Sales Coord', [45, 38, 100, 65, 29, 25, 35, 30]],
    ['CS Coord', [32, 35, 65, 100, 22, 20, 40, 35]],
    ['Data Analyst', [28, 25, 29, 22, 100, 71, 15, 18]],
    ['Bus Analyst', [25, 28, 25, 20, 71, 100, 12, 16]],
    ['HR General', [18, 15, 35, 40, 15, 12, 100, 82]],
    ['People Ops', [22, 20, 30, 35, 18, 16, 82, 100]]
  ];

  const costBreakdown = [
    { category: 'Salaries', current: '$4.2M', optimized: '$3.1M', savings: '$1.1M' },
    { category: 'Benefits', current: '$1.8M', optimized: '$1.4M', savings: '$0.4M' },
    { category: 'Overhead', current: '$0.9M', optimized: '$0.7M', savings: '$0.2M' },
    { category: 'Training', current: '$0.3M', optimized: '$0.5M', savings: '-$0.2M' },
    { category: 'Equipment', current: '$0.6M', optimized: '$0.4M', savings: '$0.2M' }
  ];

  const roiTimeline = [
    { period: 'Month 1-3', description: 'Implementation costs', value: '-$150K', color: 'red' },
    { period: 'Month 4-6', description: 'Initial savings', value: '+$320K', color: 'emerald' },
    { period: 'Month 7-12', description: 'Full optimization', value: '+$1.2M', color: 'emerald' },
    { period: 'Year 2+', description: 'Annual recurring', value: '+$2.4M', color: 'blue' }
  ];

  const confidenceMetrics = [
    { metric: 'Job Description Completeness', score: 94, color: 'emerald' },
    { metric: 'Salary Data Accuracy', score: 87, color: 'emerald' },
    { metric: 'Skills Assessment Coverage', score: 76, color: 'orange' },
    { metric: 'Role Overlap Detection', score: 91, color: 'emerald' },
    { metric: 'Market Benchmarking', score: 83, color: 'emerald' }
  ];

  return (
    <div className="space-y-6">
      {/* Role-by-Role Analysis Table */}
      <motion.div 
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="bg-white rounded-2xl p-6 border border-slate-200"
      >
        <div className="flex items-center justify-between mb-6">
          <h3 className="text-xl font-semibold text-slate-900">Role-by-Role Analysis</h3>
          <div className="flex items-center space-x-3">
            <div className="relative">
              <Search className="w-4 h-4 absolute left-3 top-1/2 transform -translate-y-1/2 text-slate-400" />
              <input 
                type="text" 
                placeholder="Search roles..." 
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="pl-10 pr-4 py-2 border border-slate-300 rounded-lg text-sm focus:ring-2 focus:ring-blue-500"
              />
            </div>
            <select 
              value={selectedDepartment}
              onChange={(e) => setSelectedDepartment(e.target.value)}
              className="px-3 py-2 border border-slate-300 rounded-lg text-sm"
            >
              <option value="all">All Departments</option>
              <option value="Marketing">Marketing</option>
              <option value="Sales">Sales</option>
              <option value="Operations">Operations</option>
              <option value="HR">HR</option>
            </select>
          </div>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead className="bg-slate-50">
              <tr>
                <th className="text-left p-3 font-medium text-slate-700">Role</th>
                <th className="text-left p-3 font-medium text-slate-700">Department</th>
                <th className="text-left p-3 font-medium text-slate-700">Salary</th>
                <th className="text-left p-3 font-medium text-slate-700">Redundancy</th>
                <th className="text-left p-3 font-medium text-slate-700">Skills Match</th>
                <th className="text-left p-3 font-medium text-slate-700">Action</th>
                <th className="text-left p-3 font-medium text-slate-700">Priority</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-200">
              {filteredRoles.map((row, index) => (
                <tr key={index} className="hover:bg-slate-50">
                  <td className="p-3 font-medium text-slate-900">{row.role}</td>
                  <td className="p-3 text-slate-600">{row.dept}</td>
                  <td className="p-3 text-slate-900">{row.salary}</td>
                  <td className="p-3">
                    <span className={`px-2 py-1 rounded text-xs font-medium ${
                      row.redundancy > 75 ? 'bg-red-100 text-red-700' :
                      row.redundancy > 60 ? 'bg-orange-100 text-orange-700' :
                      'bg-emerald-100 text-emerald-700'
                    }`}>
                      {row.redundancy}%
                    </span>
                  </td>
                  <td className="p-3 text-slate-600">{row.skills}</td>
                  <td className="p-3">
                    <button className="text-blue-600 hover:text-blue-700 text-sm font-medium">
                      {row.action}
                    </button>
                  </td>
                  <td className="p-3">
                    <span className={`px-2 py-1 rounded text-xs font-medium ${
                      row.priority === 'high' ? 'bg-red-100 text-red-700' :
                      row.priority === 'medium' ? 'bg-orange-100 text-orange-700' :
                      'bg-emerald-100 text-emerald-700'
                    }`}>
                      {row.priority.toUpperCase()}
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </motion.div>

      {/* Skills Overlap Heatmap */}
      <motion.div 
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.1 }}
        className="bg-white rounded-2xl p-6 border border-slate-200"
      >
        <h3 className="text-xl font-semibold text-slate-900 mb-6">Skills Overlap Heatmap</h3>
        <div className="overflow-x-auto">
          <div className="grid grid-cols-9 gap-1 text-xs min-w-max">
            <div></div>
            {skillsMatrix.map(([role]) => (
              <div key={role} className="p-2 text-center font-medium text-slate-700 bg-slate-50 rounded">
                {role}
              </div>
            ))}
            {skillsMatrix.map(([role, values]) => (
              <React.Fragment key={role}>
                <div className="p-2 font-medium text-slate-700 bg-slate-50 rounded text-center">
                  {role}
                </div>
                {values.map((value, i) => (
                  <div 
                    key={i}
                    className={`p-2 rounded text-center font-medium text-white cursor-pointer hover:scale-105 transition-transform ${
                      value >= 70 ? 'bg-red-500' :
                      value >= 50 ? 'bg-orange-500' :
                      value >= 30 ? 'bg-yellow-500' :
                      'bg-emerald-500'
                    }`}
                    title={`${value}% skill overlap`}
                  >
                    {value}%
                  </div>
                ))}
              </React.Fragment>
            ))}
          </div>
        </div>
        <div className="mt-4 flex items-center justify-center space-x-4 text-xs">
          <div className="flex items-center">
            <div className="w-3 h-3 bg-emerald-500 rounded mr-1"></div>
            <span>Low (0-29%)</span>
          </div>
          <div className="flex items-center">
            <div className="w-3 h-3 bg-yellow-500 rounded mr-1"></div>
            <span>Medium (30-49%)</span>
          </div>
          <div className="flex items-center">
            <div className="w-3 h-3 bg-orange-500 rounded mr-1"></div>
            <span>High (50-69%)</span>
          </div>
          <div className="flex items-center">
            <div className="w-3 h-3 bg-red-500 rounded mr-1"></div>
            <span>Critical (70%+)</span>
          </div>
        </div>
      </motion.div>

      {/* Financial Deep Dive */}
      <div className="grid md:grid-cols-2 gap-6">
        <motion.div 
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2 }}
          className="bg-white rounded-2xl p-6 border border-slate-200"
        >
          <h3 className="text-xl font-semibold text-slate-900 mb-6">Cost Breakdown Analysis</h3>
          <div className="space-y-4">
            {costBreakdown.map((item, index) => (
              <div key={index} className="flex items-center justify-between p-3 bg-slate-50 rounded-lg">
                <div className="font-medium text-slate-900">{item.category}</div>
                <div className="flex items-center space-x-4 text-sm">
                  <span className="text-slate-600">{item.current}</span>
                  <span className="text-blue-600">→</span>
                  <span className="text-slate-900">{item.optimized}</span>
                  <span className={`font-medium ${
                    item.savings.startsWith('-') ? 'text-red-600' : 'text-emerald-600'
                  }`}>
                    {item.savings}
                  </span>
                </div>
              </div>
            ))}
            <div className="pt-4 border-t border-slate-200">
              <div className="flex items-center justify-between font-semibold text-slate-900">
                <span>Total Annual Savings</span>
                <span className="text-emerald-600 text-lg">$1.5M</span>
              </div>
            </div>
          </div>
        </motion.div>

        <motion.div 
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.3 }}
          className="bg-white rounded-2xl p-6 border border-slate-200"
        >
          <h3 className="text-xl font-semibold text-slate-900 mb-6">ROI Timeline</h3>
          <div className="space-y-4">
            {roiTimeline.map((item, index) => (
              <div key={index} className="flex items-center justify-between p-3 border border-slate-200 rounded-lg">
                <div>
                  <div className="font-medium text-slate-900">{item.period}</div>
                  <div className="text-sm text-slate-600">{item.description}</div>
                </div>
                <div className={`font-semibold ${
                  item.color === 'red' ? 'text-red-600' :
                  item.color === 'emerald' ? 'text-emerald-600' :
                  'text-blue-600'
                }`}>
                  {item.value}
                </div>
              </div>
            ))}
            <div className="pt-4 border-t border-slate-200 text-center">
              <div className="text-sm text-slate-600 mb-1">Break-even point</div>
              <div className="font-semibold text-blue-600">Month 4</div>
            </div>
          </div>
        </motion.div>
      </div>

      {/* Employee Impact Assessment */}
      <motion.div 
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.4 }}
        className="bg-white rounded-2xl p-6 border border-slate-200"
      >
        <h3 className="text-xl font-semibold text-slate-900 mb-6">Employee Impact Assessment</h3>
        <div className="grid md:grid-cols-4 gap-6">
          <div className="text-center p-4 bg-blue-50 rounded-xl">
            <Users className="w-8 h-8 text-blue-600 mx-auto mb-2" />
            <div className="text-2xl font-bold text-blue-600 mb-1">47</div>
            <div className="text-sm font-medium text-blue-700 mb-1">Redeployment Opportunities</div>
            <div className="text-xs text-blue-600">Internal mobility identified</div>
          </div>
          <div className="text-center p-4 bg-orange-50 rounded-xl">
            <AlertTriangle className="w-8 h-8 text-orange-600 mx-auto mb-2" />
            <div className="text-2xl font-bold text-orange-600 mb-1">23</div>
            <div className="text-sm font-medium text-orange-700 mb-1">Positions Affected</div>
            <div className="text-xs text-orange-600">Require restructuring</div>
          </div>
          <div className="text-center p-4 bg-emerald-50 rounded-xl">
            <CheckCircle className="w-8 h-8 text-emerald-600 mx-auto mb-2" />
            <div className="text-2xl font-bold text-emerald-600 mb-1">12</div>
            <div className="text-sm font-medium text-emerald-700 mb-1">New Roles</div>
            <div className="text-xs text-emerald-600">Skill gap opportunities</div>
          </div>
          <div className="text-center p-4 bg-purple-50 rounded-xl">
            <TrendingUp className="w-8 h-8 text-purple-600 mx-auto mb-2" />
            <div className="text-2xl font-bold text-purple-600 mb-1">$180K</div>
            <div className="text-sm font-medium text-purple-700 mb-1">Retraining Budget</div>
            <div className="text-xs text-purple-600">Investment required</div>
          </div>
        </div>
        <div className="mt-6 grid md:grid-cols-2 gap-6">
          <div className="space-y-3">
            <h4 className="font-medium text-slate-900">Retention Risk Assessment</h4>
            <div className="space-y-2">
              <div className="flex justify-between items-center">
                <span className="text-sm text-slate-600">Low Risk</span>
                <span className="text-sm font-medium text-emerald-600">67%</span>
              </div>
              <div className="flex justify-between items-center">
                <span className="text-sm text-slate-600">Medium Risk</span>
                <span className="text-sm font-medium text-orange-600">28%</span>
              </div>
              <div className="flex justify-between items-center">
                <span className="text-sm text-slate-600">High Risk</span>
                <span className="text-sm font-medium text-red-600">5%</span>
              </div>
            </div>
          </div>
          <div className="space-y-3">
            <h4 className="font-medium text-slate-900">Implementation Timeline</h4>
            <div className="space-y-2 text-sm">
              <div className="flex justify-between">
                <span className="text-slate-600">Phase 1 (Immediate)</span>
                <span className="text-slate-900">2-4 weeks</span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-600">Phase 2 (Retraining)</span>
                <span className="text-slate-900">6-8 weeks</span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-600">Phase 3 (Full transition)</span>
                <span className="text-slate-900">12-16 weeks</span>
              </div>
            </div>
          </div>
        </div>
      </motion.div>

      {/* Data Quality Metrics */}
      <motion.div 
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.5 }}
        className="bg-white rounded-2xl p-6 border border-slate-200"
      >
        <h3 className="text-xl font-semibold text-slate-900 mb-6">Analysis Confidence Metrics</h3>
        <div className="grid md:grid-cols-2 gap-6">
          <div className="space-y-4">
            {confidenceMetrics.map((item, index) => (
              <div key={index} className="flex items-center justify-between">
                <span className="text-slate-700 font-medium">{item.metric}</span>
                <div className="flex items-center space-x-2">
                  <div className="w-24 h-2 bg-slate-200 rounded-full">
                    <div 
                      className={`h-2 rounded-full ${
                        item.color === 'emerald' ? 'bg-emerald-500' : 'bg-orange-500'
                      }`}
                      style={{ width: `${item.score}%` }}
                    ></div>
                  </div>
                  <span className="text-sm font-medium text-slate-900 w-8">{item.score}%</span>
                </div>
              </div>
            ))}
          </div>
          <div className="bg-slate-50 rounded-lg p-4">
            <h4 className="font-medium text-slate-900 mb-3">Methodology & Sources</h4>
            <ul className="text-sm text-slate-600 space-y-2">
              <li>• Natural Language Processing for role analysis</li>
              <li>• Machine learning similarity algorithms</li>
              <li>• Compensation benchmarking (Glassdoor, PayScale)</li>
              <li>• Skills taxonomy matching (95% accuracy)</li>
              <li>• Industry standard comparison data</li>
              <li>• Manual validation on 10% sample</li>
            </ul>
            <div className="mt-3 pt-3 border-t border-slate-200">
              <div className="text-xs text-slate-500">
                Analysis completed: {new Date().toLocaleDateString()} | 
                Data sources: 5 | Sample size: 127 roles
              </div>
            </div>
          </div>
        </div>
      </motion.div>
    </div>
  );
};

export default Details;