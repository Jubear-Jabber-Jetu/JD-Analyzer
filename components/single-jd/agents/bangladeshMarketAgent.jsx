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
      `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent?key=AIzaSyBslYugqGwDB2EKAIqi-r8NEQdvkwppZKw`, 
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