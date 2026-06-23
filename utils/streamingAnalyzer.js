// utils/streamingAnalyzer.js
import { getApiKey } from '../config/apiKeys';

export class SequentialAnalyzer {
  constructor(onStreamUpdate) {
    this.onStreamUpdate = onStreamUpdate;
    this.currentStep = 0;
    this.totalSteps = 6;
  }

  async analyzeJobDescription(jobDescription) {
    try {
      // Step 1: Main Analysis
      await this.updateStep('main', 'Starting main analysis...');
      const mainAnalysis = await this.performMainAnalysis(jobDescription);
      await this.updateStep('main', 'completed', mainAnalysis);

      // Step 2: Work Distribution Analysis
      await this.updateStep('workDistribution', 'Analyzing work distribution...');
      const workDistribution = await this.performWorkDistributionAnalysis(mainAnalysis);
      await this.updateStep('workDistribution', 'completed', workDistribution);

      // Step 3: Score Justification
      await this.updateStep('scoreJustification', 'Generating score justifications...');
      const scoreDetails = await this.performScoreJustificationAnalysis(mainAnalysis);
      await this.updateStep('scoreJustification', 'completed', scoreDetails);

      // Step 4: Bangladesh Market Analysis
      await this.updateStep('bangladeshMarket', 'Analyzing Bangladesh market data...');
      const marketData = await this.performBangladeshMarketAnalysis(mainAnalysis);
      await this.updateStep('bangladeshMarket', 'completed', marketData);

      // Step 5: Accessibility Analysis
      await this.updateStep('accessibilityDetails', 'Evaluating accessibility & inclusion...');
      const accessibilityData = await this.performAccessibilityAnalysis(mainAnalysis);
      await this.updateStep('accessibilityDetails', 'completed', accessibilityData);

      // Step 6: Role Optimization
      await this.updateStep('roleOptimization', 'Generating optimization insights...');
      const optimizationData = await this.performRoleOptimizationAnalysis(mainAnalysis);
      await this.updateStep('roleOptimization', 'completed', optimizationData);

      // Final compilation
      await this.updateStep('compilation', 'Finalizing analysis...');
      const finalResult = {
        analysis: mainAnalysis,
        enhancedData: {
          workDistribution,
          scoreDetails,
          detailedJustifications: scoreDetails?.detailedJustifications,
          bangladeshMarket: marketData,
          accessibilityDetails: accessibilityData,
          roleOptimization: optimizationData,
          flagDetails: scoreDetails?.flagDetails,
          additionalInsights: optimizationData?.insights,
          skillsAnalysis: marketData?.skillsAnalysis
        }
      };
      
      await this.updateStep('compilation', 'completed', finalResult);
      return finalResult;
      
    } catch (error) {
      await this.updateStep('error', 'failed', { error: error.message });
      throw error;
    }
  }

  async updateStep(stepName, status, data = null) {
    this.currentStep++;
    const progress = Math.min((this.currentStep / this.totalSteps) * 100, 100);
    
    this.onStreamUpdate({
      step: stepName,
      status,
      data,
      progress,
      timestamp: new Date().toISOString()
    });

    await new Promise(resolve => setTimeout(resolve, 100));
  }

