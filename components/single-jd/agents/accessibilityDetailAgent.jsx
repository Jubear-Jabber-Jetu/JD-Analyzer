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
    const response = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent?key=AIzaSyBslYugqGwDB2EKAIqi-r8NEQdvkwppZKw`, {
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