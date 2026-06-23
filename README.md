// app/(dashboard)/single-jd/page.js
'use client'
import React, { useState, useCallback } from 'react';
import JDInput from '@/components/single-jd/JDInput';
import QuickStats from '@/components/single-jd/QuickStats';
import AnalysisLoader from '@/components/single-jd/AnalysisLoader';
import AnalysisTabs from '@/components/single-jd/AnalysisTabs';
import ImpactSummary from '@/components/single-jd/shared/ImpactSummary';

const SingleJDPage = () => {
  const [analysis, setAnalysis] = useState(null);
  const [enhancedData, setEnhancedData] = useState(null);
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [isEnhancing, setIsEnhancing] = useState(false);
  const [agentProgress, setAgentProgress] = useState({});
  const [overallProgress, setOverallProgress] = useState(0);

  // Stable progress callback using useCallback
  const handleProgress = useCallback((agentName, status) => {
    if (agentName === 'overall') {
      setOverallProgress(status * 100);
    } else if (agentName === 'group') {
      // Handle group updates if needed
    } else {
      setAgentProgress(prev => ({
        ...prev,
        [agentName]: status
      }));
    }
  }, []);

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 to-blue-50 p-4">
      <div className="max-w-6xl mx-auto space-y-6">
        {/* Header */}
        <div className="text-center py-6">
          <h1 className="text-4xl font-bold bg-gradient-to-r from-blue-600 to-purple-600 bg-clip-text text-transparent mb-2">
            JD Analyzer Pro
          </h1>
          <p className="text-gray-600">Comprehensive AI-powered job description analysis for Bangladesh market</p>
        </div>

        <JDInput 
          onAnalysisStart={() => setIsAnalyzing(true)}
          onAnalysisComplete={(data) => {
            setAnalysis(data);
            setIsAnalyzing(false);
            setIsEnhancing(true);
          }}
          onEnhancementComplete={(enhanced) => {
            setEnhancedData(enhanced);
            setIsEnhancing(false);
          }}
          onProgress={handleProgress}
        />

        {(isAnalyzing || isEnhancing) && (
          <AnalysisLoader 
            isMainAnalysis={isAnalyzing}
            isEnhancing={isEnhancing}
            agentProgress={agentProgress}
            overallProgress={overallProgress}
          />
        )}
        
        {analysis && !isAnalyzing && (
          <>
            <QuickStats analysis={analysis} />
            <AnalysisTabs 
              analysis={analysis} 
              enhancedData={enhancedData}
            />
            <ImpactSummary analysis={analysis} />
          </>
        )}
      </div>
    </div>
  );
};

export default SingleJDPage;

// components/single-jd/agents/accessibilityDetailAgent.jsx

export const accessibilityDetailAgent = async (analysis, apiKey) => {
  const prompt = `
  Analyze accessibility and inclusion aspects of this job description:

  Role: ${analysis.summary.title}
  Inclusion Score: ${analysis.accessibility.inclusionScore}/100
  Bias Flags: ${JSON.stringify(analysis.accessibility.biasFlags)}
  Diversity Opportunities: ${JSON.stringify(analysis.accessibility.diversityOpportunities)}
  Requirements: ${JSON.stringify(analysis.summary.requirements)}

  Provide detailed accessibility analysis in JSON format:
  {
    "inclusionAnalysis": {
      "scoreBreakdown": "detailed explanation of why inclusion score is ${analysis.accessibility.inclusionScore}/100",
      "languageAssessment": "assessment of inclusive language usage",
      "requirementAccessibility": "analysis of how accessible requirements are",
      "diversityBarriers": ["specific barriers that might limit diversity"],
      "inclusionStrengths": ["aspects that promote inclusion"]
    },
    "biasDetection": {
      "explicitBias": ["any explicit bias found"],
      "implicitBias": ["subtle bias indicators"],
      "genderNeutral": "assessment of gender-neutral language",
      "ageConsiderations": "age-related bias analysis",
      "educationBias": "analysis of education requirement bias"
    },
    "improvementRecommendations": {
      "languageChanges": ["specific language improvements"],
      "requirementAdjustments": ["requirement modifications for inclusion"],
      "processImprovements": ["hiring process improvements"],
      "outreachStrategies": ["strategies to reach diverse candidates"]
    },
    "bangladeshContext": {
      "culturalConsiderations": "Bangladesh-specific cultural factors",
      "diversityOpportunities": ["diversity opportunities in Bangladesh context"],
      "localInclusionPractices": ["recommended inclusion practices for Bangladesh"]
    }
  }

  Focus on practical, actionable insights for improving inclusion and accessibility.
  `;

  try {
    const response = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent?key=${apiKey}`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        contents: [{ parts: [{ text: prompt }] }],
        generationConfig: { temperature: 0.7, maxOutputTokens: 2048 }
      })
    });

    if (!response.ok) {
      throw new Error(`API request failed: ${response.status}`);
    }

    const data = await response.json();
    
    if (!data.candidates?.[0]?.content?.parts?.[0]?.text) {
      console.error('Invalid API response structure:', data);
      return null;
    }
    
    const text = data.candidates[0].content.parts[0].text;
    console.log('Accessibility agent raw response:', text);
    
    // Remove markdown code blocks if present
    let cleanText = text.replace(/```json\s*|\s*```/g, '').trim();
    
    let jsonMatch = cleanText.match(/\{[\s\S]*\}/);
    if (!jsonMatch) {
      console.error('No JSON found in response');
      return null;
    }
    
    let jsonStr = jsonMatch[0];
    
    // More aggressive JSON cleanup
    jsonStr = jsonStr
      .replace(/,(\s*[}\]])/g, '$1') // Remove trailing commas
      .replace(/\n\s*/g, ' ') // Replace newlines with spaces
      .replace(/\s+/g, ' ') // Collapse multiple spaces
      .replace(/([{,]\s*)(\w+):/g, '$1"$2":') // Quote unquoted keys
      .replace(/:\s*"([^"]*)"([^,}]*)/g, (match, p1, p2) => {
        // Handle unescaped quotes in string values
        return `: "${p1.replace(/"/g, '\\"')}"`;
      });
    
    try {
      return JSON.parse(jsonStr);
    } catch (parseError) {
      console.error('JSON parse failed, trying simpler fallback');
      // Return basic structure if parsing fails
      return {
        inclusionAnalysis: {
          scoreBreakdown: "Analysis failed to parse",
          languageAssessment: "Could not assess",
          requirementAccessibility: "Could not assess"
        }
      };
    }
  } catch (error) {
    console.error('Accessibility detail agent failed:', error);
    return null;
  }
};

// components/single-jd/agents/bangladeshMarketAgent.jsx
export const bangladeshMarketAgent = async (analysis, apiKey) => {
  const prompt = `
  Analyze this role for Bangladesh job market - provide ONLY REAL market data:

  Role: ${analysis.summary.title}
  Level: ${analysis.summary.level}
  Department: ${analysis.summary.department}
  Skills: ${analysis.summary.skills.technical.join(', ')}

  CRITICAL INSTRUCTIONS:
  - DO NOT generate fake salary numbers
  - DO NOT convert USD to BDT unless you have actual data
  - If you don't have actual Bangladesh market salary data, set min/max to null
  - Only provide information you can reasonably know about Bangladesh
  - Be completely honest about data limitations

  Provide response in this exact JSON format:
  {
    "salaryRange": {
      "min": null,
      "max": null,
      "currency": "BDT",
      "dataAvailability": "Limited/Available/Not Available",
      "source": "Brief explanation of data availability",
      "confidence": "low/medium/high"
    },
    "context": {
      "overview": "Real Bangladesh job market overview for this role",
      "opportunities": ["Actual opportunities in Bangladesh market"],
      "challenges": ["Real challenges in Bangladesh market"],
      "industryTrends": "Current trends in Bangladesh for this industry"
    },
    "skillsAnalysis": {
      "trends": "Actual skills trends in Bangladesh market",
      "recommendations": ["Realistic hiring recommendations for Bangladesh"],
      "localSkillsGap": ["Skills actually scarce in Bangladesh"]
    },
    "marketFactors": {
      "talentPool": "Realistic talent pool assessment",
      "competitorAnalysis": "Real competitor landscape in Bangladesh",
      "growthProjection": "Realistic growth projections"
    }
  }

  REMEMBER: Accuracy over completeness. If unsure, indicate limited data availability.
  `;

  const fallbackResponse = {
    salaryRange: { 
      min: null, 
      max: null, 
      currency: "BDT", 
      dataAvailability: "Not Available", 
      source: "Insufficient market data for reliable estimates",
      confidence: "low"
    },
    context: { 
      overview: "Limited market data available for this role in Bangladesh",
      opportunities: ["Consult local recruitment agencies for current opportunities"],
      challenges: ["Market data limitations"],
      industryTrends: "Industry trend data not available"
    },
    skillsAnalysis: { 
      trends: "Market analysis not available", 
      recommendations: ["Consult local recruitment agencies for current market rates"],
      localSkillsGap: ["Skills gap analysis not available"]
    },
    marketFactors: {
      talentPool: "Talent pool assessment not available",
      competitorAnalysis: "Competitor analysis not available", 
      growthProjection: "Growth projection not available"
    }
  };

  try {
    const response = await fetch(
      `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent?key=${apiKey}`, 
      {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          contents: [{ parts: [{ text: prompt }] }],
          generationConfig: { 
            temperature: 0.3, 
            maxOutputTokens: 2048,
            candidateCount: 1
          }
        })
      }
    );

    if (!response.ok) {
      throw new Error(`API request failed: ${response.status} ${response.statusText}`);
    }

    const data = await response.json();
    
    if (!data.candidates?.[0]?.content?.parts?.[0]?.text) {
      console.error('Invalid API response structure:', data);
      return fallbackResponse;
    }
    
    const rawResponse = data.candidates[0].content.parts[0].text;
    console.log('Bangladesh market agent raw response:', rawResponse.substring(0, 500) + '...');
    
    // Try direct parsing first
    try {
      let cleanText = rawResponse.replace(/```json\s*|\s*```/g, '').trim();
      let jsonMatch = cleanText.match(/\{[\s\S]*\}/);
      
      if (jsonMatch) {
        const result = JSON.parse(jsonMatch[0]);
        
        // Validate the parsed result
        if (!result || !result.salaryRange) {
          console.warn('Parsed result missing required fields, using fallback');
          return fallbackResponse;
        }
        
        // Ensure salary data integrity
        if (result.salaryRange && 
            result.salaryRange.min !== null && 
            result.salaryRange.max !== null) {
          
          // Basic validation for salary ranges
          const min = result.salaryRange.min;
          const max = result.salaryRange.max;
          
          if (min < 0 || max < 0 || min > max || max > 10000000) {
            console.warn('Salary range validation failed, setting to null');
            result.salaryRange.min = null;
            result.salaryRange.max = null;
            result.salaryRange.dataAvailability = "Data validation failed";
            result.salaryRange.confidence = "low";
          }
        }
        
        // Ensure all required fields exist with fallbacks
        return {
          salaryRange: {
            min: result.salaryRange?.min || null,
            max: result.salaryRange?.max || null,
            currency: result.salaryRange?.currency || "BDT",
            dataAvailability: result.salaryRange?.dataAvailability || "Not Available",
            source: result.salaryRange?.source || "No source provided",
            confidence: result.salaryRange?.confidence || "low"
          },
          context: {
            overview: result.context?.overview || fallbackResponse.context.overview,
            opportunities: result.context?.opportunities || fallbackResponse.context.opportunities,
            challenges: result.context?.challenges || fallbackResponse.context.challenges,
            industryTrends: result.context?.industryTrends || fallbackResponse.context.industryTrends
          },
          skillsAnalysis: {
            trends: result.skillsAnalysis?.trends || fallbackResponse.skillsAnalysis.trends,
            recommendations: result.skillsAnalysis?.recommendations || fallbackResponse.skillsAnalysis.recommendations,
            localSkillsGap: result.skillsAnalysis?.localSkillsGap || fallbackResponse.skillsAnalysis.localSkillsGap
          },
          marketFactors: {
            talentPool: result.marketFactors?.talentPool || fallbackResponse.marketFactors.talentPool,
            competitorAnalysis: result.marketFactors?.competitorAnalysis || fallbackResponse.marketFactors.competitorAnalysis,
            growthProjection: result.marketFactors?.growthProjection || fallbackResponse.marketFactors.growthProjection
          }
        };
      }
    } catch (parseError) {
      console.error('Direct JSON parsing failed:', parseError);
    }

    return fallbackResponse;
    
  } catch (error) {
    console.error('Bangladesh market agent failed:', error);
    return {
      ...fallbackResponse,
      context: { 
        ...fallbackResponse.context,
        overview: `Analysis failed: ${error.message}` 
      }
    };
  }
};

