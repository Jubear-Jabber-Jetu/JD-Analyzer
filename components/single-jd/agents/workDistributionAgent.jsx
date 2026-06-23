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
    const response = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent?key=AIzaSyCBz6gcTqhZjs4ls6YQEc7ibmz1oZXZa4g`, {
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