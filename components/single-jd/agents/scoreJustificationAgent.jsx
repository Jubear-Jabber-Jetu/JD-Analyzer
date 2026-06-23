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
    const response = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent?key=AIzaSyDGuiSGMQxawG0N-BUa51-HLyfJ2Y6sAJs`, {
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