// components/single-jd/agents/runEnhancementAgents.jsx
import { workDistributionAgent } from './workDistributionAgent';
import { scoreJustificationAgent } from './scoreJustificationAgent';
import { bangladeshMarketAgent } from './bangladeshMarketAgent';
import { accessibilityDetailAgent } from './accessibilityDetailAgent';

// API Key configuration - Fixed for client-side access
const getApiKey = (agentType) => {
  const keyMapping = {
    'main': process.env.NEXT_PUBLIC_GEMINI_API_KEY_MAIN_ANALYSIS,
    'workDistribution': process.env.NEXT_PUBLIC_GEMINI_API_KEY_CORE_ENHANCEMENT,
    'scoreJustification': process.env.NEXT_PUBLIC_GEMINI_API_KEY_CORE_ENHANCEMENT,
    'bangladeshMarket': process.env.NEXT_PUBLIC_GEMINI_API_KEY_BANGLADESH_MARKET,
    'accessibilityDetails': process.env.NEXT_PUBLIC_GEMINI_API_KEY_ACCESSIBILITY_OPTIMIZATION,
    'roleOptimization': process.env.NEXT_PUBLIC_GEMINI_API_KEY_ACCESSIBILITY_OPTIMIZATION,
    'fallback': process.env.NEXT_PUBLIC_GEMINI_API_KEY_FALLBACK
  };
  
  const apiKey = keyMapping[agentType] || process.env.NEXT_PUBLIC_GEMINI_API_KEY_FALLBACK;
  
  if (!apiKey) {
    console.error(`API key for ${agentType} not found. Available keys:`, Object.keys(keyMapping).filter(key => keyMapping[key]));
  }
  
  return apiKey;
};

// Enhanced agent caller with retry logic
const callAgentWithRetry = async (agentFunction, analysis, apiKey, maxRetries = 2) => {
  if (!apiKey) {
    throw new Error('API key not provided');
  }
  
  for (let attempt = 0; attempt <= maxRetries; attempt++) {
    try {
      const result = await agentFunction(analysis, apiKey);
      if (result && typeof result === 'object') return result;
      throw new Error('Invalid result');
    } catch (error) {
      console.log(`Agent attempt ${attempt + 1} failed:`, error.message);
      if (attempt < maxRetries) {
        await new Promise(resolve => setTimeout(resolve, Math.pow(2, attempt) * 1000));
      } else {
        throw error;
      }
    }
  }
};

// JSON Parser Agent - cleans malformed JSON responses
const jsonParserAgent = async (rawResponse, apiKey) => {
  const prompt = `
  Clean and fix this malformed JSON response. Return only valid JSON:

  RAW RESPONSE:
  ${rawResponse}

  Instructions:
  - Remove any markdown code blocks
  - Fix unescaped quotes in string values
  - Complete any truncated JSON structures
  - Remove trailing commas
  - Ensure all keys are properly quoted
  - If response is incomplete, fill with placeholder values
  - Return only valid JSON, no explanatory text

  Output clean, parseable JSON only.
  `;

  try {
    const response = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent?key=${apiKey}`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        contents: [{ parts: [{ text: prompt }] }],
        generationConfig: { temperature: 0.1, maxOutputTokens: 4096 }
      })
    });

    if (!response.ok) throw new Error(`JSON Parser failed: ${response.status}`);
    
    const data = await response.json();
    
    if (!data.candidates?.[0]?.content?.parts?.[0]?.text) {
      return null;
    }
    
    const text = data.candidates[0].content.parts[0].text;
    
    // Clean the response
    let cleanText = text.replace(/```json\s*|\s*```/g, '').trim();
    let jsonMatch = cleanText.match(/\{[\s\S]*\}/);
    
    if (jsonMatch) {
      return JSON.parse(jsonMatch[0]);
    }
    
    return null;
  } catch (error) {
    console.error('JSON Parser agent failed:', error);
    return null;
  }
};

// Role optimization agent - inline function
const roleOptimizationAgent = async (analysis, apiKey) => {
  const prompt = `
  Generate additional optimization insights for this role:
  Role: ${analysis.summary.title}
  Level: ${analysis.summary.level}
  Department: ${analysis.summary.department}
  Suggestions: ${JSON.stringify(analysis.suggestions)}
  Impact: ${JSON.stringify(analysis.impact)}
  Metrics: ${JSON.stringify(analysis.metrics)}
  
  Provide optimization insights in JSON format:
  {
    "insights": [
      "Additional strategic insight about role optimization",
      "Process improvement opportunity not covered in main analysis", 
      "Technology recommendation for efficiency",
      "Team structure optimization suggestion"
    ],
    "automationOpportunities": [
      "Specific tasks that could be automated",
      "Tools that could reduce manual work",
      "Process improvements for efficiency"
    ],
    "skillDevelopment": [
      "Key skills to develop for this role",
      "Training recommendations",
      "Career progression paths"
    ]
  }

  Focus on actionable insights beyond the main suggestions.
  `;

  const fallbackResponse = {
    insights: ["Analysis not available - optimization insights could not be generated"],
    automationOpportunities: ["Could not analyze automation opportunities"],
    skillDevelopment: ["Could not analyze skill development needs"]
  };

  try {
    const response = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent?key=${apiKey}`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        contents: [{ parts: [{ text: prompt }] }],
        generationConfig: { 
          temperature: 0.7, 
          maxOutputTokens: 1024,
          candidateCount: 1
        }
      })
    });

    if (!response.ok) {
      throw new Error(`API request failed: ${response.status} ${response.statusText}`);
    }

    const data = await response.json();
    
    if (!data.candidates?.[0]?.content?.parts?.[0]?.text) {
      console.error('Invalid API response structure:', data);
      return fallbackResponse;
    }

    const rawResponse = data.candidates[0].content.parts[0].text;
    
    // Try direct parsing first
    try {
      let cleanText = rawResponse.replace(/```json\s*|\s*```/g, '').trim();
      let jsonMatch = cleanText.match(/\{[\s\S]*\}/);
      
      if (jsonMatch) {
        const result = JSON.parse(jsonMatch[0]);
        
        // Validate the structure
        if (!result.insights || !Array.isArray(result.insights)) {
          console.warn('Invalid insights structure, using fallback');
          return fallbackResponse;
        }
        
        return {
          insights: result.insights || fallbackResponse.insights,
          automationOpportunities: result.automationOpportunities || fallbackResponse.automationOpportunities,
          skillDevelopment: result.skillDevelopment || fallbackResponse.skillDevelopment
        };
      }
    } catch (parseError) {
      console.error('Direct JSON parsing failed:', parseError);
      
      // Use JSON parser agent as fallback
      const fallbackKey = getApiKey('fallback');
      if (fallbackKey) {
        const cleanedJson = await jsonParserAgent(rawResponse, fallbackKey);
        if (cleanedJson) {
          return cleanedJson;
        }
      }
    }

    return fallbackResponse;

  } catch (error) {
    console.error('Role optimization agent failed:', error);
    return fallbackResponse;
  }
};