  async performMainAnalysis(jobDescription) {
    const prompt = this.createMainAnalysisPrompt(jobDescription);
    const apiKey = getApiKey('main');
    
    if (!apiKey) {
      throw new Error('Main analysis API key not configured');
    }

    const response = await fetch(
      `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent?key=${apiKey}`,
      {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          contents: [{ parts: [{ text: prompt }] }],
          generationConfig: { 
            temperature: 0.7, 
            maxOutputTokens: 8192 
          }
        })
      }
    );

    if (!response.ok) {
      throw new Error(`Main analysis failed: ${response.status}`);
    }

    const data = await response.json();
    const text = data.candidates?.[0]?.content?.parts?.[0]?.text;
    
    if (!text) {
      throw new Error('Invalid API response structure');
    }

    return this.parseJsonResponse(text, 'main analysis');
  }

  async performWorkDistributionAnalysis(analysis) {
    const prompt = `
    Explain the work distribution percentages for this role:
    
    Role: ${analysis.summary.title}
    Transactional: ${analysis.metrics.transactionalLoad}%
    Strategic: ${analysis.metrics.strategicLoad}%
    Creative: ${analysis.metrics.creativityLoad}%
    
    Return JSON:
    {
      "transactionalExplanation": "Detailed explanation of ${analysis.metrics.transactionalLoad}% transactional work",
      "strategicExplanation": "Detailed explanation of ${analysis.metrics.strategicLoad}% strategic work", 
      "creativeExplanation": "Detailed explanation of ${analysis.metrics.creativityLoad}% creative work",
      "autonomyLevelExplanation": "Explanation of autonomy level ${analysis.metrics.autonomyLevel}",
      "collaborationIndexExplanation": "Explanation of collaboration index ${analysis.metrics.collaborationIndex}"
    }`;

    return this.callGeminiAPI(prompt, getApiKey('workDistribution'), 'work distribution');
  }

  async performScoreJustificationAnalysis(analysis) {
    const prompt = `
    Provide detailed justifications for these analysis scores:
    
    Role: ${analysis.summary.title}
    Role Clarity: ${analysis.deepAnalysis.roleClarity.score}/100
    Scope Alignment: ${analysis.deepAnalysis.scopeAlignment.score}/100
    Growth Potential: ${analysis.deepAnalysis.growthPotential.score}/100
    Work Life Balance: ${analysis.deepAnalysis.workLifeBalance.score}/100
    Competitive Advantage: ${analysis.deepAnalysis.competitiveAdvantage.score}/100
    
    Return JSON:
    {
      "detailedJustifications": {
        "roleClarity": {
          "analysis": "Why this score was given",
          "strengths": ["specific strengths"],
          "improvements": ["areas for improvement"],
          "impact": "impact explanation"
        },
        "scopeAlignment": { "analysis": "...", "strengths": [], "improvements": [], "impact": "..." },
        "growthPotential": { "analysis": "...", "strengths": [], "improvements": [], "impact": "..." },
        "workLifeBalance": { "analysis": "...", "strengths": [], "improvements": [], "impact": "..." },
        "competitiveAdvantage": { "analysis": "...", "strengths": [], "improvements": [], "impact": "..." },
        "autonomyLevel": { "analysis": "...", "factors": [], "impact": "..." },
        "collaborationIndex": { "analysis": "...", "factors": [], "impact": "..." }
      },
      "flagDetails": [${analysis.flags.map(() => '{"explanation": "flag details", "recommendations": []}').join(',')}]
    }`;

    return this.callGeminiAPI(prompt, getApiKey('scoreJustification'), 'score justification');
  }

  async performBangladeshMarketAnalysis(analysis) {
    const prompt = `
    Analyze this role for Bangladesh job market (be honest about data limitations):
    
    Role: ${analysis.summary.title}
    Level: ${analysis.summary.level}
    Skills: ${analysis.summary.skills.technical.join(', ')}
    
    Return JSON:
    {
      "salaryRange": {
        "min": null,
        "max": null,
        "currency": "BDT",
        "dataAvailability": "Limited",
        "source": "Brief explanation of data availability",
        "confidence": "low"
      },
      "context": {
        "overview": "Bangladesh job market overview for this role",
        "opportunities": ["actual opportunities"],
        "challenges": ["real challenges"],
        "industryTrends": "current trends"
      },
      "skillsAnalysis": {
        "trends": "skills trends in Bangladesh",
        "recommendations": ["hiring recommendations"],
        "localSkillsGap": ["scarce skills in Bangladesh"]
      }
    }`;

    return this.callGeminiAPI(prompt, getApiKey('bangladeshMarket'), 'Bangladesh market');
  }

  async performAccessibilityAnalysis(analysis) {
    const prompt = `
    Analyze accessibility and inclusion for this role:
    
    Role: ${analysis.summary.title}
    Inclusion Score: ${analysis.accessibility.inclusionScore}/100
    Bias Flags: ${JSON.stringify(analysis.accessibility.biasFlags)}
    
    Return JSON:
    {
      "inclusionAnalysis": {
        "scoreBreakdown": "detailed explanation of inclusion score",
        "languageAssessment": "assessment of inclusive language",
        "requirementAccessibility": "analysis of requirement accessibility",
        "diversityBarriers": ["barriers to diversity"],
        "inclusionStrengths": ["inclusion strengths"]
      },
      "biasDetection": {
        "explicitBias": ["explicit bias found"],
        "implicitBias": ["subtle bias indicators"],
        "genderNeutral": "gender-neutral language assessment",
        "educationBias": "education requirement bias analysis"
      },
      "improvementRecommendations": {
        "languageChanges": ["specific language improvements"],
        "requirementAdjustments": ["requirement modifications"],
        "outreachStrategies": ["diverse candidate strategies"]
      },
      "bangladeshContext": {
        "culturalConsiderations": "Bangladesh cultural factors",
        "diversityOpportunities": ["diversity opportunities"],
        "localInclusionPractices": ["inclusion practices for Bangladesh"]
      }
    }`;

    return this.callGeminiAPI(prompt, getApiKey('accessibilityDetails'), 'accessibility');
  }

  async performRoleOptimizationAnalysis(analysis) {
    const prompt = `
    Generate optimization insights for this role:
    
    Role: ${analysis.summary.title}
    Suggestions: ${JSON.stringify(analysis.suggestions)}
    
    Return JSON:
    {
      "insights": [
        "Strategic insight about role optimization",
        "Process improvement opportunity",
        "Technology recommendation",
        "Team structure optimization"
      ],
      "automationOpportunities": [
        "Tasks that could be automated",
        "Tools to reduce manual work"
      ],
      "skillDevelopment": [
        "Key skills to develop",
        "Training recommendations"
      ]
    }`;

    return this.callGeminiAPI(prompt, getApiKey('roleOptimization'), 'role optimization');
  }

  async callGeminiAPI(prompt, apiKey, stepName) {
    if (!apiKey) {
      console.warn(`No API key for ${stepName}, using fallback data`);
      return this.getFallbackData(stepName);
    }

    try {
      const response = await fetch(
        `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent?key=${apiKey}`,
        {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            contents: [{ parts: [{ text: prompt }] }],
            generationConfig: { 
              temperature: 0.7, 
              maxOutputTokens: 2048 
            }
          })
        }
      );

      if (!response.ok) {
        throw new Error(`${stepName} API failed: ${response.status}`);
      }

      const data = await response.json();
      const text = data.candidates?.[0]?.content?.parts?.[0]?.text;
      
      if (!text) {
        throw new Error(`Invalid response from ${stepName} API`);
      }

      return this.parseJsonResponse(text, stepName);
      
    } catch (error) {
      console.warn(`${stepName} failed:`, error.message);
      return this.getFallbackData(stepName);
    }
  }

  parseJsonResponse(text, source) {
    try {
      let cleanText = text.replace(/```json\s*|\s*```/g, '').trim();
      let jsonMatch = cleanText.match(/\{[\s\S]*\}/);
      
      if (!jsonMatch) {
        throw new Error(`No JSON found in ${source} response`);
      }
      
      let jsonStr = jsonMatch[0]
        .replace(/,(\s*[}\]])/g, '$1')
        .replace(/([{,]\s*)(\w+):/g, '$1"$2":');
      
      return JSON.parse(jsonStr);
    } catch (error) {
      console.error(`JSON parse failed for ${source}:`, error);
      return this.getFallbackData(source);
    }
  }

  getFallbackData(stepName) {
    const fallbacks = {
      'work distribution': {
        transactionalExplanation: "Work distribution analysis not available",
        strategicExplanation: "Work distribution analysis not available", 
        creativeExplanation: "Work distribution analysis not available"
      },
      'score justification': {
        detailedJustifications: {
          roleClarity: { analysis: "Score analysis not available" }
        },
        flagDetails: []
      },
      'Bangladesh market': {
        salaryRange: { 
          min: null, 
          max: null, 
          dataAvailability: "Not Available",
          source: "Analysis failed" 
        },
        context: { overview: "Market analysis not available" },
        skillsAnalysis: { trends: "Analysis not available" }
      },
      'accessibility': {
        inclusionAnalysis: { scoreBreakdown: "Analysis not available" },
        biasDetection: {},
        improvementRecommendations: {},
        bangladeshContext: {}
      },
      'role optimization': {
        insights: ["Analysis not available"],
        automationOpportunities: [],
        skillDevelopment: []
      }
    };
    
    return fallbacks[stepName] || {};
  }

  createMainAnalysisPrompt(jd) {
    return `
    Analyze this job description and provide structured analysis in JSON format:

    JOB DESCRIPTION:
    ${jd}

    Return analysis in this exact JSON structure:
    {
      "summary": {
        "title": "job title",
        "level": "seniority level",
        "department": "department/function", 
        "responsibilities": ["key responsibilities"],
        "skills": {
          "technical": ["technical skills"],
          "soft": ["soft skills"],
          "leadership": ["leadership skills"]
        },
        "wordCount": word_count,
        "requirements": {
          "education": "education requirements",
          "experience": "experience requirements", 
          "certifications": ["certifications"]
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
        "transactionalLoad": percentage,
        "strategicLoad": percentage,
        "creativityLoad": percentage,
        "complexityScore": score_out_of_100,
        "autonomyLevel": score_out_of_100,
        "collaborationIndex": score_out_of_100,
        "innovationPotential": score_out_of_100
      },
      "marketAnalysis": {
        "salaryRange": {"min": min_salary, "max": max_salary, "currency": "USD"},
        "demandLevel": "High/Medium/Low",
        "industryGrowth": "Growing/Stable/Declining",
        "remoteCompatibility": percentage,
        "skillsGap": ["skills in demand"]
      },
      "flags": [
        {"label": "flag description", "type": "warning/info", "severity": "High/Medium/Low"}
      ],
      "suggestions": [
        {
          "category": "category",
          "action": "action",
          "description": "description",
          "priority": "High/Medium/Low",
          "timeframe": "timeframe",
          "estimatedImpact": "impact"
        }
      ],
      "impact": {
        "fteImpact": "string",
        "annualSavings": number,
        "productivityGains": percentage,
        "retentionImpact": "description"
      },
      "accessibility": {
        "inclusionScore": score_out_of_100,
        "biasFlags": ["bias indicators"],
        "diversityOpportunities": ["diversity suggestions"]
      }
    }

    Return only valid JSON.`;
  }
}