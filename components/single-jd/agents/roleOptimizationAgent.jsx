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
    const response = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent?key=AIzaSyDWgR-wG4TOzs-EUqAJFdKDIbuDO1jKlSE`, {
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