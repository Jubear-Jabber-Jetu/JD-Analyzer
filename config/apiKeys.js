// config/optimizedApiKeys.js
const keyCache = new Map();

export const getApiKey = (agentType) => {
  if (keyCache.has(agentType)) {
    return keyCache.get(agentType);
  }

  const keyMapping = {
    'main': process.env.NEXT_PUBLIC_GEMINI_API_KEY_MAIN_ANALYSIS,
    'workDistribution': process.env.NEXT_PUBLIC_GEMINI_API_KEY_CORE_ENHANCEMENT,
    'scoreJustification': process.env.NEXT_PUBLIC_GEMINI_API_KEY_CORE_ENHANCEMENT,
    'bangladeshMarket': process.env.NEXT_PUBLIC_GEMINI_API_KEY_BANGLADESH_MARKET,
    'accessibilityDetails': process.env.NEXT_PUBLIC_GEMINI_API_KEY_ACCESSIBILITY_OPTIMIZATION,
    'roleOptimization': process.env.NEXT_PUBLIC_GEMINI_API_KEY_ACCESSIBILITY_OPTIMIZATION,
    'fallback': process.env.NEXT_PUBLIC_GEMINI_API_KEY_FALLBACK
  };
  
  const key = keyMapping[agentType] || process.env.NEXT_PUBLIC_GEMINI_API_KEY_FALLBACK;
  keyCache.set(agentType, key);
  return key;
};