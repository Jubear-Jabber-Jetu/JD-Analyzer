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
    const response = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent?key=AIzaSyDWgR-wG4TOzs-EUqAJFdKDIbuDO1jKlSE`, {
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