// utils/promptCache.js - Cached prompts for cost optimization
const PROMPT_CACHE = new Map();

export const getCachedPrompt = (templateName, variables) => {
  const cacheKey = `${templateName}_${JSON.stringify(variables)}`;
  
  if (PROMPT_CACHE.has(cacheKey)) {
    return PROMPT_CACHE.get(cacheKey);
  }

  const prompt = generatePrompt(templateName, variables);
  PROMPT_CACHE.set(cacheKey, prompt);
  
  // Clear cache if it gets too large
  if (PROMPT_CACHE.size > 100) {
    const firstKey = PROMPT_CACHE.keys().next().value;
    PROMPT_CACHE.delete(firstKey);
  }
  
  return prompt;
};

const generatePrompt = (templateName, variables) => {
  const templates = {
    workDistribution: `Role: ${variables.title}
Transactional: ${variables.transactional}%
Strategic: ${variables.strategic}%
Creative: ${variables.creative}%

JSON:
{
  "transactionalExplanation": "Brief explanation",
  "strategicExplanation": "Brief explanation",
  "creativeExplanation": "Brief explanation"
}`,

    scoreJustification: `Role: ${variables.title}
Scores: ${Object.entries(variables.scores).map(([k,v]) => `${k}:${v}`).join(', ')}

JSON:
{
  "detailedJustifications": {
    ${Object.keys(variables.scores).map(key => `"${key}": {"analysis": "brief", "impact": "brief"}`).join(',')}
  }
}`,

    bangladeshMarket: `Role: ${variables.title}, Level: ${variables.level}

JSON:
{
  "salaryRange": {"min": null, "max": null, "dataAvailability": "Limited"},
  "context": {"overview": "brief overview"},
  "skillsAnalysis": {"trends": "brief trends"}
}`,

    accessibility: `Role: ${variables.title}, Score: ${variables.score}

JSON:
{
  "inclusionAnalysis": {"scoreBreakdown": "brief explanation"},
  "biasDetection": {"genderNeutral": "brief assessment"},
  "improvementRecommendations": {"languageChanges": ["brief suggestions"]}
}`,

    roleOptimization: `Role: ${variables.title}

JSON:
{
  "insights": ["brief insight 1", "brief insight 2"],
  "automationOpportunities": ["brief opportunity 1"],
  "skillDevelopment": ["brief skill 1"]
}`
  };

  return templates[templateName] || '';
};