export const runEnhancementAgents = async (baseAnalysis, progressCallback = null) => {
  try {
    const agents = [
      { 
        name: 'workDistribution', 
        agent: workDistributionAgent,
        keyType: 'workDistribution',
        group: 'coreEnhancement',
        fallback: {
          transactionalExplanation: "Analysis not available",
          strategicExplanation: "Analysis not available",
          creativeExplanation: "Analysis not available"
        }
      },
      { 
        name: 'scoreJustification', 
        agent: scoreJustificationAgent,
        keyType: 'scoreJustification',
        group: 'coreEnhancement',
        fallback: {
          detailedJustifications: {
            roleClarity: { analysis: "Analysis not available" }
          }
        }
      },
      { 
        name: 'bangladeshMarket', 
        agent: bangladeshMarketAgent,
        keyType: 'bangladeshMarket',
        group: 'marketAnalysis',
        fallback: {
          salaryRange: { 
            min: null, 
            max: null, 
            dataAvailability: "Not Available",
            source: "Analysis failed" 
          }
        }
      },
      { 
        name: 'accessibilityDetails', 
        agent: accessibilityDetailAgent,
        keyType: 'accessibilityDetails',
        group: 'accessibilityOptimization',
        fallback: {
          inclusionAnalysis: { 
            scoreBreakdown: "Analysis not available" 
          }
        }
      },
      { 
        name: 'roleOptimization', 
        agent: roleOptimizationAgent,
        keyType: 'roleOptimization',
        group: 'accessibilityOptimization',
        fallback: {
          insights: ["Analysis not available"],
          automationOpportunities: [],
          skillDevelopment: []
        }
      }
    ];

    const results = {};
    let completed = 0;

    // Group agents by their API key groups to manage rate limits
    const keyGroups = {
      coreEnhancement: agents.filter(a => a.group === 'coreEnhancement'),
      marketAnalysis: agents.filter(a => a.group === 'marketAnalysis'),
      accessibilityOptimization: agents.filter(a => a.group === 'accessibilityOptimization')
    };

    // Process each key group sequentially
    for (const [groupName, groupAgents] of Object.entries(keyGroups)) {
      if (progressCallback) {
        progressCallback('group', `Processing ${groupName}...`);
      }
      
      for (const agentConfig of groupAgents) {
        try {
          if (progressCallback) {
            progressCallback(agentConfig.name, 'running');
          }
          
          const apiKey = getApiKey(agentConfig.keyType);
          
          if (!apiKey) {
            console.error(`No API key found for ${agentConfig.keyType}`);
            results[agentConfig.name] = agentConfig.fallback;
            if (progressCallback) {
              progressCallback(agentConfig.name, 'failed');
            }
            continue;
          }
          
          const result = await callAgentWithRetry(
            agentConfig.agent, 
            baseAnalysis, 
            apiKey
          );
          
          results[agentConfig.name] = result || agentConfig.fallback;
          if (progressCallback) {
            progressCallback(agentConfig.name, 'completed');
          }
          
        } catch (error) {
          console.error(`Agent ${agentConfig.name} failed:`, error);
          results[agentConfig.name] = agentConfig.fallback;
          if (progressCallback) {
            progressCallback(agentConfig.name, 'failed');
          }
        }
        
        completed++;
        if (progressCallback) {
          progressCallback('overall', completed / agents.length);
        }
        
        // Delay between agents using same key group
        if (groupAgents.indexOf(agentConfig) < groupAgents.length - 1) {
          await new Promise(resolve => setTimeout(resolve, 1000));
        }
      }
      
      // Longer delay between different key groups
      const groupIndex = Object.keys(keyGroups).indexOf(groupName);
      if (groupIndex < Object.keys(keyGroups).length - 1) {
        await new Promise(resolve => setTimeout(resolve, 2000));
      }
    }

    return {
      workDistribution: results.workDistribution,
      scoreDetails: results.scoreJustification,
      detailedJustifications: results.scoreJustification?.detailedJustifications,
      bangladeshMarket: results.bangladeshMarket,
      accessibilityDetails: results.accessibilityDetails,
      roleOptimization: results.roleOptimization,
      flagDetails: results.scoreJustification?.flagDetails,
      additionalInsights: results.roleOptimization?.insights,
      skillsAnalysis: results.bangladeshMarket?.skillsAnalysis,
      
      _metadata: {
        completedAt: new Date().toISOString(),
        agentsRun: Object.keys(results).length,
        successfulAgents: Object.values(results).filter(r => r && typeof r === 'object').length,
        keyGroupsUsed: Object.keys(keyGroups)
      }
    };
  } catch (error) {
    console.error('Enhancement agents failed:', error);
    return null;
  }
};

// components/single-jd/agents/roleOptimizationAgent.jsx
export const roleOptimizationAgent = async (analysis, apiKey) => {
  const prompt = `
  Generate additional optimization insights for this role:

  Role: ${analysis.summary.title}
  Level: ${analysis.summary.level}
  Department: ${analysis.summary.department}
  Suggestions: ${JSON.stringify(analysis.suggestions)}
  Impact: ${JSON.stringify(analysis.impact)}
  Metrics: ${JSON.stringify(analysis.metrics)}

  Provide optimization insights in JSON format:
  {
    "insights": [
      "Additional strategic insight about role optimization",
      "Process improvement opportunity not covered in main analysis",
      "Technology recommendation for efficiency",
      "Team structure optimization suggestion"
    ],
    "automationOpportunities": [
      "Specific tasks that could be automated",
      "Tools that could reduce manual work",
      "Process improvements for efficiency"
    ],
    "skillDevelopment": [
      "Key skills to develop for this role",
      "Training recommendations",
      "Career progression paths"
    ]
  }

  Focus on actionable insights beyond the main suggestions.
  `;

  const fallbackResponse = {
    insights: ["Analysis not available - optimization insights could not be generated"],
    automationOpportunities: ["Could not analyze automation opportunities"],
    skillDevelopment: ["Could not analyze skill development needs"]
  };

  try {
    const response = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent?key=${apiKey}`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        contents: [{ parts: [{ text: prompt }] }],
        generationConfig: { 
          temperature: 0.7, 
          maxOutputTokens: 1024,
          candidateCount: 1
        }
      })
    });

    if (!response.ok) {
      throw new Error(`API request failed: ${response.status} ${response.statusText}`);
    }

    const data = await response.json();
    
    if (!data.candidates?.[0]?.content?.parts?.[0]?.text) {
      console.error('Invalid API response structure:', data);
      return fallbackResponse;
    }

    const text = data.candidates[0].content.parts[0].text;
    console.log('Role optimization agent raw response:', text.substring(0, 500) + '...');

    // Try direct parsing first
    try {
      let cleanText = text.replace(/```json\s*|\s*```/g, '').trim();
      let jsonMatch = cleanText.match(/\{[\s\S]*\}/);
      
      if (jsonMatch) {
        const result = JSON.parse(jsonMatch[0]);
        
        // Validate the structure
        if (!result.insights || !Array.isArray(result.insights)) {
          console.warn('Invalid insights structure, using fallback');
          return fallbackResponse;
        }
        
        return {
          insights: result.insights || fallbackResponse.insights,
          automationOpportunities: result.automationOpportunities || fallbackResponse.automationOpportunities,
          skillDevelopment: result.skillDevelopment || fallbackResponse.skillDevelopment
        };
      }
    } catch (parseError) {
      console.error('Direct JSON parsing failed:', parseError);
    }

    // Fallback: try to extract at least some insights
    const insightsMatch = text.match(/"insights":\s*\[(.*?)\]/s);
    if (insightsMatch) {
      try {
        const insightsArray = JSON.parse(`[${insightsMatch[1]}]`);
        return {
          insights: insightsArray.length > 0 ? insightsArray : fallbackResponse.insights,
          automationOpportunities: fallbackResponse.automationOpportunities,
          skillDevelopment: fallbackResponse.skillDevelopment
        };
      } catch (e) {
        console.error('Partial parsing failed:', e);
      }
    }

    return fallbackResponse;

  } catch (error) {
    console.error('Role optimization agent failed:', error);
    return fallbackResponse;
  }
};

// components/single-jd/agents/scoreJustificationAgent.jsx
export const scoreJustificationAgent = async (analysis, apiKey) => {
  const prompt = `
  Provide detailed justifications for these scores from the job analysis:

  Role: ${analysis.summary.title}
  Scores to justify:
  - Role Clarity: ${analysis.deepAnalysis.roleClarity.score}/100
  - Scope Alignment: ${analysis.deepAnalysis.scopeAlignment.score}/100  
  - Growth Potential: ${analysis.deepAnalysis.growthPotential.score}/100
  - Work Life Balance: ${analysis.deepAnalysis.workLifeBalance.score}/100
  - Competitive Advantage: ${analysis.deepAnalysis.competitiveAdvantage.score}/100

  Current reasoning: ${JSON.stringify(analysis.deepAnalysis)}
  Flags: ${JSON.stringify(analysis.flags)}

  Provide detailed analysis in JSON format:
  {
    "detailedJustifications": {
      "roleClarity": {
        "analysis": "comprehensive analysis of why this score",
        "strengths": ["specific strengths found"],
        "improvements": ["specific areas for improvement"],
        "impact": "impact explanation"
      },
      "scopeAlignment": {
        "analysis": "comprehensive analysis of why this score",
        "strengths": ["specific strengths found"],
        "improvements": ["specific areas for improvement"],
        "impact": "impact explanation"
      },
      "growthPotential": {
        "analysis": "comprehensive analysis of why this score",
        "strengths": ["specific strengths found"],
        "improvements": ["specific areas for improvement"],
        "impact": "impact explanation"
      },
      "workLifeBalance": {
        "analysis": "comprehensive analysis of why this score",
        "strengths": ["specific strengths found"],
        "improvements": ["specific areas for improvement"],
        "impact": "impact explanation"
      },
      "competitiveAdvantage": {
        "analysis": "comprehensive analysis of why this score",
        "strengths": ["specific strengths found"],
        "improvements": ["specific areas for improvement"],
        "impact": "impact explanation"
      },
      "autonomyLevel": {
        "analysis": "detailed explanation of autonomy score ${analysis.metrics.autonomyLevel}",
        "factors": ["factors affecting autonomy"],
        "impact": "impact on role effectiveness"
      },
      "collaborationIndex": {
        "analysis": "detailed explanation of collaboration score ${analysis.metrics.collaborationIndex}",
        "factors": ["factors affecting collaboration"],
        "impact": "impact on team dynamics"
      }
    },
    "flagDetails": [${analysis.flags.map((flag, idx) => `{
      "explanation": "detailed explanation of flag: ${flag.label}",
      "recommendations": ["specific actionable recommendations"]
    }`).join(',')}]
  }

  Be specific about WHY each score was given and what evidence supports it.
  `;

  const fallbackResponse = {
    detailedJustifications: {
      roleClarity: { 
        analysis: "Score justification analysis not available", 
        strengths: ["Analysis not completed"],
        improvements: ["Analysis not completed"],
        impact: "Impact assessment not available"
      },
      scopeAlignment: { 
        analysis: "Score justification analysis not available", 
        strengths: ["Analysis not completed"],
        improvements: ["Analysis not completed"],
        impact: "Impact assessment not available"
      },
      growthPotential: { 
        analysis: "Score justification analysis not available", 
        strengths: ["Analysis not completed"],
        improvements: ["Analysis not completed"],
        impact: "Impact assessment not available"
      },
      workLifeBalance: { 
        analysis: "Score justification analysis not available", 
        strengths: ["Analysis not completed"],
        improvements: ["Analysis not completed"],
        impact: "Impact assessment not available"
      },
      competitiveAdvantage: { 
        analysis: "Score justification analysis not available", 
        strengths: ["Analysis not completed"],
        improvements: ["Analysis not completed"],
        impact: "Impact assessment not available"
      },
      autonomyLevel: { 
        analysis: "Autonomy level analysis not available",
        factors: ["Analysis not completed"],
        impact: "Impact assessment not available"
      },
      collaborationIndex: { 
        analysis: "Collaboration index analysis not available",
        factors: ["Analysis not completed"],
        impact: "Impact assessment not available"
      }
    },
    flagDetails: analysis.flags.map(() => ({
      explanation: "Flag analysis not available",
      recommendations: ["Analysis not completed"]
    }))
  };

  try {
    const response = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent?key=${apiKey}`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        contents: [{ parts: [{ text: prompt }] }],
        generationConfig: { 
          temperature: 0.7, 
          maxOutputTokens: 3072,
          candidateCount: 1
        }
      })
    });

    if (!response.ok) {
      throw new Error(`API request failed: ${response.status} ${response.statusText}`);
    }

    const data = await response.json();
    
    if (!data.candidates?.[0]?.content?.parts?.[0]?.text) {
      console.error('Invalid API response structure:', data);
      return fallbackResponse;
    }
    
    const text = data.candidates[0].content.parts[0].text;
    console.log('Score justification raw response:', text.substring(0, 500) + '...');
    
    // Try direct parsing first
    try {
      let cleanText = text.replace(/```json\s*|\s*```/g, '').trim();
      let jsonMatch = cleanText.match(/\{[\s\S]*\}/);
      
      if (jsonMatch) {
        let jsonStr = jsonMatch[0];
        
        // JSON cleanup
        jsonStr = jsonStr
          .replace(/,(\s*[}\]])/g, '$1') // Remove trailing commas
          .replace(/\n\s*/g, ' ') // Replace newlines with spaces
          .replace(/\s+/g, ' ') // Collapse multiple spaces
          .replace(/([{,]\s*)(\w+):/g, '$1"$2":') // Quote unquoted keys
          .replace(/:\s*"([^"]*)"([^,}]*)/g, (match, p1, p2) => {
            // Handle unescaped quotes in string values
            return `: "${p1.replace(/"/g, '\\"')}"`;
          });
        
        const result = JSON.parse(jsonStr);
        
        // Validate structure
        if (!result.detailedJustifications) {
          console.warn('Missing detailedJustifications, using fallback');
          return fallbackResponse;
        }
        
        // Ensure all required justifications exist
        const requiredJustifications = ['roleClarity', 'scopeAlignment', 'growthPotential', 'workLifeBalance', 'competitiveAdvantage', 'autonomyLevel', 'collaborationIndex'];
        
        for (const justification of requiredJustifications) {
          if (!result.detailedJustifications[justification]) {
            result.detailedJustifications[justification] = fallbackResponse.detailedJustifications[justification];
          }
        }
        
        // Ensure flagDetails exists and has correct length
        if (!result.flagDetails || !Array.isArray(result.flagDetails)) {
          result.flagDetails = fallbackResponse.flagDetails;
        }
        
        return result;
      }
    } catch (parseError) {
      console.error('JSON parsing failed:', parseError);
    }

    return fallbackResponse;

  } catch (error) {
    console.error('Score justification agent failed:', error);
    return fallbackResponse;
  }
};

