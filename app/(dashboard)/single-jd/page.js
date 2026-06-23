'use client'
import React, { useState, useCallback, useEffect, useRef, useMemo } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';
import { Progress } from '@/components/ui/progress';
import { Badge } from '@/components/ui/badge';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { 
  Upload, FileText, RefreshCw, Users, DollarSign, TrendingUp, AlertTriangle, 
  CheckCircle, Download, Copy, Brain, Target, Zap, Clock, BarChart3, 
  MessageSquare, Shield, Globe, Info, MapPin, Lightbulb, CheckCheck
} from 'lucide-react';
import * as mammoth from 'mammoth';
import * as XLSX from 'xlsx';

// API Configuration
const API_KEYS = {
  main: 'AIzaSyDGuiSGMQxawG0N-BUa51-HLyfJ2Y6sAJs',
  coreEnhancement: 'AIzaSyCBz6gcTqhZjs4ls6YQEc7ibmz1oZXZa4g',
  bangladeshMarket: 'AIzaSyBslYugqGwDB2EKAIqi-r8NEQdvkwppZKw',
  accessibilityOptimization: 'AIzaSyDWgR-wG4TOzs-EUqAJFdKDIbuDO1jKlSE',
  roleOptimizationApi: 'AIzaSyBslYugqGwDB2EKAIqi-r8NEQdvkwppZKw'
};

const API_CONFIG = {
  temperature: 0.7,
  topK: 40,
  topP: 0.95,
  maxOutputTokens: 8192,
};

// Analysis States
const ANALYSIS_STATES = {
  IDLE: 'idle',
  MAIN_ANALYSIS: 'main_analysis',
  WORK_DISTRIBUTION: 'work_distribution',
  SCORE_JUSTIFICATION: 'score_justification',
  BANGLADESH_MARKET: 'bangladesh_market',
  ACCESSIBILITY_DETAILS: 'accessibility_details',
  ROLE_OPTIMIZATION: 'role_optimization',
  COMPLETE: 'complete',
  ERROR: 'error'
};

// Sequential Agent Runner
class SequentialAgentRunner {
  constructor(onStateChange, onAgentComplete) {
    this.onStateChange = onStateChange;
    this.onAgentComplete = onAgentComplete;
    this.abortController = new AbortController();
  }

