// utils/optimizedAnalyzer.js - Performance optimized analyzer
import { getApiKey } from '../config/apiKeys';
import { getCachedPrompt } from './promptCache';

export class OptimizedAnalyzer {
  constructor(onStreamUpdate) {
    this.onStreamUpdate = onStreamUpdate;
    this.abortController = new AbortController();
    this.stepProgress = 0;
    this.cache = new Map();
  }

  async analyzeJobDescription(jobDescription) {
    try {
      // Reset state
      this.stepProgress = 0;
      this.abortController = new AbortController();

      // Step 1: Main Analysis (highest priority)
      const mainAnalysis = await this.runStep('main', () => 
        this.performMainAnalysis(jobDescription)
      );

      // Steps 2-6: Run efficiently with minimal delays
      const enhancementSteps = [
        ['workDistribution', () => this.performWorkDistribution(mainAnalysis)],
        ['scoreJustification', () => this.performScoreJustification(mainAnalysis)],
        ['bangladeshMarket', () => this.performMarketAnalysis(mainAnalysis)],
        ['accessibilityDetails', () => this.performAccessibilityAnalysis(mainAnalysis)],
        ['roleOptimization', () => this.performOptimizationAnalysis(mainAnalysis)]
      ];

      const results = { main: mainAnalysis };
      
      for (const [stepName, stepFn] of enhancementSteps) {
        if (this.abortController.signal.aborted) break;
        results[stepName] = await this.runStep(stepName, stepFn);
      }

      // Final result
      const finalResult = this.compileFinalResult(results);
      await this.updateProgress('compilation', 'completed', finalResult);
      
      return finalResult;

    } catch (error) {
      await this.updateProgress('error', 'failed', { error: error.message });
      throw error;
    }
  }

  async runStep(stepName, stepFunction) {
    if (this.abortController.signal.aborted) {
      throw new Error('Analysis cancelled');
    }

    await this.updateProgress(stepName, 'running');
    
    try {
      const result = await stepFunction();
      await this.updateProgress(stepName, 'completed', result);
      return result;
    } catch (error) {
      console.warn(`${stepName} failed:`, error.message);
      const fallback = this.getFallbackData(stepName);
      await this.updateProgress(stepName, 'failed', fallback);
      return fallback;
    }
  }

  async updateProgress(stepName, status, data = null) {
    this.stepProgress++;
    const progress = Math.min((this.stepProgress / 7) * 100, 100);
    
    this.onStreamUpdate({
      step: stepName,
      status,
      data,
      progress,
      timestamp: Date.now()
    });

    // Minimal delay for UI updates
    await new Promise(resolve => setTimeout(resolve, 50));
  }

  async performMainAnalysis(jobDescription) {
    const cacheKey = `main_${jobDescription.substring(0, 100)}`;
    if (this.cache.has(cacheKey)) {
      return this.cache.get(cacheKey);
    }

    const prompt = `Analyze this job description in JSON format:

${jobDescription.substring(0, 2000)}

Return:
{
  "summary": {"title": "title", "level": "level", "department": "dept", "responsibilities": ["resp1", "resp2"], "skills": {"technical": [], "soft": []}},
  "deepAnalysis": {"roleClarity": {"score": 0, "reasoning": "brief"}, "scopeAlignment": {"score": 0, "reasoning": "brief"}, "growthPotential": {"score": 0, "reasoning": "brief"}, "workLifeBalance": {"score": 0, "reasoning": "brief"}, "competitiveAdvantage": {"score": 0, "reasoning": "brief"}},
  "metrics": {"transactionalLoad": 0, "strategicLoad": 0, "creativityLoad": 0, "complexityScore": 0, "autonomyLevel": 0, "collaborationIndex": 0},
  "flags": [], "suggestions": [], "impact": {"fteImpact": "0", "annualSavings": 0, "productivityGains": 0, "retentionImpact": "neutral"},
  "accessibility": {"inclusionScore": 0, "biasFlags": [], "diversityOpportunities": []}
}`;

    const result = await this.callAPI(prompt, getApiKey('main'));
    this.cache.set(cacheKey, result);
    return result;
  }

  async performWorkDistribution(analysis) {
    const prompt = getCachedPrompt('workDistribution', {
      title: analysis.summary.title,
      transactional: analysis.metrics.transactionalLoad,
      strategic: analysis.metrics.strategicLoad,
      creative: analysis.metrics.creativityLoad
    });

    return this.callAPI(prompt, getApiKey('workDistribution'));
  }

  async performScoreJustification(analysis) {
    const prompt = getCachedPrompt('scoreJustification', {
      title: analysis.summary.title,
      scores: analysis.deepAnalysis
    });

    return this.callAPI(prompt, getApiKey('scoreJustification'));
  }

  async performMarketAnalysis(analysis) {
    const prompt = getCachedPrompt('bangladeshMarket', {
      title: analysis.summary.title,
      level: analysis.summary.level
    });

    return this.callAPI(prompt, getApiKey('bangladeshMarket'));
  }

  async performAccessibilityAnalysis(analysis) {
    const prompt = getCachedPrompt('accessibility', {
      title: analysis.summary.title,
      score: analysis.accessibility.inclusionScore
    });

    return this.callAPI(prompt, getApiKey('accessibilityDetails'));
  }

  async performOptimizationAnalysis(analysis) {
    const prompt = getCachedPrompt('roleOptimization', {
      title: analysis.summary.title
    });

    return this.callAPI(prompt, getApiKey('roleOptimization'));
  }

  async callAPI(prompt, apiKey) {
    if (!apiKey) {
      throw new Error('API key not available');
    }

    const response = await fetch(
      `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent?key=${apiKey}`,
      {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          contents: [{ parts: [{ text: prompt }] }],
          generationConfig: { 
            temperature: 0.3, // Lower for consistency
            maxOutputTokens: 1024 // Reduced for cost
          }
        }),
        signal: this.abortController.signal
      }
    );

    if (!response.ok) {
      throw new Error(`API failed: ${response.status}`);
    }

    const data = await response.json();
    const text = data.candidates?.[0]?.content?.parts?.[0]?.text;
    
    if (!text) {
      throw new Error('Invalid API response');
    }

    return this.parseJSON(text);
  }

  parseJSON(text) {
    try {
      const cleanText = text.replace(/```json\s*|\s*```/g, '').trim();
      const jsonMatch = cleanText.match(/\{[\s\S]*\}/);
      
      if (!jsonMatch) {
        throw new Error('No JSON found');
      }
      
      return JSON.parse(jsonMatch[0]);
    } catch (error) {
      throw new Error('JSON parse failed');
    }
  }

  compileFinalResult(results) {
    return {
      analysis: results.main,
      enhancedData: {
        workDistribution: results.workDistribution,
        scoreDetails: results.scoreJustification,
        detailedJustifications: results.scoreJustification?.detailedJustifications,
        bangladeshMarket: results.bangladeshMarket,
        accessibilityDetails: results.accessibilityDetails,
        roleOptimization: results.roleOptimization
      }
    };
  }

  getFallbackData(stepName) {
    const fallbacks = {
      workDistribution: { transactionalExplanation: "Analysis not available" },
      scoreJustification: { detailedJustifications: {} },
      bangladeshMarket: { salaryRange: { min: null, max: null } },
      accessibilityDetails: { inclusionAnalysis: {} },
      roleOptimization: { insights: ["Analysis not available"] }
    };
    
    return fallbacks[stepName] || {};
  }

  cancel() {
    this.abortController.abort();
  }
}