// components/single-jd/agents/workDistributionAgent.jsx
export const workDistributionAgent = async (analysis, apiKey) => {
  const prompt = `
  Based on this job analysis data, provide detailed explanations for the work distribution percentages:

  Role: ${analysis.summary.title}
  Transactional Work: ${analysis.metrics.transactionalLoad}%
  Strategic Work: ${analysis.metrics.strategicLoad}%
  Creative Work: ${analysis.metrics.creativityLoad}%
  Autonomy Level: ${analysis.metrics.autonomyLevel}
  Collaboration Index: ${analysis.metrics.collaborationIndex}

  Responsibilities: ${analysis.summary.responsibilities.join(', ')}

  Provide explanations in this JSON format:
  {
    "transactionalExplanation": "Detailed explanation of what the ${analysis.metrics.transactionalLoad}% transactional work means - what specific tasks, why this percentage, what it involves",
    "strategicExplanation": "Detailed explanation of what the ${analysis.metrics.strategicLoad}% strategic work means - decision-making aspects, planning responsibilities, leadership elements",
    "creativeExplanation": "Detailed explanation of what the ${analysis.metrics.creativityLoad}% creative work means - innovation, problem-solving, design thinking aspects",
    "autonomyLevelExplanation": "Detailed explanation of why autonomy level is ${analysis.metrics.autonomyLevel} - independence level, decision authority, supervision requirements",
    "collaborationIndexExplanation": "Detailed explanation of why collaboration index is ${analysis.metrics.collaborationIndex} - teamwork requirements, cross-functional work, communication needs"
  }

  Make explanations specific to this role and percentage breakdown. Be detailed and practical.
  `;

  const fallbackResponse = {
    transactionalExplanation: "Work distribution analysis not available - transactional work explanation could not be generated",
    strategicExplanation: "Work distribution analysis not available - strategic work explanation could not be generated",
    creativeExplanation: "Work distribution analysis not available - creative work explanation could not be generated",
    autonomyLevelExplanation: "Work distribution analysis not available - autonomy level explanation could not be generated",
    collaborationIndexExplanation: "Work distribution analysis not available - collaboration index explanation could not be generated"
  };

  try {
    const response = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent?key=${apiKey}`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        contents: [{ parts: [{ text: prompt }] }],
        generationConfig: { 
          temperature: 0.7, 
          maxOutputTokens: 2048,
          candidateCount: 1
        }
      })
    });

    if (!response.ok) {
      throw new Error(`API request failed: ${response.status} ${response.statusText}`);
    }

    const data = await response.json();
    
    if (!data.candidates?.[0]?.content?.parts?.[0]?.text) {
      console.error('Invalid API response structure:', data);
      return fallbackResponse;
    }

    const text = data.candidates[0].content.parts[0].text;
    console.log('Work distribution agent raw response:', text.substring(0, 500) + '...');

    // Try direct parsing first
    try {
      let cleanText = text.replace(/```json\s*|\s*```/g, '').trim();
      let jsonMatch = cleanText.match(/\{[\s\S]*\}/);
      
      if (jsonMatch) {
        let jsonStr = jsonMatch[0];
        
        // JSON cleanup
        jsonStr = jsonStr
          .replace(/,(\s*[}\]])/g, '$1') // Remove trailing commas
          .replace(/\n\s*/g, ' ') // Replace newlines with spaces
          .replace(/\s+/g, ' ') // Collapse multiple spaces
          .replace(/([{,]\s*)(\w+):/g, '$1"$2":'); // Quote unquoted keys

        const result = JSON.parse(jsonStr);
        
        // Validate structure and ensure all fields exist
        const requiredFields = ['transactionalExplanation', 'strategicExplanation', 'creativeExplanation', 'autonomyLevelExplanation', 'collaborationIndexExplanation'];
        
        const validatedResult = {};
        for (const field of requiredFields) {
          validatedResult[field] = result[field] || fallbackResponse[field];
        }
        
        return validatedResult;
      }
    } catch (parseError) {
      console.error('JSON parsing failed:', parseError);
    }

    return fallbackResponse;

  } catch (error) {
    console.error('Work distribution agent failed:', error);
    return fallbackResponse;
  }
};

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

// components/single-jd/tabs/AccessibilityTab.jsx
'use client'
import React from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Progress } from '@/components/ui/progress';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { AlertTriangle, CheckCircle, Shield, Globe } from 'lucide-react';

const AccessibilityTab = ({ analysis, enhancedData }) => {
  return (
    <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Shield className="h-5 w-5" />
            Inclusion Assessment
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="mb-4">
            <div className="flex justify-between mb-2">
              <span className="text-sm">Inclusion Score</span>
              <span className="font-bold">{analysis.accessibility.inclusionScore}/100</span>
            </div>
            <Progress value={analysis.accessibility.inclusionScore} className="h-2 mb-3" />
            
            {enhancedData?.accessibilityDetails?.inclusionAnalysis && (
              <Alert>
                <Shield className="h-4 w-4" />
                <AlertDescription className="text-xs">
                  <div className="space-y-2">
                    <div><strong>Score Analysis:</strong> {enhancedData.accessibilityDetails.inclusionAnalysis.scoreBreakdown}</div>
                    <div><strong>Language Assessment:</strong> {enhancedData.accessibilityDetails.inclusionAnalysis.languageAssessment}</div>
                    
                    {enhancedData.accessibilityDetails.inclusionAnalysis.inclusionStrengths && (
                      <div>
                        <strong>Strengths:</strong>
                        <ul className="list-disc list-inside ml-2">
                          {enhancedData.accessibilityDetails.inclusionAnalysis.inclusionStrengths.map((strength, idx) => (
                            <li key={idx}>{strength}</li>
                          ))}
                        </ul>
                      </div>
                    )}
                  </div>
                </AlertDescription>
              </Alert>
            )}
          </div>

          {analysis.accessibility.biasFlags.length > 0 && (
            <div className="mb-4">
              <h4 className="font-medium mb-2 text-red-600">Bias Flags</h4>
              <div className="space-y-2">
                {analysis.accessibility.biasFlags.map((flag, idx) => (
                  <div key={idx} className="flex items-center gap-2 p-2 bg-red-50 rounded">
                    <AlertTriangle className="h-4 w-4 text-red-500" />
                    <span className="text-sm">{flag}</span>
                  </div>
                ))}
              </div>
            </div>
          )}

          {enhancedData?.accessibilityDetails?.biasDetection && (
            <Alert className="mt-4">
              <AlertTriangle className="h-4 w-4" />
              <AlertDescription className="text-xs">
                <div className="space-y-2">
                  <div><strong>Bias Analysis:</strong></div>
                  {enhancedData.accessibilityDetails.biasDetection.genderNeutral && (
                    <div><strong>Gender Neutrality:</strong> {enhancedData.accessibilityDetails.biasDetection.genderNeutral}</div>
                  )}
                  {enhancedData.accessibilityDetails.biasDetection.educationBias && (
                    <div><strong>Education Requirements:</strong> {enhancedData.accessibilityDetails.biasDetection.educationBias}</div>
                  )}
                </div>
              </AlertDescription>
            </Alert>
          )}
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Globe className="h-5 w-5" />
            Diversity & Recommendations
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-3 mb-6">
            {analysis.accessibility.diversityOpportunities.map((opportunity, idx) => (
              <div key={idx} className="flex items-start gap-2 p-3 bg-blue-50 rounded">
                <CheckCircle className="h-4 w-4 text-blue-600 mt-0.5" />
                <span className="text-sm">{opportunity}</span>
              </div>
            ))}
          </div>

          {enhancedData?.accessibilityDetails?.improvementRecommendations && (
            <div className="space-y-4">
              <h4 className="font-medium">Improvement Recommendations</h4>
              
              {enhancedData.accessibilityDetails.improvementRecommendations.languageChanges && (
                <Alert>
                  <Globe className="h-4 w-4" />
                  <AlertDescription className="text-xs">
                    <div><strong>Language Improvements:</strong></div>
                    <ul className="list-disc list-inside ml-2">
                      {enhancedData.accessibilityDetails.improvementRecommendations.languageChanges.map((change, idx) => (
                        <li key={idx}>{change}</li>
                      ))}
                    </ul>
                  </AlertDescription>
                </Alert>
              )}

              {enhancedData.accessibilityDetails.bangladeshContext && (
                <Alert>
                  <Globe className="h-4 w-4" />
                  <AlertDescription className="text-xs">
                    <div className="space-y-2">
                      <div><strong>Bangladesh Context:</strong></div>
                      <div>{enhancedData.accessibilityDetails.bangladeshContext.culturalConsiderations}</div>
                      
                      {enhancedData.accessibilityDetails.bangladeshContext.localInclusionPractices && (
                        <div>
                          <strong>Local Practices:</strong>
                          <ul className="list-disc list-inside ml-2">
                            {enhancedData.accessibilityDetails.bangladeshContext.localInclusionPractices.map((practice, idx) => (
                              <li key={idx}>{practice}</li>
                            ))}
                          </ul>
                        </div>
                      )}
                    </div>
                  </AlertDescription>
                </Alert>
              )}
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
};

export default AccessibilityTab;

// components/single-jd/tabs/DeepAnalysisTab.jsx
'use client'
import React from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Progress } from '@/components/ui/progress';
import { Badge } from '@/components/ui/badge';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { AlertTriangle, CheckCircle, Info } from 'lucide-react';

const DeepAnalysisTab = ({ analysis, enhancedData }) => {
  const getDetailedJustification = (scoreType) => {
    if (!enhancedData?.detailedJustifications) return null;
    return enhancedData.detailedJustifications[scoreType];
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
      <Card>
        <CardHeader>
          <CardTitle>Role Quality Assessment</CardTitle>
        </CardHeader>
        <CardContent className="space-y-6">
          {Object.entries(analysis.deepAnalysis).map(([key, value]) => (
            <div key={key}>
              <div className="flex justify-between mb-2">
                <span className="text-sm capitalize font-medium">
                  {key.replace(/([A-Z])/g, ' $1').trim()}
                </span>
                <span className="font-bold">{value.score}/100</span>
              </div>
              <Progress value={value.score} className="h-2 mb-2" />
              
              {/* Original brief reasoning */}
              <p className="text-xs text-gray-600 mb-2">{value.reasoning}</p>
              
              {/* Enhanced detailed justification */}
              {getDetailedJustification(key) && (
                <Alert>
                  <Info className="h-4 w-4" />
                  <AlertDescription className="text-xs">
                    <div className="space-y-2">
                      <div><strong>Detailed Analysis:</strong></div>
                      <div>{getDetailedJustification(key)?.analysis}</div>
                      
                      {getDetailedJustification(key)?.strengths && (
                        <div>
                          <strong>Strengths:</strong>
                          <ul className="list-disc list-inside ml-2">
                            {getDetailedJustification(key).strengths.map((strength, idx) => (
                              <li key={idx}>{strength}</li>
                            ))}
                          </ul>
                        </div>
                      )}
                      
                      {getDetailedJustification(key)?.improvements && (
                        <div>
                          <strong>Areas for Improvement:</strong>
                          <ul className="list-disc list-inside ml-2">
                            {getDetailedJustification(key).improvements.map((improvement, idx) => (
                              <li key={idx}>{improvement}</li>
                            ))}
                          </ul>
                        </div>
                      )}
                      
                      {getDetailedJustification(key)?.impact && (
                        <div>
                          <strong>Impact:</strong> {getDetailedJustification(key).impact}
                        </div>
                      )}
                    </div>
                  </AlertDescription>
                </Alert>
              )}
            </div>
          ))}
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Analysis Flags & Issues</CardTitle>
        </CardHeader>
        <CardContent>
          {analysis.flags.length > 0 ? (
            <div className="space-y-3">
              {analysis.flags.map((flag, idx) => (
                <div key={idx} className={`flex items-start gap-2 p-3 rounded-lg ${
                  flag.type === 'warning' ? 'bg-orange-50' : 
                  flag.type === 'success' ? 'bg-green-50' : 'bg-blue-50'
                }`}>
                  <AlertTriangle className={`h-4 w-4 mt-0.5 ${
                    flag.type === 'warning' ? 'text-orange-500' : 
                    flag.type === 'success' ? 'text-green-500' : 'text-blue-500'
                  }`} />
                  <div className="flex-1">
                    <div className="flex items-center gap-2 mb-1">
                      <span className="text-sm font-medium">{flag.label}</span>
                      <Badge variant="outline" className="text-xs">{flag.severity}</Badge>
                    </div>
                    
                    {/* Enhanced flag details */}
                    {enhancedData?.flagDetails?.[idx] && (
                      <div className="text-xs text-gray-600 space-y-1">
                        <div><strong>Details:</strong> {enhancedData.flagDetails[idx].explanation}</div>
                        {enhancedData.flagDetails[idx].recommendations && (
                          <div>
                            <strong>Recommendations:</strong>
                            <ul className="list-disc list-inside ml-2">
                              {enhancedData.flagDetails[idx].recommendations.map((rec, recIdx) => (
                                <li key={recIdx}>{rec}</li>
                              ))}
                            </ul>
                          </div>
                        )}
                      </div>
                    )}
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div className="flex items-center gap-2 p-3 bg-green-50 rounded-lg text-green-700">
              <CheckCircle className="h-4 w-4" />
              <span className="text-sm">No critical issues detected in this job description</span>
            </div>
          )}

          {/* Additional Analysis Insights */}
          {enhancedData?.additionalInsights && (
            <div className="mt-6">
              <h4 className="font-medium mb-3">Additional Analysis Insights</h4>
              <div className="space-y-2">
                {enhancedData.additionalInsights.map((insight, idx) => (
                  <Alert key={idx}>
                    <Info className="h-4 w-4" />
                    <AlertDescription className="text-xs">
                      {insight}
                    </AlertDescription>
                  </Alert>
                ))}
              </div>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
};

export default DeepAnalysisTab;

// components/single-jd/tabs/MarketInsightsTab.jsx
'use client'
import React from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Progress } from '@/components/ui/progress';
import { Badge } from '@/components/ui/badge';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { TrendingUp, MapPin, DollarSign, AlertTriangle } from 'lucide-react';

const MarketInsightsTab = ({ analysis, enhancedData }) => {
  const getBangladeshSalary = () => {
    if (!enhancedData?.bangladeshMarket?.salaryRange) return null;
    return enhancedData.bangladeshMarket.salaryRange;
  };

  const getMarketContext = () => {
    if (!enhancedData?.bangladeshMarket?.context) return null;
    return enhancedData.bangladeshMarket.context;
  };

  const renderSalarySection = () => {
    const salaryData = getBangladeshSalary();
    
    if (!salaryData) {
      return (
        <div className="p-3 bg-gray-50 rounded-lg">
          <h4 className="font-medium mb-2 flex items-center gap-2">
            <DollarSign className="h-4 w-4" />
            Salary Range (Bangladesh)
          </h4>
          <div className="text-sm text-gray-600">
            No reliable salary data available
          </div>
        </div>
      );
    }

    if (salaryData.min === null || salaryData.max === null) {
      return (
        <div className="p-3 bg-yellow-50 rounded-lg">
          <h4 className="font-medium mb-2 flex items-center gap-2">
            <AlertTriangle className="h-4 w-4 text-yellow-600" />
            Salary Range (Bangladesh)
          </h4>
          <div className="text-sm text-gray-600 mb-2">
            <strong>Data Availability:</strong> {salaryData.dataAvailability}
          </div>
          <div className="text-xs text-gray-500">
            <strong>Source:</strong> {salaryData.source}
          </div>
        </div>
      );
    }

    return (
      <div className="p-3 bg-green-50 rounded-lg">
        <h4 className="font-medium mb-2 flex items-center gap-2">
          <DollarSign className="h-4 w-4" />
          Salary Range (Bangladesh)
        </h4>
        <div className="text-lg font-bold text-green-600">
          ৳{salaryData.min.toLocaleString()} - ৳{salaryData.max.toLocaleString()}
        </div>
        <div className="text-xs text-gray-500 mt-1">
          Monthly salary range • {salaryData.dataAvailability}
        </div>
      </div>
    );
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <MapPin className="h-5 w-5" />
            Bangladesh Market Analysis
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="grid grid-cols-1 gap-4">
            {renderSalarySection()}
            
            <div>
              <h4 className="font-medium mb-2">Market Demand</h4>
              <Badge variant={analysis.marketAnalysis.demandLevel === 'High' ? 'default' : 'secondary'}>
                {analysis.marketAnalysis.demandLevel}
              </Badge>
            </div>
          </div>

          <div>
            <h4 className="font-medium mb-2">Remote Compatibility</h4>
            <div className="flex items-center gap-2">
              <Progress value={analysis.marketAnalysis.remoteCompatibility} className="h-2 flex-1" />
              <span className="text-sm font-medium">{analysis.marketAnalysis.remoteCompatibility}%</span>
            </div>
          </div>

          <div>
            <h4 className="font-medium mb-2">Industry Growth</h4>
            <Badge variant={analysis.marketAnalysis.industryGrowth === 'Growing' ? 'default' : 'secondary'}>
              {analysis.marketAnalysis.industryGrowth}
            </Badge>
          </div>

          {/* Bangladesh Market Context */}
          {getMarketContext() && (
            <Alert>
              <MapPin className="h-4 w-4" />
              <AlertDescription className="text-xs">
                <div className="space-y-2">
                  <div><strong>Bangladesh Market Context:</strong></div>
                  <div>{getMarketContext().overview}</div>
                  
                  {getMarketContext().opportunities && (
                    <div>
                      <strong>Market Opportunities:</strong>
                      <ul className="list-disc list-inside ml-2">
                        {getMarketContext().opportunities.map((opp, idx) => (
                          <li key={idx}>{opp}</li>
                        ))}
                      </ul>
                    </div>
                  )}
                  
                  {getMarketContext().challenges && (
                    <div>
                      <strong>Local Challenges:</strong>
                      <ul className="list-disc list-inside ml-2">
                        {getMarketContext().challenges.map((challenge, idx) => (
                          <li key={idx}>{challenge}</li>
                        ))}
                      </ul>
                    </div>
                  )}
                </div>
              </AlertDescription>
            </Alert>
          )}
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Skills Gap Analysis</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-3">
            {analysis.marketAnalysis.skillsGap.map((skill, idx) => (
              <div key={idx} className="flex items-center gap-2 p-2 bg-yellow-50 rounded">
                <TrendingUp className="h-4 w-4 text-yellow-600" />
                <span className="text-sm">{skill}</span>
              </div>
            ))}
          </div>

          {/* Enhanced Skills Analysis */}
          {enhancedData?.skillsAnalysis && (
            <div className="mt-6">
              <h4 className="font-medium mb-3">Bangladesh Skills Landscape</h4>
              <Alert>
                <TrendingUp className="h-4 w-4" />
                <AlertDescription className="text-xs">
                  <div className="space-y-2">
                    {enhancedData.skillsAnalysis.trends && (
                      <div>
                        <strong>Current Trends:</strong> {enhancedData.skillsAnalysis.trends}
                      </div>
                    )}
                    
                    {enhancedData.skillsAnalysis.recommendations && (
                      <div>
                        <strong>Hiring Recommendations:</strong>
                        <ul className="list-disc list-inside ml-2">
                          {enhancedData.skillsAnalysis.recommendations.map((rec, idx) => (
                            <li key={idx}>{rec}</li>
                          ))}
                        </ul>
                      </div>
                    )}
                  </div>
                </AlertDescription>
              </Alert>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
};

export default MarketInsightsTab;

// components/single-jd/tabs/OverviewTab.jsx
'use client'
import React from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Progress } from '@/components/ui/progress';
import { Badge } from '@/components/ui/badge';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { Info, Users, Target } from 'lucide-react';

const OverviewTab = ({ analysis, enhancedData }) => {
  const getWorkDistributionExplanation = (type, percentage) => {
    if (!enhancedData?.workDistribution) return null;
    
    const explanations = {
      transactional: enhancedData.workDistribution.transactionalExplanation,
      strategic: enhancedData.workDistribution.strategicExplanation,
      creative: enhancedData.workDistribution.creativeExplanation
    };
    
    return explanations[type];
  };

  const getScoreExplanation = (scoreType) => {
    if (!enhancedData?.scoreDetails) return null;
    return enhancedData.scoreDetails[scoreType];
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
      <Card>
        <CardHeader>
          <CardTitle>Role Summary</CardTitle>
        </CardHeader>
        <CardContent>
          <h3 className="font-bold text-xl mb-2">{analysis.summary.title}</h3>
          <div className="flex gap-2 mb-4">
            <Badge variant="outline">{analysis.summary.level}</Badge>
            <Badge variant="secondary">{analysis.summary.department}</Badge>
          </div>
          
          <div className="space-y-4">
            <div>
              <h4 className="font-medium mb-2">Key Responsibilities</h4>
              <ul className="space-y-1 text-sm">
                {analysis.summary.responsibilities.map((resp, idx) => (
                  <li key={idx} className="text-gray-600">• {resp}</li>
                ))}
              </ul>
            </div>
            
            <div>
              <h4 className="font-medium mb-2">Required Skills</h4>
              <div className="space-y-2">
                {analysis.summary.skills.technical.length > 0 && (
                  <div>
                    <span className="text-xs text-gray-500">Technical:</span>
                    <div className="flex flex-wrap gap-1 mt-1">
                      {analysis.summary.skills.technical.map((skill, idx) => (
                        <Badge key={idx} variant="outline" className="text-xs">{skill}</Badge>
                      ))}
                    </div>
                  </div>
                )}
                {analysis.summary.skills.soft.length > 0 && (
                  <div>
                    <span className="text-xs text-gray-500">Soft Skills:</span>
                    <div className="flex flex-wrap gap-1 mt-1">
                      {analysis.summary.skills.soft.map((skill, idx) => (
                        <Badge key={idx} variant="secondary" className="text-xs">{skill}</Badge>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            </div>
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Work Distribution & Complexity</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div>
            <div className="flex justify-between mb-2">
              <span className="text-sm font-medium">Transactional Work</span>
              <span className="font-bold">{analysis.metrics.transactionalLoad}%</span>
            </div>
            <Progress value={analysis.metrics.transactionalLoad} className="h-2 mb-2" />
            {getWorkDistributionExplanation('transactional', analysis.metrics.transactionalLoad) && (
              <Alert className="mb-3">
                <Info className="h-4 w-4" />
                <AlertDescription className="text-xs">
                  {getWorkDistributionExplanation('transactional', analysis.metrics.transactionalLoad)}
                </AlertDescription>
              </Alert>
            )}
          </div>
          
          <div>
            <div className="flex justify-between mb-2">
              <span className="text-sm font-medium">Strategic Work</span>
              <span className="font-bold">{analysis.metrics.strategicLoad}%</span>
            </div>
            <Progress value={analysis.metrics.strategicLoad} className="h-2 mb-2" />
            {getWorkDistributionExplanation('strategic', analysis.metrics.strategicLoad) && (
              <Alert className="mb-3">
                <Target className="h-4 w-4" />
                <AlertDescription className="text-xs">
                  {getWorkDistributionExplanation('strategic', analysis.metrics.strategicLoad)}
                </AlertDescription>
              </Alert>
            )}
          </div>

          <div>
            <div className="flex justify-between mb-2">
              <span className="text-sm font-medium">Creative Work</span>
              <span className="font-bold">{analysis.metrics.creativityLoad}%</span>
            </div>
            <Progress value={analysis.metrics.creativityLoad} className="h-2 mb-2" />
            {getWorkDistributionExplanation('creative', analysis.metrics.creativityLoad) && (
              <Alert className="mb-3">
                <Info className="h-4 w-4" />
                <AlertDescription className="text-xs">
                  {getWorkDistributionExplanation('creative', analysis.metrics.creativityLoad)}
                </AlertDescription>
              </Alert>
            )}
          </div>

          <div className="grid grid-cols-2 gap-4 mt-6">
            <div className="text-center p-3 bg-blue-50 rounded-lg">
              <div className="text-2xl font-bold text-blue-600">{analysis.metrics.autonomyLevel}</div>
              <div className="text-xs text-gray-500 mb-2">Autonomy Level</div>
              {getScoreExplanation('autonomyLevel') && (
                <div className="text-xs text-gray-600 text-left">
                  {getScoreExplanation('autonomyLevel')}
                </div>
              )}
            </div>
            <div className="text-center p-3 bg-purple-50 rounded-lg">
              <div className="text-2xl font-bold text-purple-600">{analysis.metrics.collaborationIndex}</div>
              <div className="text-xs text-gray-500 mb-2">Collaboration</div>
              {getScoreExplanation('collaborationIndex') && (
                <div className="text-xs text-gray-600 text-left">
                  {getScoreExplanation('collaborationIndex')}
                </div>
              )}
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
};

export default OverviewTab;

// components/single-jd/tabs/RecommendationsTab.jsx
'use client'
import React from 'react';
import { Card, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { Clock, Lightbulb, Zap } from 'lucide-react';

const RecommendationsTab = ({ analysis, enhancedData }) => {
  return (
    <div className="space-y-4">
      {analysis.suggestions.map((suggestion, idx) => (
        <Card key={idx}>
          <CardContent className="pt-4">
            <div className="flex justify-between items-start mb-3">
              <div className="flex items-center gap-2">
                <Badge variant="outline">{suggestion.category}</Badge>
                <Badge variant={suggestion.priority === 'High' ? 'destructive' : 
                              suggestion.priority === 'Medium' ? 'default' : 'secondary'}>
                  {suggestion.priority}
                </Badge>
                <Badge variant="outline" className="text-xs">
                  {suggestion.timeframe}
                </Badge>
              </div>
            </div>
            
            <h3 className="font-semibold mb-2">{suggestion.action}</h3>
            <p className="text-gray-600 text-sm mb-2">{suggestion.description}</p>
            
            <div className="flex items-center gap-2 text-xs text-gray-500">
              <Clock className="h-3 w-3" />
              <span>Impact: {suggestion.estimatedImpact}</span>
            </div>
          </CardContent>
        </Card>
      ))}

      {enhancedData?.roleOptimization && (
        <div className="space-y-4 mt-6">
          <h3 className="font-semibold text-lg">Additional Optimization Insights</h3>
          
          {enhancedData.roleOptimization.insights?.map((insight, idx) => (
            <Alert key={idx}>
              <Lightbulb className="h-4 w-4" />
              <AlertDescription className="text-sm">{insight}</AlertDescription>
            </Alert>
          ))}

          {enhancedData.roleOptimization.automationOpportunities && (
            <Card>
              <CardContent className="pt-4">
                <h4 className="font-medium mb-3 flex items-center gap-2">
                  <Zap className="h-4 w-4" />
                  Automation Opportunities
                </h4>
                <ul className="space-y-2 text-sm">
                  {enhancedData.roleOptimization.automationOpportunities.map((opp, idx) => (
                    <li key={idx} className="text-gray-600">• {opp}</li>
                  ))}
                </ul>
              </CardContent>
            </Card>
          )}
        </div>
      )}
    </div>
  );
};

export default RecommendationsTab;

// components/single-jd/AnalysisLoader.jsx - Updated
'use client'
import React from 'react';
import { Card, CardContent } from '@/components/ui/card';
import { Progress } from '@/components/ui/progress';
import { RefreshCw, Brain, Zap, Target, BarChart3, Globe, CheckCircle, AlertCircle } from 'lucide-react';

const AnalysisLoader = ({ isMainAnalysis, isEnhancing, agentProgress = {}, overallProgress = 0 }) => {
  const getAgentIcon = (agentName) => {
    const icons = {
      workDistribution: Brain,
      scoreJustification: Target,
      bangladeshMarket: BarChart3,
      accessibilityDetails: Globe,
      roleOptimization: Zap
    };
    return icons[agentName] || Brain;
  };

  const getAgentLabel = (agentName) => {
    const labels = {
      workDistribution: 'Work Distribution Analysis',
      scoreJustification: 'Score Justifications',
      bangladeshMarket: 'Bangladesh Market Analysis',
      accessibilityDetails: 'Accessibility & Inclusion',
      roleOptimization: 'Role Optimization'
    };
    return labels[agentName] || agentName;
  };

  const getStatusIcon = (status) => {
    switch (status) {
      case 'completed':
        return <CheckCircle className="h-4 w-4 text-green-600" />;
      case 'failed':
        return <AlertCircle className="h-4 w-4 text-red-600" />;
      case 'running':
        return <RefreshCw className="h-4 w-4 text-blue-600 animate-spin" />;
      default:
        return <div className="h-4 w-4 rounded-full bg-gray-300" />;
    }
  };

  if (isMainAnalysis) {
    return (
      <Card className="bg-gradient-to-r from-blue-50 to-purple-50">
        <CardContent className="p-6">
          <div className="flex items-center gap-3 mb-4">
            <RefreshCw className="h-6 w-6 text-blue-600 animate-spin" />
            <div>
              <h3 className="font-semibold text-gray-800">Analyzing Job Description</h3>
              <p className="text-sm text-gray-600">AI is processing the complete job description...</p>
            </div>
          </div>
          <Progress value={50} />
        </CardContent>
      </Card>
    );
  }

  if (isEnhancing) {
    return (
      <Card className="bg-gradient-to-r from-blue-50 to-purple-50">
        <CardContent className="p-6">
          <div className="flex items-center gap-3 mb-4">
            <RefreshCw className="h-6 w-6 text-blue-600 animate-spin" />
            <div className="flex-1">
              <h3 className="font-semibold text-gray-800">Enhancing Analysis</h3>
              <p className="text-sm text-gray-600">Running specialized AI agents for deeper insights...</p>
            </div>
            <span className="text-sm font-medium">{Math.round(overallProgress)}%</span>
          </div>
          
          <Progress value={overallProgress} className="mb-4" />

          <div className="space-y-3">
            {['workDistribution', 'scoreJustification', 'bangladeshMarket', 'accessibilityDetails', 'roleOptimization'].map((agentName) => {
              const IconComponent = getAgentIcon(agentName);
              const status = agentProgress[agentName] || 'pending';
              
              return (
                <div key={agentName} className="flex items-center justify-between p-2 rounded-lg bg-white/50">
                  <div className="flex items-center gap-3">
                    <IconComponent className="h-4 w-4 text-gray-600" />
                    <span className="text-sm font-medium">{getAgentLabel(agentName)}</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <span className={`text-xs px-2 py-1 rounded ${
                      status === 'completed' ? 'bg-green-100 text-green-800' :
                      status === 'running' ? 'bg-blue-100 text-blue-800' :
                      status === 'failed' ? 'bg-red-100 text-red-800' :
                      'bg-gray-100 text-gray-600'
                    }`}>
                      {status === 'pending' ? 'Queued' : status}
                    </span>
                    {getStatusIcon(status)}
                  </div>
                </div>
              );
            })}
          </div>
        </CardContent>
      </Card>
    );
  }

  return null;
};

export default AnalysisLoader;

// components/single-jd/AnalysisTabs.jsx
'use client'
import React from 'react';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import OverviewTab from './tabs/OverviewTab';
import DeepAnalysisTab from './tabs/DeepAnalysisTab';
import MarketInsightsTab from './tabs/MarketInsightsTab';
import RecommendationsTab from './tabs/RecommendationsTab';
import AccessibilityTab from './tabs/AccessibilityTab';

const AnalysisTabs = ({ analysis, enhancedData }) => {
  if (!analysis) return null;

  return (
    <Tabs defaultValue="overview" className="space-y-4">
      <TabsList className="grid w-full grid-cols-5">
        <TabsTrigger value="overview">Overview</TabsTrigger>
        <TabsTrigger value="analysis">Deep Analysis</TabsTrigger>
        <TabsTrigger value="market">Market Insights</TabsTrigger>
        <TabsTrigger value="suggestions">Recommendations</TabsTrigger>
        <TabsTrigger value="accessibility">Accessibility</TabsTrigger>
      </TabsList>

      <TabsContent value="overview">
        <OverviewTab analysis={analysis} enhancedData={enhancedData} />
      </TabsContent>

      <TabsContent value="analysis">
        <DeepAnalysisTab analysis={analysis} enhancedData={enhancedData} />
      </TabsContent>

      <TabsContent value="market">
        <MarketInsightsTab analysis={analysis} enhancedData={enhancedData} />
      </TabsContent>

      <TabsContent value="suggestions">
        <RecommendationsTab analysis={analysis} enhancedData={enhancedData} />
      </TabsContent>

      <TabsContent value="accessibility">
        <AccessibilityTab analysis={analysis} enhancedData={enhancedData} />
      </TabsContent>
    </Tabs>
  );
};

export default AnalysisTabs;

// components/single-jd/JDInput.jsx
'use client'
import React, { useState, useCallback, useEffect, useRef, useMemo } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';
import { 
  Upload, FileText, Brain
} from 'lucide-react';
import * as mammoth from 'mammoth';
import * as XLSX from 'xlsx';
import { runEnhancementAgents } from './agents/enhancementRunner';

// API Key configuration
const getApiKey = (agentType) => {
  const keyMapping = {
    'main': process.env.NEXT_PUBLIC_GEMINI_API_KEY_MAIN_ANALYSIS,
    'workDistribution': process.env.NEXT_PUBLIC_GEMINI_API_KEY_CORE_ENHANCEMENT,
    'scoreJustification': process.env.NEXT_PUBLIC_GEMINI_API_KEY_CORE_ENHANCEMENT,
    'bangladeshMarket': process.env.NEXT_PUBLIC_GEMINI_API_KEY_BANGLADESH_MARKET,
    'accessibilityDetails': process.env.NEXT_PUBLIC_GEMINI_API_KEY_ACCESSIBILITY_OPTIMIZATION,
    'roleOptimization': process.env.NEXT_PUBLIC_GEMINI_API_KEY_ACCESSIBILITY_OPTIMIZATION,
    'fallback': process.env.NEXT_PUBLIC_GEMINI_API_KEY_FALLBACK
  };
  
  return keyMapping[agentType] || process.env.NEXT_PUBLIC_GEMINI_API_KEY_FALLBACK;
};

// Constants moved outside component to prevent recreation
const FILE_SIZE_LIMIT = 2 * 1024 * 1024; // 2MB
const DEBOUNCE_DELAY = 800;
const MIN_TEXT_LENGTH = 100;
const ACCEPTED_FILE_TYPES = '.txt,.docx,.xlsx';
const API_CONFIG = {
  temperature: 0.7,
  topK: 40,
  topP: 0.95,
  maxOutputTokens: 8192,
};

// Static prompt template - moved outside to prevent recreation
const createAnalysisPrompt = (jd) => `
Analyze this complete job description comprehensively and provide a detailed structured analysis in JSON format:

JOB DESCRIPTION:
${jd}

Please provide deep analysis in this exact JSON structure:
{
  "summary": {
    "title": "extracted job title",
    "level": "seniority level (C-Suite, Director/VP, Manager/Lead, Senior, Mid-level, Junior/Associate)",
    "department": "likely department/function",
    "responsibilities": ["list of 8-10 key responsibilities extracted from entire JD"],
    "skills": {
      "technical": ["technical skills required"],
      "soft": ["soft skills and competencies"],
      "leadership": ["leadership/management skills if applicable"]
    },
    "wordCount": word_count_number,
    "requirements": {
      "education": "education requirements",
      "experience": "experience requirements",
      "certifications": ["any certifications mentioned"]
    }
  },
  "deepAnalysis": {
    "roleClarity": {"score": score_out_of_100, "reasoning": "explanation"},
    "scopeAlignment": {"score": score_out_of_100, "reasoning": "explanation"},
    "growthPotential": {"score": score_out_of_100, "reasoning": "explanation"},
    "workLifeBalance": {"score": score_out_of_100, "reasoning": "explanation"},
    "competitiveAdvantage": {"score": score_out_of_100, "reasoning": "explanation"}
  },
  "metrics": {
    "transactionalLoad": percentage_number,
    "strategicLoad": percentage_number,
    "creativityLoad": percentage_number,
    "complexityScore": score_out_of_100,
    "autonomyLevel": score_out_of_100,
    "collaborationIndex": score_out_of_100,
    "innovationPotential": score_out_of_100
  },
  "marketAnalysis": {
    "salaryRange": {"min": min_salary, "max": max_salary, "currency": "USD"},
    "demandLevel": "High/Medium/Low",
    "industryGrowth": "Growing/Stable/Declining",
    "remoteCompatibility": percentage_number,
    "skillsGap": ["skills that are in high demand but low supply"]
  },
  "flags": [
    {"label": "flag description with emoji", "type": "warning/info/success", "severity": "High/Medium/Low"}
  ],
  "suggestions": [
    {
      "category": "Role Design/Compensation/Team Structure/Process/Technology",
      "action": "action with emoji",
      "description": "detailed actionable description",
      "priority": "High/Medium/Low",
      "timeframe": "Immediate/Short-term/Long-term",
      "estimatedImpact": "impact description"
    }
  ],
  "impact": {
    "fteImpact": "string like +0.5, -0.3, or 0",
    "annualSavings": estimated_savings_number,
    "productivityGains": percentage_number,
    "retentionImpact": "positive/negative/neutral with explanation"
  },
  "accessibility": {
    "inclusionScore": score_out_of_100,
    "biasFlags": ["any problematic language or requirements"],
    "diversityOpportunities": ["suggestions for making role more inclusive"]
  }
}

Analysis Guidelines:
- Read the ENTIRE job description thoroughly
- Transactional load: % of routine, process-driven tasks
- Strategic load: % of decision-making, planning, leadership tasks
- Creativity load: % of innovative, creative, problem-solving work
- Flags: Look for overloaded roles, vague descriptions, level misalignment, unrealistic expectations
- Suggestions: Focus on automation, role restructuring, strategic enhancement, process improvement
- FTE Impact: + means need more people, - means can reduce through efficiency, 0 means optimal
- Market analysis should be realistic based on role level and industry standards
- Accessibility: Check for inclusive language, unnecessary barriers, diverse candidate appeal

Return only valid JSON, no explanatory text.
`;

// Custom hook for file processing
const useFileProcessor = () => {
  const processFile = useCallback(async (file) => {
    if (file.size > FILE_SIZE_LIMIT) {
      throw new Error('File too large! Please use files under 2MB.');
    }

    const fileType = file.type;
    const fileName = file.name.toLowerCase();

    if (fileType === 'text/plain' || fileName.endsWith('.txt')) {
      return new Promise((resolve, reject) => {
        const reader = new FileReader();
        reader.onload = (e) => resolve(e.target.result);
        reader.onerror = reject;
        reader.readAsText(file);
      });
    }
    
    if (fileName.endsWith('.docx')) {
      const arrayBuffer = await file.arrayBuffer();
      const result = await mammoth.extractRawText({ arrayBuffer });
      return result.value;
    }
    
    if (fileName.endsWith('.xlsx')) {
      const arrayBuffer = await file.arrayBuffer();
      const workbook = XLSX.read(arrayBuffer);
      const firstSheet = workbook.Sheets[workbook.SheetNames[0]];
      return XLSX.utils.sheet_to_txt(firstSheet);
    }
    
    if (fileName.endsWith('.pdf')) {
      throw new Error('PDF parsing requires additional server-side processing. Please copy/paste the text content instead.');
    }
    
    // Fallback to text reading
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.onload = (e) => resolve(e.target.result);
      reader.onerror = reject;
      reader.readAsText(file);
    });
  }, []);

  return { processFile };
};

// Custom hook for API operations

const useGeminiAPI = () => {
  const performAnalysis = useCallback(async (jd) => {
    const apiKey = getApiKey('main');
    
    if (!apiKey) {
      throw new Error('Main analysis API key not configured. Please check your environment variables.');
    }
    
    const prompt = createAnalysisPrompt(jd);
    
    const response = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent?key=${apiKey}`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        contents: [{
          parts: [{
            text: prompt
          }]
        }],
        generationConfig: API_CONFIG
      })
    });

    if (!response.ok) {
      throw new Error(`API request failed: ${response.status}`);
    }

    const data = await response.json();
    
    if (!data.candidates?.[0]?.content?.parts?.[0]) {
      console.error('Unexpected API response structure:', data);
      throw new Error('Invalid API response structure');
    }
    
    const text = data.candidates[0].content.parts[0].text;
    console.log('Raw API response:', text);
    
    // Enhanced JSON extraction and cleanup
    let cleanText = text.replace(/```json\s*|\s*```/g, '').trim();
    let jsonMatch = cleanText.match(/\{[\s\S]*\}/);
    
    if (!jsonMatch) {
      console.error('No JSON found in response:', text);
      throw new Error('No valid JSON found in response');
    }
    
    let jsonStr = jsonMatch[0];
    
    // Aggressive JSON cleanup
    jsonStr = jsonStr
      .replace(/,(\s*[}\]])/g, '$1') // Remove trailing commas
      .replace(/,(\s*,)/g, ',') // Remove double commas
      .replace(/\n\s*/g, ' ') // Replace newlines with spaces
      .replace(/\s+/g, ' ') // Collapse multiple spaces
      .replace(/([{,]\s*)(\w+):/g, '$1"$2":') // Quote unquoted keys
      .replace(/:\s*([^",\[\{][^,\}\]]*?)(\s*[,\}\]])/g, ':"$1"$2') // Quote unquoted values
      .replace(/"\s*"/g, '""') // Fix empty quotes
      .replace(/,\s*}/g, '}') // Remove trailing commas before }
      .replace(/,\s*]/g, ']'); // Remove trailing commas before ]
    
    try {
      return JSON.parse(jsonStr);
    } catch (e) {
      console.error('JSON parse error:', e);
      console.error('Failed to parse:', jsonStr.substring(0, 500));
      throw new Error('Failed to parse analysis results: ' + e.message);
    }
  }, []);

  return { performAnalysis };
};