  async callGeminiAPI(prompt, apiKey, signal) {
    const response = await fetch(
      `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent?key=${apiKey}`,
      {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          contents: [{ parts: [{ text: prompt }] }],
          generationConfig: { ...API_CONFIG, maxOutputTokens: 2048 }
        }),
        signal
      }
    );

    if (!response.ok) {
      throw new Error(`API request failed: ${response.status}`);
    }

    const data = await response.json();
    if (!data.candidates?.[0]?.content?.parts?.[0]?.text) {
      throw new Error('Invalid API response structure');
    }

    return data.candidates[0].content.parts[0].text;
  }

  parseJSON(text) {
    let cleanText = text.replace(/```json\s*|\s*```/g, '').trim();
    let jsonMatch = cleanText.match(/\{[\s\S]*\}/);
    
    if (!jsonMatch) {
      throw new Error('No JSON found in response');
    }
    
    let jsonStr = jsonMatch[0]
      .replace(/,(\s*[}\]])/g, '$1')
      .replace(/\n\s*/g, ' ')
      .replace(/\s+/g, ' ')
      .replace(/([{,]\s*)(\w+):/g, '$1"$2":');
    
    return JSON.parse(jsonStr);
  }

  async runWorkDistributionAgent(analysis, apiKey) {
    // --- Setup & State Management ---
    const MODEL_NAME = 'gemini-1.5-flash';
    const FALLBACK_RESPONSE = {
      transactionalExplanation: "Work distribution analysis not available - transactional work explanation could not be generated.",
      strategicExplanation: "Work distribution analysis not available - strategic work explanation could not be generated.",
      creativeExplanation: "Work distribution analysis not available - creative work explanation could not be generated.",
      autonomyLevelExplanation: "Work distribution analysis not available - autonomy level explanation could not be generated.",
      collaborationIndexExplanation: "Work distribution analysis not available - collaboration index explanation could not be generated."
    };
    const REQUIRED_FIELDS = Object.keys(FALLBACK_RESPONSE);

    this.onStateChange(ANALYSIS_STATES.WORK_DISTRIBUTION);

    const key = apiKey || API_KEYS.coreEnhancement;

    // --- Input Validation ---
    if (!key) {
      console.error('Work distribution agent failed: API key is missing.');
      this.onAgentComplete('workDistribution', FALLBACK_RESPONSE);
      return FALLBACK_RESPONSE;
    }

    // --- Prompt Engineering ---
    const prompt = `
    Based on the following job analysis data, provide detailed, practical explanations for the work distribution percentages.

    Role: ${analysis.summary.title}
    Transactional Work: ${analysis.metrics.transactionalLoad}%
    Strategic Work: ${analysis.metrics.strategicLoad}%
    Creative Work: ${analysis.metrics.creativityLoad}%
    Autonomy Level: ${analysis.metrics.autonomyLevel}
    Collaboration Index: ${analysis.metrics.collaborationIndex}

    Core Responsibilities: ${analysis.summary.responsibilities.join(', ')}

    Provide your response in the following JSON format. Strictly adhere to this format. Do not include any text, notes, or markdown formatting like \`\`\`json before or after the JSON object.

    {
      "transactionalExplanation": "Explain what the ${analysis.metrics.transactionalLoad}% transactional work specifically involves for this role, referencing the responsibilities. Describe the routine tasks and processes.",
      "strategicExplanation": "Explain what the ${analysis.metrics.strategicLoad}% strategic work entails. Focus on long-term planning, decision-making authority, and impact on business goals.",
      "creativeExplanation": "Explain what the ${analysis.metrics.creativityLoad}% creative work means in this context. Detail the requirements for innovation, problem-solving, and developing new ideas or approaches.",
      "autonomyLevelExplanation": "Explain why the autonomy level is rated as '${analysis.metrics.autonomyLevel}'. Describe the level of independence, decision-making power, and supervision expected.",
      "collaborationIndexExplanation": "Explain why the collaboration index is rated as '${analysis.metrics.collaborationIndex}'. Detail the necessary teamwork, cross-functional interactions, and communication intensity."
    }
    `;

    // --- API Call & Response Handling ---
    try {
      const response = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/${MODEL_NAME}:generateContent?key=${key}`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          contents: [{ parts: [{ text: prompt }] }],
          generationConfig: {
            temperature: 0.6,
            maxOutputTokens: 2048,
            responseMimeType: "application/json", // Ensures the model output is a clean JSON string
          }
        }),
        signal: this.abortController.signal
      });

      if (!response.ok) {
        const errorBody = await response.text();
        console.error('Work Distribution Agent API Error Body:', errorBody);
        throw new Error(`API request failed: ${response.status} ${response.statusText}`);
      }

      const data = await response.json();
      const textContent = data.candidates?.[0]?.content?.parts?.[0]?.text;

      if (!textContent) {
        console.error('Work Distribution Agent Error: Invalid API response structure.', data);
        this.onAgentComplete('workDistribution', FALLBACK_RESPONSE);
        return FALLBACK_RESPONSE;
      }

      // Since we requested JSON output, we parse it directly.
      const result = JSON.parse(textContent);

      // Validate structure and ensure all fields exist, using fallbacks for any missing ones.
      const validatedResult = {};
      for (const field of REQUIRED_FIELDS) {
        if (!result[field]) {
            console.warn(`Work Distribution Agent Warning: API response was missing the '${field}' field. Using fallback.`);
        }
        validatedResult[field] = result[field] || FALLBACK_RESPONSE[field];
      }

      this.onAgentComplete('workDistribution', validatedResult);
      return validatedResult;

    } catch (error) {
      if (error.name === 'AbortError') {
        console.log('Work distribution agent request was aborted.');
      } else {
        // This single catch block handles network errors, API errors, and JSON parsing errors.
        console.error('Work distribution agent failed:', error);
      }
      this.onAgentComplete('workDistribution', FALLBACK_RESPONSE);
      return FALLBACK_RESPONSE;
    }
  }


  async runScoreJustificationAgent(analysis, apiKey) {
      this.onStateChange(ANALYSIS_STATES.SCORE_JUSTIFICATION);

      const key = apiKey || API_KEYS.coreEnhancement;

      // Comprehensive fallback response matching the detailed prompt structure
      const fallbackResponse = {
        detailedJustifications: {
          roleClarity: { analysis: "Score justification analysis not available", strengths: [], improvements: [], impact: "Impact assessment not available", evidence: [], recommendations: [] },
          scopeAlignment: { analysis: "Score justification analysis not available", strengths: [], improvements: [], impact: "Impact assessment not available", evidence: [], recommendations: [] },
          growthPotential: { analysis: "Score justification analysis not available", strengths: [], improvements: [], impact: "Impact assessment not available", evidence: [], recommendations: [] },
          workLifeBalance: { analysis: "Score justification analysis not available", strengths: [], improvements: [], impact: "Impact assessment not available", evidence: [], recommendations: [] },
          competitiveAdvantage: { analysis: "Score justification analysis not available", strengths: [], improvements: [], impact: "Impact assessment not available", evidence: [], recommendations: [] },
          autonomyLevel: { analysis: "Autonomy level analysis not available", factors: [], impact: "Impact assessment not available", evidence: [], recommendations: [] },
          collaborationIndex: { analysis: "Collaboration index analysis not available", factors: [], impact: "Impact assessment not available", evidence: [], recommendations: [] }
        },
        flagDetails: analysis.flags.map(flag => ({
          explanation: `Flag analysis for "${flag.label}" is not available.`,
          recommendations: ["Analysis not completed"],
          severity: "unknown",
          businessImpact: "Impact assessment not available"
        })),
        overallAssessment: {
          summary: "Overall assessment not available",
          keyFindings: [],
          priorityActions: [],
          riskFactors: []
        }
      };

      if (!key) {
        console.error('Score Justification Agent failed: API key is missing.');
        this.onAgentComplete('scoreJustification', fallbackResponse);
        return fallbackResponse;
      }
      
      // Significantly enhanced prompt for comprehensive score justifications
      const prompt = `
      Provide comprehensive, detailed justifications for these scores from the job analysis.
      Base your analysis on the provided reasoning and flags, and include specific evidence, recommendations, and business impact assessments.

      Role: ${analysis.summary.title}
      Department: ${analysis.summary.department}
      Level: ${analysis.summary.level}

      Scores to justify with detailed analysis:
      - Role Clarity: ${analysis.deepAnalysis.roleClarity.score}/100
      - Scope Alignment: ${analysis.deepAnalysis.scopeAlignment.score}/100
      - Growth Potential: ${analysis.deepAnalysis.growthPotential.score}/100
      - Work Life Balance: ${analysis.deepAnalysis.workLifeBalance.score}/100
      - Competitive Advantage: ${analysis.deepAnalysis.competitiveAdvantage.score}/100
      - Autonomy Level: ${analysis.metrics.autonomyLevel}
      - Collaboration Index: ${analysis.metrics.collaborationIndex}

      Context from initial analysis:
      - Current reasoning: ${JSON.stringify(analysis.deepAnalysis)}
      - Flags raised: ${JSON.stringify(analysis.flags)}
      - Suggestions: ${JSON.stringify(analysis.suggestions)}
      - Impact assessment: ${JSON.stringify(analysis.impact)}

      Provide comprehensive, detailed analysis in this exact JSON format. Be thorough and specific in all explanations.
      Do not include any other text or markdown.
      {
        "detailedJustifications": {
          "roleClarity": {
            "analysis": "Comprehensive analysis of why the role clarity score is ${analysis.deepAnalysis.roleClarity.score}/100. Include specific evidence from the job description, assessment methodology, and detailed reasoning for this score.",
            "strengths": ["List 3-5 specific strengths found that support this score, with detailed explanations of how each strength contributes to role clarity."],
            "improvements": ["List 3-5 specific areas for improvement that influenced this score, with detailed explanations and implementation strategies."],
            "impact": "Explain the comprehensive impact of this score on candidate experience, role effectiveness, hiring success, and organizational outcomes.",
            "evidence": ["List specific pieces of evidence from the job description that support this score assessment."],
            "recommendations": ["Provide 3-4 actionable recommendations with implementation timelines and expected outcomes."]
          },
          "scopeAlignment": {
            "analysis": "Detailed explanation of the scope alignment score ${analysis.deepAnalysis.scopeAlignment.score}/100, including assessment of role boundaries, responsibility clarity, and organizational fit.",
            "strengths": ["List specific strengths in scope definition and alignment with detailed analysis."],
            "improvements": ["List specific scope-related improvements with implementation strategies."],
            "impact": "Comprehensive impact assessment on performance expectations and role success.",
            "evidence": ["Specific evidence supporting the scope alignment assessment."],
            "recommendations": ["Actionable recommendations for improving scope alignment with measurable outcomes."]
          },
          "growthPotential": {
            "analysis": "Comprehensive analysis of growth potential score ${analysis.deepAnalysis.growthPotential.score}/100, including career advancement opportunities, skill development pathways, and long-term prospects.",
            "strengths": ["Detailed analysis of growth opportunities and development potential."],
            "improvements": ["Specific areas where growth potential could be enhanced with strategic approaches."],
            "impact": "Impact on employee retention, motivation, succession planning, and organizational development.",
            "evidence": ["Evidence supporting the growth potential assessment from role requirements and organizational context."],
            "recommendations": ["Strategic recommendations for maximizing growth potential with timeline and resource requirements."]
          },
          "workLifeBalance": {
            "analysis": "Detailed assessment of work-life balance score ${analysis.deepAnalysis.workLifeBalance.score}/100, including workload expectations, schedule flexibility, and stress factors.",
            "strengths": ["Specific positive factors contributing to work-life balance with detailed analysis."],
            "improvements": ["Areas where work-life balance could be improved with specific strategies."],
            "impact": "Comprehensive impact on employee wellbeing, productivity, retention, and organizational culture.",
            "evidence": ["Specific evidence from role requirements that influenced this assessment."],
            "recommendations": ["Practical recommendations for optimizing work-life balance with implementation strategies."]
          },
          "competitiveAdvantage": {
            "analysis": "Comprehensive analysis of competitive advantage score ${analysis.deepAnalysis.competitiveAdvantage.score}/100, including market positioning, unique value proposition, and differentiating factors.",
            "strengths": ["Detailed analysis of competitive strengths and market advantages."],
            "improvements": ["Strategic improvements to enhance competitive positioning with implementation approaches."],
            "impact": "Impact on talent acquisition, market positioning, organizational competitiveness, and business outcomes.",
            "evidence": ["Evidence supporting competitive advantage assessment from role context and market analysis."],
            "recommendations": ["Strategic recommendations for strengthening competitive advantage with measurable goals."]
          },
          "autonomyLevel": {
            "analysis": "Detailed explanation of why the autonomy level is rated '${analysis.metrics.autonomyLevel}', including decision-making authority, independence, and reporting structure analysis.",
            "factors": ["List 4-6 specific factors (reporting relationships, decision-making scope, project ownership, budget authority) affecting this rating with detailed explanations."],
            "impact": "Comprehensive impact of this autonomy level on role performance, employee satisfaction, innovation, and organizational efficiency.",
            "evidence": ["Specific evidence from job description that supports this autonomy assessment."],
            "recommendations": ["Recommendations for optimizing autonomy levels with consideration for organizational structure and role requirements."]
          },
          "collaborationIndex": {
            "analysis": "Detailed explanation of why the collaboration index is rated '${analysis.metrics.collaborationIndex}', including cross-functional requirements, team dynamics, and communication expectations.",
            "factors": ["List 4-6 specific factors (cross-functional work, team structure, stakeholder interaction, communication requirements) affecting this rating with detailed analysis."],
            "impact": "Comprehensive impact of this collaboration level on team dynamics, project success, knowledge sharing, and organizational synergy.",
            "evidence": ["Specific evidence from role requirements that supports this collaboration assessment."],
            "recommendations": ["Strategic recommendations for optimizing collaboration effectiveness with implementation strategies."]
          }
        },
        "flagDetails": [
          ${analysis.flags.map(flag => `{
            "explanation": "Comprehensive explanation for the flag: '${flag.label}'. Include detailed analysis of why it was triggered, the underlying causes, and the specific job description content that led to this flag.",
            "recommendations": ["Provide 4-5 specific, actionable recommendations to resolve this flag with implementation timelines and success metrics."],
            "severity": "Assess the severity level (low, medium, high, critical) with detailed justification.",
            "businessImpact": "Detailed analysis of the business impact if this flag is not addressed, including risks to hiring, performance, and organizational outcomes."
          }`).join(',\n        ')}
        ],
        "overallAssessment": {
          "summary": "Comprehensive summary of the overall role analysis, integrating all scores and flags into a cohesive assessment of role quality and optimization opportunities.",
          "keyFindings": ["List 5-7 most significant findings from the comprehensive analysis with detailed explanations and implications."],
          "priorityActions": ["List 4-6 priority actions for role optimization, ranked by impact and feasibility with implementation strategies."],
          "riskFactors": ["Identify and analyze 3-5 key risk factors that could impact role success, with mitigation strategies."]
        }
      }
      `;

      try {
        // Add timeout protection
        const controller = new AbortController();
        const timeoutId = setTimeout(() => controller.abort(), 120000);

        const response = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent?key=${key}`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            contents: [{ parts: [{ text: prompt }] }],
            generationConfig: {
              temperature: 0.7,
              maxOutputTokens: 32768, // Increased from 12288
              topP: 0.9, // Reduced from 0.95
              topK: 50, // Increased from 40
              candidateCount: 1,
              responseMimeType: "application/json",
              stopSequences: [], // Added
            }
          }),
          signal: controller.signal // Using local controller
        });

        clearTimeout(timeoutId);

        if (!response.ok) {
          throw new Error(`API request failed: ${response.status} ${response.statusText}`);
        }

        const data = await response.json();

        if (!data.candidates?.[0]?.content?.parts?.[0]?.text) {
          console.error('Invalid API response structure:', data);
          this.onAgentComplete('scoreJustification', fallbackResponse);
          return fallbackResponse;
        }

        const text = data.candidates[0].content.parts[0].text;
        console.log('Score justification response length:', text.length);
        console.log('Response ending:', text.substring(Math.max(0, text.length - 200)));
        
        // Enhanced parsing logic with comprehensive validation and JSON repair
        try {
          let cleanText = text.trim();
          cleanText = cleanText.replace(/^```json\s*/, '').replace(/\s*```$/, '');
          
          // Advanced JSON repair logic
          console.log('Original response length:', cleanText.length);
          
          // Fix common JSON syntax issues
          cleanText = cleanText
            // Remove trailing commas in arrays and objects
            .replace(/,(\s*[\]}])/g, '$1')
            // Fix missing commas between array elements (common AI error)
            .replace(/"\s*\n\s*"/g, '",\n"')
            // Fix missing commas between object properties
            .replace(/"\s*\n\s*"/g, '",\n"')
            // Remove any potential duplicate commas
            .replace(/,,+/g, ',')
            // Fix malformed string escaping
            .replace(/\\"/g, '\\"')
            // Remove any trailing commas before closing brackets
            .replace(/,(\s*[\]}])/g, '$1');
          
          // Check for incomplete JSON and attempt to complete it
          if (!cleanText.endsWith('}')) {
            console.warn('JSON appears incomplete, attempting to fix...');
            
            // Try to find the last complete structure
            let lastCompleteIndex = -1;
            let braceCount = 0;
            
            for (let i = cleanText.length - 1; i >= 0; i--) {
              if (cleanText[i] === '}') {
                braceCount++;
              } else if (cleanText[i] === '{') {
                braceCount--;
                if (braceCount === 0) {
                  lastCompleteIndex = i;
                  break;
                }
              }
            }
            
            if (lastCompleteIndex > 0) {
              // Find the end of the last complete object
              const possibleEnd = cleanText.indexOf('}', lastCompleteIndex) + 1;
              if (possibleEnd > lastCompleteIndex) {
                cleanText = cleanText.substring(0, possibleEnd);
              }
            }
          }
          
          console.log('Cleaned JSON length:', cleanText.length);
          console.log('JSON ending preview:', cleanText.substring(Math.max(0, cleanText.length - 100)));
          
          const result = JSON.parse(cleanText);

          // Comprehensive validation of the structure
          if (!result.detailedJustifications || !result.flagDetails || !result.overallAssessment) {
            throw new Error("Parsed JSON is missing required top-level keys.");
          }
          
          // Enhanced validation with detailed logging
          const validatedResult = {
            detailedJustifications: { ...fallbackResponse.detailedJustifications, ...result.detailedJustifications },
            flagDetails: result.flagDetails.length === analysis.flags.length ? result.flagDetails : fallbackResponse.flagDetails,
            overallAssessment: result.overallAssessment || fallbackResponse.overallAssessment
          };

          // Log comprehensive analysis metrics
          console.log('Score justification comprehensive analysis completed:', {
            justificationCategories: Object.keys(validatedResult.detailedJustifications).length,
            flagsAnalyzed: validatedResult.flagDetails.length,
            overallAssessmentProvided: !!validatedResult.overallAssessment.summary,
            averageJustificationLength: Object.values(validatedResult.detailedJustifications)
              .map(item => item.analysis?.length || 0)
              .reduce((sum, length) => sum + length, 0) / Object.keys(validatedResult.detailedJustifications).length,
            totalRecommendations: Object.values(validatedResult.detailedJustifications)
              .reduce((total, item) => total + (item.recommendations?.length || 0), 0),
            keyFindingsCount: validatedResult.overallAssessment.keyFindings?.length || 0
          });
          
          this.onAgentComplete('scoreJustification', validatedResult);
          return validatedResult;

        } catch (parseError) {
          console.error('JSON parsing failed:', parseError);
          console.error('Error details:', {
            message: parseError.message,
            position: parseError.message.match(/position (\d+)/)?.[1],
            line: parseError.message.match(/line (\d+)/)?.[1],
            column: parseError.message.match(/column (\d+)/)?.[1]
          });
          
          // Show context around the error position if available
          const positionMatch = parseError.message.match(/position (\d+)/);
          if (positionMatch) {
            const errorPos = parseInt(positionMatch[1]);
            const contextStart = Math.max(0, errorPos - 100);
            const contextEnd = Math.min(text.length, errorPos + 100);
            console.error('Context around error position:', text.substring(contextStart, contextEnd));
          }
          
          try {
            console.log('Attempting JSON salvage operation...');
            const jsonStart = text.indexOf('{');
            const jsonEnd = text.lastIndexOf('}');
            
            if (jsonStart !== -1 && jsonEnd !== -1 && jsonEnd > jsonStart) {
              let extractedJson = text.substring(jsonStart, jsonEnd + 1);
              
              // Apply same cleaning logic to salvaged JSON
              extractedJson = extractedJson
                .replace(/,(\s*[\]}])/g, '$1')
                .replace(/"\s*\n\s*"/g, '",\n"')
                .replace(/,,+/g, ',')
                .replace(/\\"/g, '\\"');
              
              console.log('Salvaged JSON length:', extractedJson.length);
              const partialResult = JSON.parse(extractedJson);
              
              const salvgedResult = {
                detailedJustifications: { 
                  ...fallbackResponse.detailedJustifications, 
                  ...partialResult.detailedJustifications 
                },
                flagDetails: partialResult.flagDetails || fallbackResponse.flagDetails,
                overallAssessment: partialResult.overallAssessment || fallbackResponse.overallAssessment
              };
              
              console.log('Successfully salvaged partial JSON result');
              this.onAgentComplete('scoreJustification', salvgedResult);
              return salvgedResult;
            }
          } catch (salvageError) {
            console.error('Salvage parsing failed:', salvageError);
            
            // Final attempt: try to extract basic structure manually
            try {
              console.log('Attempting manual structure extraction...');
              const manualResult = { ...fallbackResponse };
              
              // Try to extract at least the summary from overallAssessment
              const summaryMatch = text.match(/"summary"\s*:\s*"([^"]+)"/);
              if (summaryMatch) {
                manualResult.overallAssessment.summary = summaryMatch[1];
                console.log('Successfully extracted summary manually');
              }
              
              // Try to extract role clarity analysis
              const roleAnalysisMatch = text.match(/"roleClarity"\s*:\s*{\s*"analysis"\s*:\s*"([^"]+)"/);
              if (roleAnalysisMatch) {
                manualResult.detailedJustifications.roleClarity.analysis = roleAnalysisMatch[1];
                console.log('Successfully extracted role clarity analysis manually');
              }
              
              this.onAgentComplete('scoreJustification', manualResult);
              return manualResult;
            } catch (manualError) {
              console.error('Manual extraction also failed:', manualError);
            }
          }
          
          this.onAgentComplete('scoreJustification', fallbackResponse);
          return fallbackResponse;
        }

      } catch (error) {
        if (error.name === 'AbortError') {
          console.log('Score justification agent aborted');
        } else {
          console.error('Score Justification Agent failed:', error);
        }
        this.onAgentComplete('scoreJustification', fallbackResponse);
        return fallbackResponse;
      }
    }

    // ADD THIS NEW METHOD HERE
  repairJsonSyntax(jsonText) {
    try {
      // Step 1: Handle string content first to protect it
      const stringPattern = /"([^"\\]*(\\.[^"\\]*)*)"/g;
      const protectedStrings = [];
      let protectedText = jsonText.replace(stringPattern, (match, content) => {
        const index = protectedStrings.length;
        protectedStrings.push(match);
        return `__STRING_${index}__`;
      });

      // Step 2: Fix structural issues in the protected text
      protectedText = protectedText
        // Remove trailing commas before closing brackets/braces
        .replace(/,(\s*[\]}])/g, '$1')
        // Fix missing commas between array elements
        .replace(/(\]|\})\s*(\[|\{)/g, '$1,$2')
        // Fix missing commas between object properties (after protected strings)
        .replace(/(__STRING_\d+__)\s*(__STRING_\d+__\s*:)/g, '$1,$2')
        // Fix missing commas after array elements
        .replace(/(__STRING_\d+__)\s*(__STRING_\d+__)/g, '$1,$2')
        // Remove duplicate commas
        .replace(/,+/g, ',')
        // Fix spacing around colons
        .replace(/\s*:\s*/g, ':')
        // Fix spacing around commas
        .replace(/\s*,\s*/g, ',');

      // Step 3: Restore protected strings
      let repairedText = protectedText;
      protectedStrings.forEach((str, index) => {
        repairedText = repairedText.replace(`__STRING_${index}__`, str);
      });

      // Step 4: Handle incomplete JSON by finding balanced braces
      if (!repairedText.trim().endsWith('}')) {
        console.warn('JSON appears incomplete, attempting to balance braces...');
        
        let braceCount = 0;
        let lastValidIndex = -1;
        
        for (let i = 0; i < repairedText.length; i++) {
          if (repairedText[i] === '{') {
            braceCount++;
          } else if (repairedText[i] === '}') {
            braceCount--;
            if (braceCount === 0) {
              lastValidIndex = i;
            }
          }
        }
        
        if (lastValidIndex > 0) {
          repairedText = repairedText.substring(0, lastValidIndex + 1);
        }
      }

      return repairedText;
    } catch (repairError) {
      console.error('JSON repair failed:', repairError);
      return jsonText; // Return original if repair fails
    }
  }


  async runBangladeshMarketAgent(analysis, apiKey) {
  this.onStateChange(ANALYSIS_STATES.BANGLADESH_MARKET);

  const key = apiKey || API_KEYS.bangladeshMarket;

  // Enhanced comprehensive fallback response with additional analysis categories
  const fallbackResponse = {
    salaryRange: { 
      min: null, max: null, currency: "BDT", 
      dataAvailability: "Not Available", 
      source: "Analysis failed or insufficient market data for reliable estimates", 
      confidence: "low",
      methodology: "Comprehensive market analysis not completed",
      lastUpdated: "Data currency not available"
    },
    context: { 
      overview: "Limited market data available for this role in Bangladesh.",
      opportunities: ["Consult local recruitment agencies for current opportunities."],
      challenges: ["Accurate, localized market data is often limited."],
      industryTrends: "Industry trend data not available.",
      marketMaturity: "Market maturity assessment not available.",
      regulatoryFactors: ["Regulatory analysis not available."]
    },
    skillsAnalysis: { 
      trends: "Market analysis not available.", 
      recommendations: ["Consult local recruitment agencies for current market rates."],
      localSkillsGap: ["Skills gap analysis not available."],
      trainingAvailability: ["Training resource analysis not available."],
      certificationValue: ["Certification analysis not available."],
      emergingSkills: ["Emerging skills analysis not available."]
    },
    marketFactors: {
      talentPool: "Talent pool assessment not available.",
      competitorAnalysis: "Competitor analysis not available.", 
      growthProjection: "Growth projection not available.",
      geographicDistribution: "Geographic analysis not available.",
      industryConcentration: "Industry concentration analysis not available.",
      foreignInvestment: "Foreign investment impact analysis not available."
    },
    hiringInsights: {
      recruitmentChannels: ["Recruitment channel analysis not available."],
      timeToHire: "Hiring timeline analysis not available.",
      retentionFactors: ["Retention analysis not available."],
      negotiationFactors: ["Salary negotiation analysis not available."],
      benefitsExpectations: ["Benefits analysis not available."]
    },
    economicContext: {
      economicIndicators: "Economic context analysis not available.",
      inflationImpact: "Inflation impact analysis not available.",
      currencyStability: "Currency analysis not available.",
      businessEnvironment: "Business environment analysis not available."
    }
  };

  if (!key) {
    console.error('Bangladesh Market Agent failed: API key is missing.');
    this.onAgentComplete('bangladeshMarket', fallbackResponse);
    return fallbackResponse;
  }

  // Significantly enhanced prompt with comprehensive market analysis requirements
  const prompt = `
  Conduct a comprehensive analysis of this role for the Bangladesh job market. Provide ONLY REAL, verifiable market data and honest assessments.

  Role: ${analysis.summary.title}
  Level: ${analysis.summary.level}
  Department: ${analysis.summary.department}
  Skills: ${analysis.summary.skills.technical.join(', ')}
  Company Size Context: ${analysis.summary.department}

  CRITICAL INSTRUCTIONS FOR DATA INTEGRITY:
  - DO NOT invent salary numbers. This is extremely important for market credibility.
  - DO NOT convert USD/EUR salaries to BDT. Use only native BDT salary data from Bangladesh sources.
  - If you do not have reliable Bangladesh market salary data for this specific role, YOU MUST set "min" and "max" to null and state that data is unavailable.
  - Only provide information you can reasonably know about the job market in Bangladesh.
  - Be completely honest and transparent about data limitations. Accuracy and credibility are more important than completeness.
  - Provide comprehensive analysis where data is available, but clearly indicate limitations where they exist.

  Provide comprehensive market analysis in this exact JSON format. Be detailed and specific where data is available.
  Do not include any other text, comments, or markdown.
  {
    "salaryRange": {
      "min": null,
      "max": null,
      "currency": "BDT",
      "dataAvailability": "Limited/Available/Not Available - provide detailed explanation",
      "source": "Detailed explanation of data source methodology or specific reason for unavailability.",
      "confidence": "low/medium/high with detailed justification",
      "methodology": "Explain the methodology used for salary assessment or why assessment wasn't possible.",
      "lastUpdated": "Indicate recency of data or acknowledge data currency limitations."
    },
    "context": {
      "overview": "Comprehensive, realistic overview of the job market in Bangladesh for this specific role, including market size, demand levels, and competitive landscape.",
      "opportunities": ["List 4-5 actual, specific opportunities in the Bangladesh market with detailed explanations of each opportunity."],
      "challenges": ["List 4-5 real, specific challenges for this role in the Bangladesh market with detailed analysis of each challenge."],
      "industryTrends": "Describe current, relevant industry trends in Bangladesh for this sector with specific examples and implications.",
      "marketMaturity": "Assess the maturity level of this role/industry in Bangladesh compared to global standards.",
      "regulatoryFactors": ["Identify specific regulatory factors, compliance requirements, or government policies affecting this role in Bangladesh."]
    },
    "skillsAnalysis": {
      "trends": "Comprehensive analysis of current skill trends in the Bangladesh market relevant to this role, including supply and demand dynamics.",
      "recommendations": ["Provide 4-5 detailed, realistic hiring recommendations for finding this talent in Bangladesh, including specific strategies and channels."],
      "localSkillsGap": ["Identify 3-4 specific skills that are genuinely scarce in the local Bangladesh talent pool with explanations and impact analysis."],
      "trainingAvailability": ["Assess the availability and quality of training resources in Bangladesh for developing the required skills."],
      "certificationValue": ["Analyze the value and recognition of relevant certifications in the Bangladesh market."],
      "emergingSkills": ["Identify emerging skills in this field that are becoming important in the Bangladesh market."]
    },
    "marketFactors": {
      "talentPool": "Provide a detailed, realistic assessment of the talent pool size, quality, and characteristics in Bangladesh for this role.",
      "competitorAnalysis": "List 4-6 key companies or types of organizations in Bangladesh that would compete for this talent, with analysis of their positioning.",
      "growthProjection": "Offer a realistic, data-driven growth projection for this type of role in Bangladesh over the next 2-3 years.",
      "geographicDistribution": "Analyze the geographic distribution of opportunities and talent for this role across Bangladesh (Dhaka, Chittagong, other regions).",
      "industryConcentration": "Assess which industries or sectors in Bangladesh have the highest concentration of these roles.",
      "foreignInvestment": "Analyze how foreign investment and multinational presence affects demand and compensation for this role."
    },
    "hiringInsights": {
      "recruitmentChannels": ["List 4-5 most effective recruitment channels and strategies for this role in Bangladesh with detailed explanations."],
      "timeToHire": "Provide realistic assessment of typical hiring timelines for this role in Bangladesh, including factors that influence speed.",
      "retentionFactors": ["Identify 4-5 key factors that influence employee retention for this role in Bangladesh with detailed analysis."],
      "negotiationFactors": ["Analyze 3-4 key factors that influence salary negotiations and offer acceptance in Bangladesh for this role."],
      "benefitsExpectations": ["Detail the typical benefits package expectations and non-salary compensation factors important in Bangladesh."]
    },
    "economicContext": {
      "economicIndicators": "Analyze relevant economic indicators and their impact on this role's market dynamics in Bangladesh.",
      "inflationImpact": "Assess how current and projected inflation affects salary expectations and hiring costs for this role.",
      "currencyStability": "Analyze currency stability factors that might affect international companies hiring for this role in Bangladesh.",
      "businessEnvironment": "Evaluate the overall business environment factors affecting demand for this role in Bangladesh."
    }
  }
  `;

  try {
    const response = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent?key=${key}`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        contents: [{ parts: [{ text: prompt }] }],
        generationConfig: {
          temperature: 0.4, // Slightly increased from 0.3 for more comprehensive analysis while maintaining factual accuracy
          maxOutputTokens: 10240, // Significantly increased from 2048 to 10240 for comprehensive market analysis
          topP: 0.9, // Added for better response consistency while maintaining factual accuracy
          topK: 30, // Lower than other agents to maintain factual focus
          candidateCount: 1,
          responseMimeType: "application/json",
        }
      }),
      signal: this.abortController.signal
    });

    if (!response.ok) {
      throw new Error(`API request failed: ${response.status} ${response.statusText}`);
    }

    const data = await response.json();

    if (!data.candidates?.[0]?.content?.parts?.[0]?.text) {
      console.error('Invalid API response structure:', data);
      this.onAgentComplete('bangladeshMarket', fallbackResponse);
      return fallbackResponse;
    }

    const text = data.candidates[0].content.parts[0].text;
    console.log('Bangladesh market agent comprehensive response length:', text.length);
    console.log('Bangladesh market agent raw response preview:', text.substring(0, 500) + '...');
    
    // Enhanced parsing and validation logic with comprehensive structure validation
    try {
      const result = JSON.parse(text);

      // Comprehensive validation of all expected sections
      const requiredSections = ['salaryRange', 'context', 'skillsAnalysis', 'marketFactors', 'hiringInsights', 'economicContext'];
      const missingSections = requiredSections.filter(section => !result[section]);
      
      if (missingSections.length > 0) {
        console.warn('Missing sections in Bangladesh market analysis:', missingSections);
      }

      // Deep merge with fallback to ensure comprehensive and stable object structure
      const validatedResult = {
        salaryRange: { ...fallbackResponse.salaryRange, ...result.salaryRange },
        context: { ...fallbackResponse.context, ...result.context },
        skillsAnalysis: { ...fallbackResponse.skillsAnalysis, ...result.skillsAnalysis },
        marketFactors: { ...fallbackResponse.marketFactors, ...result.marketFactors },
        hiringInsights: { ...fallbackResponse.hiringInsights, ...result.hiringInsights },
        economicContext: { ...fallbackResponse.economicContext, ...result.economicContext }
      };
      
      // Enhanced validation for salary data integrity with comprehensive checks
      const { min, max } = validatedResult.salaryRange;
      if (min !== null && max !== null && (min < 0 || max < 0 || min > max || max > 10000000)) {
        console.warn('Salary range validation failed, resetting to null.', validatedResult.salaryRange);
        validatedResult.salaryRange.min = null;
        validatedResult.salaryRange.max = null;
        validatedResult.salaryRange.dataAvailability = "Data validation failed - unrealistic values detected";
        validatedResult.salaryRange.confidence = "low";
      }

      // Log comprehensive analysis metrics
      console.log('Bangladesh market comprehensive analysis completed:', {
        salaryDataAvailable: validatedResult.salaryRange.min !== null && validatedResult.salaryRange.max !== null,
        dataConfidence: validatedResult.salaryRange.confidence,
        sectionsAnalyzed: Object.keys(validatedResult).length,
        opportunitiesIdentified: validatedResult.context.opportunities?.length || 0,
        challengesIdentified: validatedResult.context.challenges?.length || 0,
        skillGapsIdentified: validatedResult.skillsAnalysis.localSkillsGap?.length || 0,
        recruitmentChannels: validatedResult.hiringInsights.recruitmentChannels?.length || 0,
        comprehensiveness: {
          context: Object.keys(validatedResult.context).length,
          skillsAnalysis: Object.keys(validatedResult.skillsAnalysis).length,
          marketFactors: Object.keys(validatedResult.marketFactors).length,
          hiringInsights: Object.keys(validatedResult.hiringInsights).length,
          economicContext: Object.keys(validatedResult.economicContext).length
        }
      });

      this.onAgentComplete('bangladeshMarket', validatedResult);
      return validatedResult;

    } catch (parseError) {
      console.error('JSON parsing failed:', parseError);
      console.error('Problematic text content length:', text.length);
      console.error('Problematic text content preview:', text.substring(0, 1000));
      this.onAgentComplete('bangladeshMarket', fallbackResponse);
      return fallbackResponse;
    }

  } catch (error) {
    if (error.name === 'AbortError') {
      console.log('Bangladesh Market Agent aborted');
    } else {
      console.error('Bangladesh Market Agent failed:', error);
    }
    this.onAgentComplete('bangladeshMarket', fallbackResponse);
    return fallbackResponse;
  }
  }


  async runAccessibilityDetailsAgent(analysis, apiKey) {
  this.onStateChange(ANALYSIS_STATES.ACCESSIBILITY_DETAILS);

  const key = apiKey || API_KEYS.accessibilityOptimization;

  // A comprehensive fallback response matching the new, detailed prompt structure
  const fallbackResponse = {
    inclusionAnalysis: {
      scoreBreakdown: "Inclusion score analysis is not available.",
      languageAssessment: "Language assessment could not be performed.",
      requirementAccessibility: "Analysis of requirement accessibility is not available.",
      diversityBarriers: ["Analysis of diversity barriers is not available."],
      inclusionStrengths: ["Analysis of inclusion strengths is not available."]
    },
    biasDetection: {
      explicitBias: ["Explicit bias analysis not available."],
      implicitBias: ["Implicit bias analysis not available."],
      genderNeutral: "Gender-neutral language assessment not available.",
      ageConsiderations: "Age-related bias analysis not available.",
      educationBias: "Education requirement bias analysis not available."
    },
    improvementRecommendations: {
      languageChanges: ["Language improvement recommendations not available."],
      requirementAdjustments: ["Requirement adjustment recommendations not available."],
      processImprovements: ["Hiring process improvement recommendations not available."],
      outreachStrategies: ["Outreach strategy recommendations not available."]
    },
    bangladeshContext: {
      culturalConsiderations: "Bangladesh-specific cultural considerations not available.",
      diversityOpportunities: ["Local diversity opportunities analysis not available."],
      localInclusionPractices: ["Local inclusion practice recommendations not available."]
    }
  };

  if (!key) {
    console.error('Accessibility Details Agent failed: API key is missing.');
    this.onAgentComplete('accessibilityDetails', fallbackResponse);
    return fallbackResponse;
  }
  
  // Use the much more detailed prompt for a richer analysis
  const prompt = `
  Analyze the accessibility and inclusion aspects of this job description with a focus on actionable insights.

  Role: ${analysis.summary.title}
  Inclusion Score: ${analysis.accessibility.inclusionScore}/100
  Detected Bias Flags: ${JSON.stringify(analysis.accessibility.biasFlags)}
  Initial Diversity Opportunities: ${JSON.stringify(analysis.accessibility.diversityOpportunities)}
  Stated Requirements: ${JSON.stringify(analysis.summary.requirements)}

  Provide a detailed accessibility and inclusion analysis in this exact JSON format. Do not include any other text or markdown.
  {
    "inclusionAnalysis": {
      "scoreBreakdown": "Provide a detailed explanation for why the inclusion score is ${analysis.accessibility.inclusionScore}/100, referencing specific language or requirements.",
      "languageAssessment": "Assess the overall use of inclusive language (e.g., welcoming tone, avoids jargon).",
      "requirementAccessibility": "Analyze if the requirements are essential vs. 'nice-to-have' and how they might unintentionally exclude candidates.",
      "diversityBarriers": ["Identify specific phrases or requirements that could act as barriers to a diverse applicant pool."],
      "inclusionStrengths": ["Highlight specific aspects of the job description that actively promote inclusion and diversity."]
    },
    "biasDetection": {
      "explicitBias": ["List any terms that show explicit bias (e.g., gendered pronouns, culturally specific idioms)."],
      "implicitBias": ["Identify any subtle indicators of bias (e.g., corporate jargon, unnecessarily high experience levels, physically demanding language)."],
      "genderNeutral": "Assess the effectiveness of gender-neutral language throughout the text.",
      "ageConsiderations": "Analyze the description for any bias towards a particular age group (e.g., terms like 'digital native' or 'seasoned expert').",
      "educationBias": "Analyze if the education requirements could create unnecessary bias against candidates with non-traditional backgrounds."
    },
    "improvementRecommendations": {
      "languageChanges": ["Suggest specific, alternative phrasing for any problematic language identified."],
      "requirementAdjustments": ["Recommend modifications to requirements to make them more inclusive (e.g., 'or equivalent experience')."],
      "processImprovements": ["Suggest 1-2 improvements to the hiring process itself to enhance inclusion."],
      "outreachStrategies": ["Propose 2-3 practical strategies to reach a more diverse pool of candidates for this role."]
    },
    "bangladeshContext": {
      "culturalConsiderations": "Describe any Bangladesh-specific cultural factors to consider when hiring for this role.",
      "diversityOpportunities": ["Identify specific diversity opportunities within the Bangladesh context (e.g., gender, regional representation)."],
      "localInclusionPractices": ["Recommend 2-3 inclusion practices that are particularly effective or relevant in Bangladesh."]
    }
  }
  `;

  try {
    const response = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent?key=${key}`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        contents: [{ parts: [{ text: prompt }] }],
        generationConfig: {
          temperature: 0.7,
          maxOutputTokens: 4096,
          candidateCount: 1,
          responseMimeType: "application/json",
        }
      }),
      signal: this.abortController.signal
    });

    if (!response.ok) {
      throw new Error(`API request failed: ${response.status} ${response.statusText}`);
    }

    const data = await response.json();

    if (!data.candidates?.[0]?.content?.parts?.[0]?.text) {
      console.error('Invalid API response structure:', data);
      this.onAgentComplete('accessibilityDetails', fallbackResponse);
      return fallbackResponse;
    }

    const text = data.candidates[0].content.parts[0].text;
    console.log('Accessibility agent raw response:', text.substring(0, 500) + '...');
    
    // Parse and validate the response
    try {
      const result = JSON.parse(text);

      // Deep merge the result with the fallback to ensure all keys exist
      const validatedResult = {
        inclusionAnalysis: { ...fallbackResponse.inclusionAnalysis, ...result.inclusionAnalysis },
        biasDetection: { ...fallbackResponse.biasDetection, ...result.biasDetection },
        improvementRecommendations: { ...fallbackResponse.improvementRecommendations, ...result.improvementRecommendations },
        bangladeshContext: { ...fallbackResponse.bangladeshContext, ...result.bangladeshContext }
      };

      this.onAgentComplete('accessibilityDetails', validatedResult);
      return validatedResult;

    } catch (parseError) {
      console.error('JSON parsing failed:', parseError);
      console.error('Problematic text content:', text.substring(0, 1000));
      this.onAgentComplete('accessibilityDetails', fallbackResponse);
      return fallbackResponse;
    }

  } catch (error) {
    if (error.name === 'AbortError') {
      console.log('Accessibility Details Agent aborted');
    } else {
      console.error('Accessibility Details Agent failed:', error);
    }
    this.onAgentComplete('accessibilityDetails', fallbackResponse);
    return fallbackResponse;
  }
  }


  async runRoleOptimizationAgent(analysis, apiKey) {
    this.onStateChange(ANALYSIS_STATES.ROLE_OPTIMIZATION);

    const key = apiKey || API_KEYS.roleOptimizationApi;

    // Enhanced fallback response with better structure
    const fallbackResponse = {
      insights: [
        "Role optimization analysis not available - strategic insights could not be generated.",
        "Process improvement opportunities could not be analyzed at this time.",
        "Technology optimization recommendations are not available."
      ],
      automationOpportunities: [
        "Automation analysis not available - repetitive task identification could not be completed.",
        "Tool and platform recommendations could not be generated.",
        "Process redesign opportunities could not be analyzed."
      ],
      skillDevelopment: [
        "Skill development analysis not available - future-critical skills could not be identified.",
        "Training program recommendations could not be generated.",
        "Career progression analysis could not be completed."
      ]
    };

    if (!key) {
      console.error('Role Optimization Agent failed: API key is missing.');
      this.onAgentComplete('roleOptimization', fallbackResponse);
      return fallbackResponse;
    }

    // Simplified and more focused prompt to prevent overly long responses
    const prompt = `
    Analyze this role and provide 3 focused optimization recommendations in each category. Keep responses concise but actionable.

    Role: ${analysis.summary.title}
    Level: ${analysis.summary.level}
    Department: ${analysis.summary.department}
    Key Metrics: Transactional: ${analysis.metrics.transactionalLoad}%, Strategic: ${analysis.metrics.strategicLoad}%, Creative: ${analysis.metrics.creativityLoad}%

    Provide exactly 3 recommendations per category in this JSON format. Be specific and actionable.
    Do not include any other text or markdown.
    {
      "insights": [
        "Strategic insight #1: Specific recommendation with clear implementation approach and expected outcome.",
        "Process optimization #2: Detailed workflow improvement with measurable benefits and timeline.",
        "Technology enhancement #3: Specific tool or platform recommendation with implementation details."
      ],
      "automationOpportunities": [
        "Task automation #1: Identify specific repetitive tasks with time-saving potential and tools needed.",
        "Process automation #2: Workflow automation opportunity with implementation complexity and ROI.",
        "System integration #3: Integration opportunity with existing systems and expected efficiency gains."
      ],
      "skillDevelopment": [
        "Future skill #1: Critical emerging skill with specific learning path and timeline for development.",
        "Training program #2: Specific certification or course recommendation with provider and expected outcomes.",
        "Career development #3: Leadership or cross-functional skill with mentoring or project opportunities."
      ]
    }
    `;

    try {
      // Add timeout protection
      const controller = new AbortController();
      const timeoutId = setTimeout(() => controller.abort(), 120000);

      const response = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent?key=${key}`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          contents: [{ parts: [{ text: prompt }] }],
          generationConfig: {
            temperature: 0.7,
            maxOutputTokens: 32768, // Increased from 4096
            topP: 0.9,
            topK: 50, // Increased from 30
            candidateCount: 1,
            responseMimeType: "application/json",
            stopSequences: [], // Added
          }
        }),
        signal: controller.signal // Using local controller instead of this.abortController
      });

      clearTimeout(timeoutId);

      if (!response.ok) {
        throw new Error(`API request failed: ${response.status} ${response.statusText}`);
      }

      const data = await response.json();

      if (!data.candidates?.[0]?.content?.parts?.[0]?.text) {
        console.error('Invalid API response structure:', data);
        this.onAgentComplete('roleOptimization', fallbackResponse);
        return fallbackResponse;
      }

      const text = data.candidates[0].content.parts[0].text;
      console.log('Role optimization response length:', text.length);
      console.log('Response ending:', text.substring(Math.max(0, text.length - 200)));
      
      // Enhanced parsing with better error handling
      try {
        // Clean the text before parsing
        let cleanText = text.trim();
        
        // Remove any potential markdown formatting
        cleanText = cleanText.replace(/^```json\s*/, '').replace(/\s*```$/, '');
        
        // Check if JSON appears incomplete and attempt to fix
        if (!cleanText.endsWith('}')) {
          console.warn('JSON appears incomplete, attempting to fix...');
          const lastCompleteIndex = cleanText.lastIndexOf('}}');
          if (lastCompleteIndex > 0) {
            cleanText = cleanText.substring(0, lastCompleteIndex + 2);
          }
        }
        
        const result = JSON.parse(cleanText);

        // Robust validation with content quality checks
        const validatedResult = {
          insights: [],
          automationOpportunities: [],
          skillDevelopment: []
        };

        // Validate insights
        if (Array.isArray(result.insights) && result.insights.length > 0) {
          validatedResult.insights = result.insights
            .filter(item => typeof item === 'string' && item.length > 20) // Filter out very short responses
            .slice(0, 3); // Limit to 3 items
        }
        if (validatedResult.insights.length === 0) {
          validatedResult.insights = fallbackResponse.insights;
        }

        // Validate automation opportunities
        if (Array.isArray(result.automationOpportunities) && result.automationOpportunities.length > 0) {
          validatedResult.automationOpportunities = result.automationOpportunities
            .filter(item => typeof item === 'string' && item.length > 20)
            .slice(0, 3);
        }
        if (validatedResult.automationOpportunities.length === 0) {
          validatedResult.automationOpportunities = fallbackResponse.automationOpportunities;
        }

        // Validate skill development
        if (Array.isArray(result.skillDevelopment) && result.skillDevelopment.length > 0) {
          validatedResult.skillDevelopment = result.skillDevelopment
            .filter(item => typeof item === 'string' && item.length > 20)
            .slice(0, 3);
        }
        if (validatedResult.skillDevelopment.length === 0) {
          validatedResult.skillDevelopment = fallbackResponse.skillDevelopment;
        }

        // Log success metrics
        console.log('Role optimization analysis completed successfully:', {
          totalInsights: validatedResult.insights.length,
          totalAutomationOpportunities: validatedResult.automationOpportunities.length,
          totalSkillDevelopmentItems: validatedResult.skillDevelopment.length,
          responseLength: text.length,
          allCategoriesValid: validatedResult.insights.length > 0 && 
                            validatedResult.automationOpportunities.length > 0 && 
                            validatedResult.skillDevelopment.length > 0
        });
        
        this.onAgentComplete('roleOptimization', validatedResult);
        return validatedResult;

      } catch (parseError) {
        console.error('JSON parsing failed:', parseError);
        
        // Enhanced salvage logic
        try {
          const jsonStart = text.indexOf('{');
          const jsonEnd = text.lastIndexOf('}');
          
          if (jsonStart !== -1 && jsonEnd !== -1 && jsonEnd > jsonStart) {
            const extractedJson = text.substring(jsonStart, jsonEnd + 1);
            const partialResult = JSON.parse(extractedJson);
            
            const salvgedResult = {
              insights: partialResult.insights || fallbackResponse.insights,
              automationOpportunities: partialResult.automationOpportunities || fallbackResponse.automationOpportunities,
              skillDevelopment: partialResult.skillDevelopment || fallbackResponse.skillDevelopment
            };
            
            console.log('Successfully salvaged partial JSON result');
            this.onAgentComplete('roleOptimization', salvgedResult);
            return salvgedResult;
          }
        } catch (salvageError) {
          console.error('Salvage parsing failed:', salvageError);
        }
        
        this.onAgentComplete('roleOptimization', fallbackResponse);
        return fallbackResponse;
      }

    } catch (error) {
      if (error.name === 'AbortError') {
        console.log('Role Optimization Agent aborted');
      } else {
        console.error('Role Optimization Agent failed:', error);
      }
      this.onAgentComplete('roleOptimization', fallbackResponse);
      return fallbackResponse;
    }
  }


  async runSequential(analysis) {
    try {
      await this.runWorkDistributionAgent(analysis);
      await new Promise(resolve => setTimeout(resolve, 1000));
      
      await this.runScoreJustificationAgent(analysis);
      await new Promise(resolve => setTimeout(resolve, 1000));
      
      await this.runBangladeshMarketAgent(analysis);
      await new Promise(resolve => setTimeout(resolve, 1000));
      
      await this.runAccessibilityDetailsAgent(analysis);
      await new Promise(resolve => setTimeout(resolve, 1000));
      
      await this.runRoleOptimizationAgent(analysis);
      
      this.onStateChange(ANALYSIS_STATES.COMPLETE);
    } catch (error) {
      if (error.name !== 'AbortError') {
        console.error('Sequential agent runner failed:', error);
        this.onStateChange(ANALYSIS_STATES.ERROR);
      }
    }
  }


  abort() {
    this.abortController.abort();
  }
}


// Main Analysis Component
const JDAnalyzer = () => {
  const [jobDescription, setJobDescription] = useState('');
  const [analysis, setAnalysis] = useState(null);
  const [enhancedData, setEnhancedData] = useState({});
  const [analysisState, setAnalysisState] = useState(ANALYSIS_STATES.IDLE);
  const [isDragging, setIsDragging] = useState(false);
  const [copySuccess, setCopySuccess] = useState(false);
  const [hoveredStat, setHoveredStat] = useState(null); // Add this line
  
  const agentRunnerRef = useRef(null);
  const abortController = useRef(null);

  // File processing
  const processFile = useCallback(async (file) => {
    if (file.size > 2 * 1024 * 1024) {
      throw new Error('File too large! Please use files under 2MB.');
    }

    if (file.name.toLowerCase().endsWith('.docx')) {
      const arrayBuffer = await file.arrayBuffer();
      const result = await mammoth.extractRawText({ arrayBuffer });
      return result.value;
    }
    
    if (file.name.toLowerCase().endsWith('.xlsx')) {
      const arrayBuffer = await file.arrayBuffer();
      const workbook = XLSX.read(arrayBuffer);
      const firstSheet = workbook.Sheets[workbook.SheetNames[0]];
      return XLSX.utils.sheet_to_txt(firstSheet);
    }
    
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.onload = (e) => resolve(e.target.result);
      reader.onerror = reject;
      reader.readAsText(file);
    });
  }, []);

  // Main analysis
  const performMainAnalysis = useCallback(async (jdText) => {
    if (abortController.current) {
      abortController.current.abort();
    }
    abortController.current = new AbortController();

    const prompt = `
    Analyze this complete job description comprehensively and provide a detailed structured analysis in JSON format:

    JOB DESCRIPTION:
    ${jdText}

    Please provide deep analysis in this exact JSON structure:
    {
      "summary": {
        "title": "extracted job title",
        "level": "seniority level",
        "department": "likely department/function",
        "responsibilities": ["list of 8-10 key responsibilities"],
        "skills": {
          "technical": ["technical skills required"],
          "soft": ["soft skills and competencies"],
          "leadership": ["leadership/management skills if applicable"]
        },
        "wordCount": word_count_number,
        "requirements": {
          "education": "education requirements",
          "experience": "experience requirements",
          "certifications": ["certifications mentioned"]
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
        "transactionalLoad": percentage_number,
        "strategicLoad": percentage_number,
        "creativityLoad": percentage_number,
        "complexityScore": score_out_of_100,
        "autonomyLevel": score_out_of_100,
        "collaborationIndex": score_out_of_100,
        "innovationPotential": score_out_of_100
      },
      "marketAnalysis": {
        "salaryRange": {"min": min_salary, "max": max_salary, "currency": "USD"},
        "demandLevel": "High/Medium/Low",
        "industryGrowth": "Growing/Stable/Declining",
        "remoteCompatibility": percentage_number,
        "skillsGap": ["skills that are in high demand but low supply"]
      },
      "flags": [
        {"label": "flag description", "type": "warning/info/success", "severity": "High/Medium/Low"}
      ],
      "suggestions": [
        {
          "category": "Role Design/Compensation/Team Structure/Process/Technology",
          "action": "action description",
          "description": "detailed actionable description",
          "priority": "High/Medium/Low",
          "timeframe": "Immediate/Short-term/Long-term",
          "estimatedImpact": "impact description"
        }
      ],
      "impact": {
        "fteImpact": "string like +0.5, -0.3, or 0",
        "annualSavings": estimated_savings_number,
        "productivityGains": percentage_number,
        "retentionImpact": "positive/negative/neutral with explanation"
      },
      "accessibility": {
        "inclusionScore": score_out_of_100,
        "biasFlags": ["any problematic language or requirements"],
        "diversityOpportunities": ["suggestions for making role more inclusive"]
      }
    }

    Return only valid JSON, no explanatory text.
    `;

    const response = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent?key=${API_KEYS.main}`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        contents: [{ parts: [{ text: prompt }] }],
        generationConfig: API_CONFIG
      }),
      signal: abortController.current.signal
    });

    if (!response.ok) {
      throw new Error(`API request failed: ${response.status}`);
    }

    const data = await response.json();
    const text = data.candidates[0].content.parts[0].text;
    
    let cleanText = text.replace(/```json\s*|\s*```/g, '').trim();
    let jsonMatch = cleanText.match(/\{[\s\S]*\}/);
    
    if (!jsonMatch) {
      throw new Error('No valid JSON found in response');
    }
    
    let jsonStr = jsonMatch[0]
      .replace(/,(\s*[}\]])/g, '$1')
      .replace(/,(\s*,)/g, ',')
      .replace(/\n\s*/g, ' ')
      .replace(/\s+/g, ' ')
      .replace(/([{,]\s*)(\w+):/g, '$1"$2":');
    
    return JSON.parse(jsonStr);
  }, []);

  // Handle analysis start
  const startAnalysis = useCallback(async (jdText = jobDescription) => {
    if (!jdText.trim()) return;
    
    try {
      setAnalysisState(ANALYSIS_STATES.MAIN_ANALYSIS);
      setAnalysis(null);
      setEnhancedData({});
      
      // Main analysis
      const result = await performMainAnalysis(jdText);
      setAnalysis(result);
      
      // Start sequential agent processing
      agentRunnerRef.current = new SequentialAgentRunner(
        setAnalysisState,
        (agentName, agentResult) => {
          setEnhancedData(prev => ({ ...prev, [agentName]: agentResult }));
        }
      );
      
      await agentRunnerRef.current.runSequential(result);
      
    } catch (error) {
      if (error.name !== 'AbortError') {
        console.error('Analysis failed:', error);
        setAnalysisState(ANALYSIS_STATES.ERROR);
        alert('Analysis failed: ' + error.message);
      }
    }
  }, [jobDescription, performMainAnalysis]);

  // File upload handler
  const handleFileUpload = useCallback(async (event) => {
    const file = event.target.files[0];
    if (!file) return;

    try {
      const content = await processFile(file);
      setJobDescription(content);
      // Auto-start analysis for DOCX files
      if (file.name.toLowerCase().endsWith('.docx')) {
        startAnalysis(content);
      }
    } catch (error) {
      alert('Error reading file: ' + error.message);
    }
  }, [processFile, startAnalysis]);

  // Drag and drop handlers
  const handleDragOver = useCallback((e) => {
    e.preventDefault();
    setIsDragging(true);
  }, []);

  const handleDragLeave = useCallback((e) => {
    e.preventDefault();
    setIsDragging(false);
  }, []);

  const handleDrop = useCallback((e) => {
    e.preventDefault();
    setIsDragging(false);
    const files = e.dataTransfer.files;
    if (files.length > 0) {
      handleFileUpload({ target: { files } });
    }
  }, [handleFileUpload]);

  // Copy to clipboard
  const copyToClipboard = useCallback(async () => {
    if (!analysis) return;
    
    try {
      const fullData = { analysis, enhancedData };
      await navigator.clipboard.writeText(JSON.stringify(fullData, null, 2));
      setCopySuccess(true);
      setTimeout(() => setCopySuccess(false), 2000);
    } catch (err) {
      console.error('Failed to copy:', err);
    }
  }, [analysis, enhancedData]);

  // Download analysis
  const downloadAnalysis = useCallback(() => {
    if (!analysis) return;
    
    const fullData = { analysis, enhancedData };
    const dataStr = JSON.stringify(fullData, null, 2);
    const dataUri = 'data:application/json;charset=utf-8,'+ encodeURIComponent(dataStr);
    
    const exportFileDefaultName = `jd-analysis-${analysis.summary.title.replace(/[^a-z0-9]/gi, '-').toLowerCase()}.json`;
    
    const linkElement = document.createElement('a');
    linkElement.setAttribute('href', dataUri);
    linkElement.setAttribute('download', exportFileDefaultName);
    linkElement.click();
  }, [analysis, enhancedData]);

  // Cleanup on unmount
  useEffect(() => {
    return () => {
      if (abortController.current) {
        abortController.current.abort();
      }
      if (agentRunnerRef.current) {
        agentRunnerRef.current.abort();
      }
    };
  }, []);

  // Memoized components
  const QuickStats = useMemo(() => {
  if (!analysis?.metrics || !analysis?.impact) return null;

  const getStatDetails = (label) => {
    const details = {
      'Transactional': {
        title: 'Transactional Work Distribution',
        description: 'Percentage of work involving routine, repeatable tasks and processes.',
        calculation: 'Analyzed based on: operational responsibilities, data entry tasks, standard procedures, and administrative duties mentioned in the job description.',
        factors: ['Administrative tasks', 'Data processing', 'Standard procedures', 'Routine operations']
      },
      'Strategic': {
        title: 'Strategic Work Distribution', 
        description: 'Percentage of work involving planning, decision-making, and high-level analysis.',
        calculation: 'Calculated from: leadership responsibilities, business planning, strategic decision-making authority, and long-term project ownership.',
        factors: ['Strategic planning', 'Decision-making authority', 'Business analysis', 'Leadership responsibilities']
      },
      'Creative': {
        title: 'Creative Work Distribution',
        description: 'Percentage of work requiring innovation, problem-solving, and original thinking.',
        calculation: 'Derived from: innovation requirements, problem-solving demands, creative project work, and new solution development.',
        factors: ['Innovation projects', 'Problem-solving', 'Creative design', 'New solution development']
      },
      'Complexity': {
        title: 'Role Complexity Score',
        description: 'Overall complexity rating based on skill requirements, decision scope, and responsibilities.',
        calculation: 'Composite score considering: technical skill depth, decision-making impact, stakeholder management, and process complexity.',
        factors: ['Technical complexity', 'Decision impact', 'Stakeholder diversity', 'Process intricacy']
      },
      'Potential Impact': {
        title: 'Annual Financial Impact Potential',
        description: 'Estimated annual savings or value generation possible through role optimization.',
        calculation: `Calculated using multiple factors:
- Productivity gains from process improvements (${analysis.impact.productivityGains}%)
- Cost reduction from efficiency gains
- Revenue impact from strategic initiatives
- Talent retention value (${analysis.impact.retentionImpact})
- Automation and optimization opportunities`,
        factors: [
          'Process efficiency improvements',
          'Automation cost savings', 
          'Strategic initiative value',
          'Talent retention cost avoidance',
          'Productivity multiplication effects'
        ]
      },
      'FTE Impact': {
        title: 'Full-Time Equivalent Impact',
        description: 'Estimated change in workforce requirements after role optimization.',
        calculation: 'Based on: automation potential, process improvements, productivity gains, and workload redistribution analysis.',
        factors: ['Automation displacement', 'Productivity gains', 'Process optimization', 'Workload rebalancing']
      }
    };
    return details[label] || {};
  };

  const stats = [
    { icon: TrendingUp, value: `${analysis.metrics.transactionalLoad}%`, label: 'Transactional', color: 'text-blue-600' },
    { icon: Target, value: `${analysis.metrics.strategicLoad}%`, label: 'Strategic', color: 'text-purple-600' },
    { icon: Zap, value: `${analysis.metrics.creativityLoad}%`, label: 'Creative', color: 'text-orange-600' },
    { icon: BarChart3, value: analysis.metrics.complexityScore, label: 'Complexity', color: 'text-indigo-600' },
    { icon: DollarSign, value: `${Math.round(analysis.impact.annualSavings/1000)}K`, label: 'Potential Impact', color: 'text-green-600' },
    { icon: Users, value: analysis.impact.fteImpact, label: 'FTE Impact', color: 'text-teal-600' }
  ];

  return (
    <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-4 relative">
      {stats.map((stat, index) => {
        const IconComponent = stat.icon;
        const details = getStatDetails(stat.label);
        
        return (
          <div key={index} className="relative">
            <Card 
              className="text-center cursor-help transition-all duration-200 hover:shadow-lg hover:scale-105 hover:bg-blue-50"
              onMouseEnter={() => setHoveredStat(index)}
              onMouseLeave={() => setHoveredStat(null)}
            >
              <CardContent className="pt-4">
                <IconComponent className={`h-6 w-6 mx-auto mb-2 ${stat.color}`} />
                <div className="text-lg font-bold">{stat.value}</div>
                <div className="text-xs text-gray-600">{stat.label}</div>
              </CardContent>
            </Card>
            
            {/* Tooltip */}
            {hoveredStat === index && details.title && (
              <div className="absolute z-50 w-80 p-4 bg-white border border-gray-200 rounded-lg shadow-xl -top-2 left-full ml-2 transform -translate-y-1/2">
                <div className="absolute -left-2 top-1/2 transform -translate-y-1/2 w-4 h-4 bg-white border-l border-b border-gray-200 rotate-45"></div>
                
                <div className="space-y-3">
                  <div>
                    <h4 className="font-semibold text-gray-900 flex items-center gap-2">
                      <IconComponent className={`h-4 w-4 ${stat.color}`} />
                      {details.title}
                    </h4>
                    <p className="text-sm text-gray-600 mt-1">{details.description}</p>
                  </div>
                  
                  <div>
                    <h5 className="text-xs font-medium text-gray-700 mb-1">Calculation Method:</h5>
                    <p className="text-xs text-gray-600 whitespace-pre-line">{details.calculation}</p>
                  </div>
                  
                  {details.factors && details.factors.length > 0 && (
                    <div>
                      <h5 className="text-xs font-medium text-gray-700 mb-1">Key Factors:</h5>
                      <ul className="text-xs text-gray-600 space-y-0.5">
                        {details.factors.map((factor, idx) => (
                          <li key={idx} className="flex items-center gap-1">
                            <div className="w-1 h-1 bg-gray-400 rounded-full"></div>
                            {factor}
                          </li>
                        ))}
                      </ul>
                    </div>
                  )}
                </div>
              </div>
            )}
          </div>
        );
      })}
    </div>
  );
}, [analysis, hoveredStat]);

  const LoadingIndicator = useMemo(() => {
  if (analysisState === ANALYSIS_STATES.IDLE || analysisState === ANALYSIS_STATES.COMPLETE) return null;

    const getStateLabel = (state) => {
      const labels = {
        [ANALYSIS_STATES.MAIN_ANALYSIS]: 'Analyzing Job Description...',
        [ANALYSIS_STATES.WORK_DISTRIBUTION]: 'Analyzing Work Distribution...',
        [ANALYSIS_STATES.SCORE_JUSTIFICATION]: 'Analyzing Score Justifications...',
        [ANALYSIS_STATES.BANGLADESH_MARKET]: 'Analyzing Bangladesh Market...',
        [ANALYSIS_STATES.ACCESSIBILITY_DETAILS]: 'Analyzing Accessibility & Inclusion...',
        [ANALYSIS_STATES.ROLE_OPTIMIZATION]: 'Generating Role Optimization...',
        [ANALYSIS_STATES.COMPLETE]: 'Analysis Complete',
        [ANALYSIS_STATES.ERROR]: 'Analysis Failed'
      };
      return labels[state] || 'Processing...';
    };

    const getProgress = () => {
      const progressMap = {
        [ANALYSIS_STATES.MAIN_ANALYSIS]: 15,
        [ANALYSIS_STATES.WORK_DISTRIBUTION]: 30,
        [ANALYSIS_STATES.SCORE_JUSTIFICATION]: 50,
        [ANALYSIS_STATES.BANGLADESH_MARKET]: 70,
        [ANALYSIS_STATES.ACCESSIBILITY_DETAILS]: 85,
        [ANALYSIS_STATES.ROLE_OPTIMIZATION]: 95,
        [ANALYSIS_STATES.COMPLETE]: 100,
        [ANALYSIS_STATES.ERROR]: 0
      };
      return progressMap[analysisState] || 0;
    };

    return (
      <Card className="bg-gradient-to-r from-blue-50 to-purple-50">
        <CardContent className="p-6">
          <div className="flex items-center gap-3 mb-4">
            <RefreshCw className="h-6 w-6 text-blue-600 animate-spin" />
            <div className="flex-1">
              <h3 className="font-semibold text-gray-800">{getStateLabel(analysisState)}</h3>
              <p className="text-sm text-gray-600">
                {analysisState === ANALYSIS_STATES.MAIN_ANALYSIS 
                  ? 'AI is processing the complete job description...'
                  : 'Running specialized enhancement agents for deeper insights...'
                }
              </p>
            </div>
            <span className="text-sm font-medium">{getProgress()}%</span>
          </div>
          <Progress value={getProgress()} />
        </CardContent>
      </Card>
    );
  }, [analysisState]);

  const OverviewTab = useMemo(() => {
    if (!analysis) return null;

    return (
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <Card>
          <CardHeader>
            <CardTitle>Role Summary</CardTitle>
          </CardHeader>
          <CardContent>
            <h3 className="font-bold text-xl mb-2">{analysis.summary.title}</h3>
            <div className="flex gap-2 mb-4">
              <Badge variant="outline">{analysis.summary.level}</Badge>
              <Badge variant="secondary">{analysis.summary.department}</Badge>
            </div>
            
            <div className="space-y-4">
              <div>
                <h4 className="font-medium mb-2">Key Responsibilities</h4>
                <ul className="space-y-1 text-sm">
                  {analysis.summary.responsibilities.map((resp, idx) => (
                    <li key={idx} className="text-gray-600">• {resp}</li>
                  ))}
                </ul>
              </div>
              
              <div>
                <h4 className="font-medium mb-2">Required Skills</h4>
                <div className="space-y-2">
                  {analysis.summary.skills.technical.length > 0 && (
                    <div>
                      <span className="text-xs text-gray-500">Technical:</span>
                      <div className="flex flex-wrap gap-1 mt-1">
                        {analysis.summary.skills.technical.map((skill, idx) => (
                          <Badge key={idx} variant="outline" className="text-xs">{skill}</Badge>
                        ))}
                      </div>
                    </div>
                  )}
                  {analysis.summary.skills.soft.length > 0 && (
                    <div>
                      <span className="text-xs text-gray-500">Soft Skills:</span>
                      <div className="flex flex-wrap gap-1 mt-1">
                        {analysis.summary.skills.soft.map((skill, idx) => (
                          <Badge key={idx} variant="secondary" className="text-xs">{skill}</Badge>
                        ))}
                      </div>
                    </div>
                  )}
                </div>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Work Distribution & Complexity</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div>
              <div className="flex justify-between mb-2">
                <span className="text-sm font-medium">Transactional Work</span>
                <span className="font-bold">{analysis.metrics.transactionalLoad}%</span>
              </div>
              <Progress value={analysis.metrics.transactionalLoad} className="h-2 mb-2" />
              {enhancedData.workDistribution?.transactionalExplanation && (
                <Alert className="mb-3">
                  <Info className="h-4 w-4" />
                  <AlertDescription className="text-xs">
                    {enhancedData.workDistribution.transactionalExplanation}
                  </AlertDescription>
                </Alert>
              )}
            </div>
            
            <div>
              <div className="flex justify-between mb-2">
                <span className="text-sm font-medium">Strategic Work</span>
                <span className="font-bold">{analysis.metrics.strategicLoad}%</span>
              </div>
              <Progress value={analysis.metrics.strategicLoad} className="h-2 mb-2" />
              {enhancedData.workDistribution?.strategicExplanation && (
                <Alert className="mb-3">
                  <Target className="h-4 w-4" />
                  <AlertDescription className="text-xs">
                    {enhancedData.workDistribution.strategicExplanation}
                  </AlertDescription>
                </Alert>
              )}
            </div>

            <div>
              <div className="flex justify-between mb-2">
                <span className="text-sm font-medium">Creative Work</span>
                <span className="font-bold">{analysis.metrics.creativityLoad}%</span>
              </div>
              <Progress value={analysis.metrics.creativityLoad} className="h-2 mb-2" />
              {enhancedData.workDistribution?.creativeExplanation && (
                <Alert className="mb-3">
                  <Info className="h-4 w-4" />
                  <AlertDescription className="text-xs">
                    {enhancedData.workDistribution.creativeExplanation}
                  </AlertDescription>
                </Alert>
              )}
            </div>

            <div className="grid grid-cols-2 gap-4 mt-6">
              <div className="text-center p-3 bg-blue-50 rounded-lg">
                <div className="text-2xl font-bold text-blue-600">{analysis.metrics.autonomyLevel}</div>
                <div className="text-xs text-gray-500 mb-2">Autonomy Level</div>
                {enhancedData.workDistribution?.autonomyLevelExplanation && (
                  <div className="text-xs text-gray-600 text-left">
                    {enhancedData.workDistribution.autonomyLevelExplanation}
                  </div>
                )}
              </div>
              <div className="text-center p-3 bg-purple-50 rounded-lg">
                <div className="text-2xl font-bold text-purple-600">{analysis.metrics.collaborationIndex}</div>
                <div className="text-xs text-gray-500 mb-2">Collaboration</div>
                {enhancedData.workDistribution?.collaborationIndexExplanation && (
                  <div className="text-xs text-gray-600 text-left">
                    {enhancedData.workDistribution.collaborationIndexExplanation}
                  </div>
                )}
              </div>
            </div>
          </CardContent>
        </Card>
      </div>
    );
  }, [analysis, enhancedData.workDistribution]);

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 to-blue-50 p-4">
      <div className="max-w-6xl mx-auto space-y-6">
        {/* Header */}
        <div className="text-center py-6">
          <h1 className="text-4xl font-bold bg-gradient-to-r from-blue-600 to-purple-600 bg-clip-text text-transparent mb-2">
            JD Analyzer Pro
          </h1>
          <p className="text-gray-600">Sequential AI-powered job description analysis with streaming insights</p>
        </div>

        {/* Input Section */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <FileText className="h-5 w-5 text-blue-600" />
              Job Description Input
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            {/* File Upload with Drag & Drop */}
            <div 
              className={`border-2 border-dashed rounded-lg p-6 text-center transition-colors ${
                isDragging 
                  ? 'border-blue-500 bg-blue-50' 
                  : 'border-gray-300 hover:border-blue-400'
              }`}
              onDragOver={handleDragOver}
              onDragLeave={handleDragLeave}
              onDrop={handleDrop}
            >
              <Upload className="h-8 w-8 mx-auto mb-2 text-gray-400" />
              <p className="text-sm text-gray-600 mb-2">
                Drag & drop DOCX file for auto-analysis (.txt, .docx, .xlsx - max 2MB)
              </p>
              <input
                type="file"
                accept=".txt,.docx,.xlsx"
                onChange={handleFileUpload}
                className="block mx-auto text-sm text-gray-500 file:mr-4 file:py-2 file:px-4 file:rounded-full file:border-0 file:text-sm file:font-semibold file:bg-blue-50 file:text-blue-700 hover:file:bg-blue-100"
              />
            </div>

            {/* Text Input */}
            <div className="space-y-2">
              <label className="text-sm font-medium text-gray-700">
                Or paste complete job description
              </label>
              <Textarea
                placeholder="Paste the complete job description here..."
                className="min-h-[200px] border-gray-300"
                value={jobDescription}
                onChange={(e) => setJobDescription(e.target.value)}
              />
            </div>

            <div className="flex gap-2">
              <Button 
                onClick={() => startAnalysis()} 
                disabled={!jobDescription.trim() || analysisState !== ANALYSIS_STATES.IDLE}
                className="flex-1 bg-gradient-to-r from-blue-600 to-purple-600 hover:from-blue-700 hover:to-purple-700"
              >
                <Brain className="mr-2 h-4 w-4" />
                {analysisState === ANALYSIS_STATES.IDLE ? 'Analyze Job Description' : 'Analyzing...'}
              </Button>
              
              {analysis && (
                <div className="flex gap-2">
                  <Button variant="outline" onClick={downloadAnalysis}>
                    <Download className="h-4 w-4" />
                  </Button>
                  <Button 
                    variant="outline" 
                    onClick={copyToClipboard}
                    className={copySuccess ? 'bg-green-50' : ''}
                  >
                    {copySuccess ? <CheckCheck className="h-4 w-4" /> : <Copy className="h-4 w-4" />}
                  </Button>
                </div>
              )}
            </div>
          </CardContent>
        </Card>

        {/* Loading Indicator */}
        {LoadingIndicator}
        
        {/* Quick Stats */}
        {analysis && QuickStats}

        {/* Results */}
        {analysis && (
          <>
            {/* Detailed Analysis */}
            <Tabs defaultValue="overview" className="space-y-4">
              <TabsList className="grid w-full grid-cols-5">
                <TabsTrigger value="overview">Overview</TabsTrigger>
                <TabsTrigger value="analysis">Deep Analysis</TabsTrigger>
                <TabsTrigger value="market">Market Insights</TabsTrigger>
                <TabsTrigger value="suggestions">Recommendations</TabsTrigger>
                <TabsTrigger value="accessibility">Accessibility</TabsTrigger>
              </TabsList>

              <TabsContent value="overview">
                {OverviewTab}
              </TabsContent>

              <TabsContent value="analysis">
                <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                  <Card>
                    <CardHeader>
                      <CardTitle>Role Quality Assessment</CardTitle>
                    </CardHeader>
                    <CardContent className="space-y-6">
                      {Object.entries(analysis.deepAnalysis).map(([key, value]) => (
                        <div key={key}>
                          <div className="flex justify-between mb-2">
                            <span className="text-sm capitalize font-medium">
                              {key.replace(/([A-Z])/g, ' $1').trim()}
                            </span>
                            <span className="font-bold">{value.score}/100</span>
                          </div>
                          <Progress value={value.score} className="h-2 mb-2" />
                          <p className="text-xs text-gray-600 mb-2">{value.reasoning}</p>
                          
                          {enhancedData.scoreJustification?.detailedJustifications?.[key] && (
                            <Alert>
                              <Info className="h-4 w-4" />
                              <AlertDescription className="text-xs">
                                <div className="space-y-2">
                                  <div><strong>Detailed Analysis:</strong></div>
                                  <div>{enhancedData.scoreJustification.detailedJustifications[key].analysis}</div>
                                  
                                  {enhancedData.scoreJustification.detailedJustifications[key].strengths?.length > 0 && (
                                    <div>
                                      <strong>Strengths:</strong>
                                      <ul className="list-disc list-inside ml-2">
                                        {enhancedData.scoreJustification.detailedJustifications[key].strengths.map((strength, idx) => (
                                          <li key={idx}>{strength}</li>
                                        ))}
                                      </ul>
                                    </div>
                                  )}
                                  
                                  {enhancedData.scoreJustification.detailedJustifications[key].improvements?.length > 0 && (
                                    <div>
                                      <strong>Areas for Improvement:</strong>
                                      <ul className="list-disc list-inside ml-2">
                                        {enhancedData.scoreJustification.detailedJustifications[key].improvements.map((improvement, idx) => (
                                          <li key={idx}>{improvement}</li>
                                        ))}
                                      </ul>
                                    </div>
                                  )}
                                </div>
                              </AlertDescription>
                            </Alert>
                          )}
                        </div>
                      ))}
                    </CardContent>
                  </Card>

                  <Card>
                    <CardHeader>
                      <CardTitle>Analysis Flags</CardTitle>
                    </CardHeader>
                    <CardContent>
                      {analysis.flags.length > 0 ? (
                        <div className="space-y-3">
                          {analysis.flags.map((flag, idx) => (
                            <div key={idx} className={`flex items-start gap-2 p-3 rounded-lg ${
                              flag.type === 'warning' ? 'bg-orange-50' : 
                              flag.type === 'success' ? 'bg-green-50' : 'bg-blue-50'
                            }`}>
                              <AlertTriangle className={`h-4 w-4 mt-0.5 ${
                                flag.type === 'warning' ? 'text-orange-500' : 
                                flag.type === 'success' ? 'text-green-500' : 'text-blue-500'
                              }`} />
                              <div>
                                <div className="flex items-center gap-2 mb-1">
                                  <span className="text-sm font-medium">{flag.label}</span>
                                  <Badge variant="outline" className="text-xs">{flag.severity}</Badge>
                                </div>
                              </div>
                            </div>
                          ))}
                        </div>
                      ) : (
                        <div className="flex items-center gap-2 p-3 bg-green-50 rounded-lg text-green-700">
                          <CheckCircle className="h-4 w-4" />
                          <span className="text-sm">No critical issues detected</span>
                        </div>
                      )}
                    </CardContent>
                  </Card>
                </div>
              </TabsContent>

              <TabsContent value="market">
                <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                  <Card>
                    <CardHeader>
                      <CardTitle className="flex items-center gap-2">
                        <MapPin className="h-5 w-5" />
                        Bangladesh Market Analysis
                      </CardTitle>
                    </CardHeader>
                    <CardContent className="space-y-4">
                      {enhancedData.bangladeshMarket?.salaryRange ? (
                        <div className="p-3 bg-yellow-50 rounded-lg">
                          <h4 className="font-medium mb-2 flex items-center gap-2">
                            <DollarSign className="h-4 w-4" />
                            Salary Range (Bangladesh)
                          </h4>
                          <div className="text-sm text-gray-600">
                            <strong>Data Availability:</strong> {enhancedData.bangladeshMarket.salaryRange.dataAvailability}
                          </div>
                          <div className="text-xs text-gray-500">
                            <strong>Source:</strong> {enhancedData.bangladeshMarket.salaryRange.source}
                          </div>
                        </div>
                      ) : (
                        <div className="p-3 bg-gray-50 rounded-lg">
                          <h4 className="font-medium mb-2">Salary Range (Bangladesh)</h4>
                          <div className="text-sm text-gray-600">Market data loading...</div>
                        </div>
                      )}
                      
                      <div>
                        <h4 className="font-medium mb-2">Market Demand</h4>
                        <Badge variant={analysis.marketAnalysis.demandLevel === 'High' ? 'default' : 'secondary'}>
                          {analysis.marketAnalysis.demandLevel}
                        </Badge>
                      </div>

                      <div>
                        <h4 className="font-medium mb-2">Remote Compatibility</h4>
                        <div className="flex items-center gap-2">
                          <Progress value={analysis.marketAnalysis.remoteCompatibility} className="h-2 flex-1" />
                          <span className="text-sm font-medium">{analysis.marketAnalysis.remoteCompatibility}%</span>
                        </div>
                      </div>

                      {enhancedData.bangladeshMarket?.context && (
                        <Alert>
                          <MapPin className="h-4 w-4" />
                          <AlertDescription className="text-xs">
                            <div className="space-y-2">
                              <div><strong>Bangladesh Market Context:</strong></div>
                              <div>{enhancedData.bangladeshMarket.context.overview}</div>
                            </div>
                          </AlertDescription>
                        </Alert>
                      )}
                    </CardContent>
                  </Card>

                  <Card>
                    <CardHeader>
                      <CardTitle>Skills Gap Analysis</CardTitle>
                    </CardHeader>
                    <CardContent>
                      <div className="space-y-3">
                        {analysis.marketAnalysis.skillsGap.map((skill, idx) => (
                          <div key={idx} className="flex items-center gap-2 p-2 bg-yellow-50 rounded">
                            <TrendingUp className="h-4 w-4 text-yellow-600" />
                            <span className="text-sm">{skill}</span>
                          </div>
                        ))}
                      </div>
                    </CardContent>
                  </Card>
                </div>
              </TabsContent>

              <TabsContent value="suggestions">
                <div className="space-y-4">
                  {analysis.suggestions.map((suggestion, idx) => (
                    <Card key={idx}>
                      <CardContent className="pt-4">
                        <div className="flex justify-between items-start mb-3">
                          <div className="flex items-center gap-2">
                            <Badge variant="outline">{suggestion.category}</Badge>
                            <Badge variant={suggestion.priority === 'High' ? 'destructive' : 
                                          suggestion.priority === 'Medium' ? 'default' : 'secondary'}>
                              {suggestion.priority}
                            </Badge>
                            <Badge variant="outline" className="text-xs">
                              {suggestion.timeframe}
                            </Badge>
                          </div>
                        </div>
                        
                        <h3 className="font-semibold mb-2">{suggestion.action}</h3>
                        <p className="text-gray-600 text-sm mb-2">{suggestion.description}</p>
                        
                        <div className="flex items-center gap-2 text-xs text-gray-500">
                          <Clock className="h-3 w-3" />
                          <span>Impact: {suggestion.estimatedImpact}</span>
                        </div>
                      </CardContent>
                    </Card>
                  ))}

                  {enhancedData.roleOptimization && (
                    <div className="space-y-4 mt-6">
                      <h3 className="font-semibold text-lg">Additional Optimization Insights</h3>
                      
                      {enhancedData.roleOptimization.insights?.map((insight, idx) => (
                        <Alert key={idx}>
                          <Lightbulb className="h-4 w-4" />
                          <AlertDescription className="text-sm">{insight}</AlertDescription>
                        </Alert>
                      ))}

                      {enhancedData.roleOptimization.automationOpportunities && (
                        <Card>
                          <CardContent className="pt-4">
                            <h4 className="font-medium mb-3 flex items-center gap-2">
                              <Zap className="h-4 w-4" />
                              Automation Opportunities
                            </h4>
                            <ul className="space-y-2 text-sm">
                              {enhancedData.roleOptimization.automationOpportunities.map((opp, idx) => (
                                <li key={idx} className="text-gray-600">• {opp}</li>
                              ))}
                            </ul>
                          </CardContent>
                        </Card>
                      )}
                    </div>
                  )}
                </div>
              </TabsContent>

              <TabsContent value="accessibility">
                <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                  <Card>
                    <CardHeader>
                      <CardTitle className="flex items-center gap-2">
                        <Shield className="h-5 w-5" />
                        Inclusion Assessment
                      </CardTitle>
                    </CardHeader>
                    <CardContent>
                      <div className="mb-4">
                        <div className="flex justify-between mb-2">
                          <span className="text-sm">Inclusion Score</span>
                          <span className="font-bold">{analysis.accessibility.inclusionScore}/100</span>
                        </div>
                        <Progress value={analysis.accessibility.inclusionScore} className="h-2 mb-3" />
                        
                        {enhancedData.accessibilityDetails?.inclusionAnalysis && (
                          <Alert>
                            <Shield className="h-4 w-4" />
                            <AlertDescription className="text-xs">
                              <div className="space-y-2">
                                <div><strong>Score Analysis:</strong> {enhancedData.accessibilityDetails.inclusionAnalysis.scoreBreakdown}</div>
                                <div><strong>Language Assessment:</strong> {enhancedData.accessibilityDetails.inclusionAnalysis.languageAssessment}</div>
                              </div>
                            </AlertDescription>
                          </Alert>
                        )}
                      </div>

                      {analysis.accessibility.biasFlags.length > 0 && (
                        <div className="mb-4">
                          <h4 className="font-medium mb-2 text-red-600">Bias Flags</h4>
                          <div className="space-y-2">
                            {analysis.accessibility.biasFlags.map((flag, idx) => (
                              <div key={idx} className="flex items-center gap-2 p-2 bg-red-50 rounded">
                                <AlertTriangle className="h-4 w-4 text-red-500" />
                                <span className="text-sm">{flag}</span>
                              </div>
                            ))}
                          </div>
                        </div>
                      )}
                    </CardContent>
                  </Card>

                  <Card>
                    <CardHeader>
                      <CardTitle className="flex items-center gap-2">
                        <Globe className="h-5 w-5" />
                        Diversity Opportunities
                      </CardTitle>
                    </CardHeader>
                    <CardContent>
                      <div className="space-y-3 mb-6">
                        {analysis.accessibility.diversityOpportunities.map((opportunity, idx) => (
                          <div key={idx} className="flex items-start gap-2 p-3 bg-blue-50 rounded">
                            <CheckCircle className="h-4 w-4 text-blue-600 mt-0.5" />
                            <span className="text-sm">{opportunity}</span>
                          </div>
                        ))}
                      </div>

                      {enhancedData.accessibilityDetails?.improvementRecommendations && (
                        <div className="space-y-4">
                          <h4 className="font-medium">Improvement Recommendations</h4>
                          
                          {enhancedData.accessibilityDetails.improvementRecommendations.languageChanges && (
                            <Alert>
                              <Globe className="h-4 w-4" />
                              <AlertDescription className="text-xs">
                                <div><strong>Language Improvements:</strong></div>
                                <ul className="list-disc list-inside ml-2">
                                  {enhancedData.accessibilityDetails.improvementRecommendations.languageChanges.map((change, idx) => (
                                    <li key={idx}>{change}</li>
                                  ))}
                                </ul>
                              </AlertDescription>
                            </Alert>
                          )}
                        </div>
                      )}
                    </CardContent>
                  </Card>
                </div>
              </TabsContent>
            </Tabs>

            {/* Impact Summary */}
            <Card className="bg-gradient-to-r from-blue-50 to-purple-50">
              <CardHeader>
                <CardTitle className="text-center">Expected Impact Summary</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-6 text-center">
                  <div>
                    <div className="text-3xl font-bold text-blue-600 mb-2">
                      {analysis.impact.productivityGains}%
                    </div>
                    <div className="text-sm text-gray-600">Productivity Gains</div>
                  </div>
                  <div>
                    <div className="text-3xl font-bold text-green-600 mb-2">
                      ৳{(analysis.impact.annualSavings/1000).toFixed(0)}K
                    </div>
                    <div className="text-sm text-gray-600">Annual Savings</div>
                  </div>
                  <div>
                    <div className="text-3xl font-bold text-purple-600 mb-2">
                      {analysis.impact.fteImpact}
                    </div>
                    <div className="text-sm text-gray-600">FTE Impact</div>
                  </div>
                </div>
                <div className="mt-4 p-3 bg-white rounded-lg">
                  <div className="flex items-center gap-2 text-sm">
                    <MessageSquare className="h-4 w-4 text-blue-600" />
                    <span className="font-medium">Retention Impact:</span>
                    <span className="text-gray-600">{analysis.impact.retentionImpact}</span>
                  </div>
                </div>
              </CardContent>
            </Card>
          </>
        )}
      </div>
    </div>
  );
};


export default JDAnalyzer;