// Memoized drag zone component
const DragZone = React.memo(({ isDragging, onDragOver, onDragLeave, onDrop, onFileSelect }) => (
  <div 
    className={`border-2 border-dashed rounded-lg p-6 text-center transition-colors ${
      isDragging 
        ? 'border-blue-500 bg-blue-50' 
        : 'border-gray-300 hover:border-blue-400'
    }`}
    onDragOver={onDragOver}
    onDragLeave={onDragLeave}
    onDrop={onDrop}
  >
    <Upload className="h-8 w-8 mx-auto mb-2 text-gray-400" />
    <p className="text-sm text-gray-600 mb-2">
      Drag & drop or upload file (.txt, .docx, .xlsx - max 2MB)
    </p>
    <input
      type="file"
      accept={ACCEPTED_FILE_TYPES}
      onChange={onFileSelect}
      className="block mx-auto text-sm text-gray-500 file:mr-4 file:py-2 file:px-4 file:rounded-full file:border-0 file:text-sm file:font-semibold file:bg-blue-50 file:text-blue-700 hover:file:bg-blue-100"
      aria-label="Upload job description file"
    />
  </div>
));

DragZone.displayName = 'DragZone';

// Main component
const JDInput = React.memo(({ onAnalysisStart, onAnalysisComplete, onEnhancementComplete, onProgress }) => {
  const [jobDescription, setJobDescription] = useState('');
  const [isDragging, setIsDragging] = useState(false);
  const debounceTimer = useRef(null);
  const abortController = useRef(null);
  
  const { processFile } = useFileProcessor();
  const { performAnalysis } = useGeminiAPI();

  // Memoized validation
  const isFormValid = useMemo(() => 
    jobDescription.trim().length > 0,
    [jobDescription]
  );

  // Main analysis function
  const handleAnalysis = useCallback(async (jdText = jobDescription) => {
    if (!jdText.trim()) return;
    
    // Cancel any ongoing request
    if (abortController.current) {
      abortController.current.abort();
    }
    abortController.current = new AbortController();
    
    onAnalysisStart();
    
    try {
      // Main analysis
      const result = await performAnalysis(jdText);
      onAnalysisComplete(result);
      
      // Run enhancement agents with progress tracking
      try {
        const enhancedData = await runEnhancementAgents(result, onProgress);
        onEnhancementComplete(enhancedData);
      } catch (enhancementError) {
        console.error('Enhancement failed:', enhancementError);
        onEnhancementComplete(null);
      }
      
    } catch (error) {
      onAnalysisComplete(null);
      onEnhancementComplete(null);
      
      if (error.name === 'AbortError') return; // Request was cancelled
      
      if (error.message.includes('429')) {
        alert('Rate limit exceeded. Please wait a few minutes and try again.');
      } else if (error.message.includes('503')) {
        alert('Gemini API is temporarily unavailable. Please try again in a moment.');
      } else if (error.message.includes('API key not configured')) {
        alert('API configuration error. Please check your environment variables.');
      } else {
        alert('Analysis failed: ' + error.message);
      }
      console.error('Analysis error:', error);
    }
  }, [jobDescription, performAnalysis, onAnalysisStart, onAnalysisComplete, onEnhancementComplete, onProgress]);

  // File upload handler
  const handleFileUpload = useCallback(async (event) => {
    const file = event.target.files[0];
    if (!file) return;

    try {
      const content = await processFile(file);
      setJobDescription(content);
      // Auto-analyze after file upload
      handleAnalysis(content);
    } catch (error) {
      alert('Error reading file: ' + error.message + '. Please try copying and pasting the text instead.');
    }
  }, [processFile, handleAnalysis]);

  // Optimized debounced analysis
  const debouncedAnalyze = useCallback((text) => {
    if (debounceTimer.current) {
      clearTimeout(debounceTimer.current);
    }
    
    debounceTimer.current = setTimeout(() => {
      if (text.trim()) {
        handleAnalysis(text);
      }
    }, DEBOUNCE_DELAY);
  }, [handleAnalysis]);

  // Memoized drag handlers
  const handleDragOver = useCallback((e) => {
    e.preventDefault();
    setIsDragging(true);
  }, []);

  const handleDragLeave = useCallback((e) => {
    e.preventDefault();
    setIsDragging(false);
  }, []);

  const handleDrop = useCallback((e) => {
    e.preventDefault();
    setIsDragging(false);
    const files = e.dataTransfer.files;
    if (files.length > 0) {
      handleFileUpload({ target: { files } });
    }
  }, [handleFileUpload]);

  // Auto-analysis effect
  useEffect(() => {
    if (jobDescription.length > MIN_TEXT_LENGTH) {
      debouncedAnalyze(jobDescription);
    }
  }, [jobDescription, debouncedAnalyze]);

  // Cleanup effect
  useEffect(() => {
    return () => {
      if (debounceTimer.current) {
        clearTimeout(debounceTimer.current);
      }
      if (abortController.current) {
        abortController.current.abort();
      }
    };
  }, []);

  // Memoized input handlers
  const handleJobDescriptionChange = useCallback((e) => {
    setJobDescription(e.target.value);
  }, []);

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <FileText className="h-5 w-5 text-blue-600" />
          Job Description Input
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        {/* File Upload with Drag & Drop */}
        <DragZone
          isDragging={isDragging}
          onDragOver={handleDragOver}
          onDragLeave={handleDragLeave}
          onDrop={handleDrop}
          onFileSelect={handleFileUpload}
        />

        {/* Text Input */}
        <div className="space-y-2">
          <label className="text-sm font-medium text-gray-700">
            Or paste complete job description (auto-analyzes after typing)
          </label>
          <Textarea
            placeholder="Paste the complete job description here... (Analysis will start automatically)"
            className="min-h-[200px] border-gray-300"
            value={jobDescription}
            onChange={handleJobDescriptionChange}
            aria-label="Job description text input"
          />
        </div>

        <div className="flex gap-2">
          <Button 
            onClick={() => handleAnalysis()} 
            disabled={!isFormValid}
            className="flex-1 bg-gradient-to-r from-blue-600 to-purple-600 hover:from-blue-700 hover:to-purple-700"
          >
            <Brain className="mr-2 h-4 w-4" />
            Analyze Job Description
          </Button>
        </div>
      </CardContent>
    </Card>
  );
});

JDInput.displayName = 'JDInput';

export default JDInput;

// components/single-jd/QuickStats.jsx
'use client'
import React from 'react';
import { Card, CardContent } from '@/components/ui/card';
import { 
  TrendingUp, Target, Zap, BarChart3, DollarSign, Users
} from 'lucide-react';

const QuickStats = ({ analysis }) => {
  if (!analysis) return null;

  const stats = [
    {
      icon: TrendingUp,
      value: `${analysis.metrics.transactionalLoad}%`,
      label: 'Transactional',
      color: 'text-blue-600'
    },
    {
      icon: Target,
      value: `${analysis.metrics.strategicLoad}%`,
      label: 'Strategic',
      color: 'text-purple-600'
    },
    {
      icon: Zap,
      value: `${analysis.metrics.creativityLoad}%`,
      label: 'Creative',
      color: 'text-orange-600'
    },
    {
      icon: BarChart3,
      value: analysis.metrics.complexityScore,
      label: 'Complexity',
      color: 'text-indigo-600'
    },
    {
      icon: DollarSign,
      value: `${Math.round(analysis.impact.annualSavings/1000)}K`,
      label: 'Potential Impact',
      color: 'text-green-600'
    },
    {
      icon: Users,
      value: analysis.impact.fteImpact,
      label: 'FTE Impact',
      color: 'text-teal-600'
    }
  ];

  return (
    <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-4">
      {stats.map((stat, index) => (
        <Card key={index} className="text-center">
          <CardContent className="pt-4">
            <stat.icon className={`h-6 w-6 mx-auto mb-2 ${stat.color}`} />
            <div className="text-lg font-bold">{stat.value}</div>
            <div className="text-xs text-gray-600">{stat.label}</div>
          </CardContent>
        </Card>
      ))}
    </div>
  );
};

export default QuickStats;