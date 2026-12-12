
import { Express, Request, Response } from 'express';
import { Firestore } from 'firebase-admin/firestore';
import { GoogleGenAI, Type } from "@google/genai";
import { logger } from '../services/FirestoreService';

const ai = new GoogleGenAI({
  apiKey: process.env.GEMINI_API_KEY,
  httpOptions: {
    headers: {
      'User-Agent': 'aistudio-build',
    }
  }
});

export function registerV2AiRoutes(app: Express, db: Firestore | null) {
  
  // --- AI DOCUMENT REVIEW ---
  app.post('/api/v2/ai/review-document', async (req: Request, res: Response) => {
    try {
      const { documentContent, documentType } = req.body;
      
      const response = await ai.models.generateContent({
        model: "gemini-2.0-flash",
        contents: `Review this ${documentType || 'trust document'} and identify key risks, clauses, and missing information. 
        Return the result in JSON format with fields: summary, risks (array), clauses (array), and missingInfo (array).
        
        Document Content:
        ${documentContent}`,
        config: {
          responseMimeType: "application/json",
          responseSchema: {
            type: Type.OBJECT,
            properties: {
              summary: { type: Type.STRING },
              risks: { type: Type.ARRAY, items: { type: Type.STRING } },
              clauses: { type: Type.ARRAY, items: { type: Type.STRING } },
              missingInfo: { type: Type.ARRAY, items: { type: Type.STRING } }
            }
          }
        }
      });

      res.json(JSON.parse(response.text));
    } catch (error) {
      logger.error('AI Document Review failed', { error });
      res.status(500).json({ error: 'AI Review failed' });
    }
  });

  // --- NATURAL LANGUAGE LOG SEARCH ---
  app.post('/api/v2/ai/search-logs', async (req: Request, res: Response) => {
    try {
      const { query, logsContext } = req.body;
      
      const response = await ai.models.generateContent({
        model: "gemini-2.0-flash",
        contents: `Based on the following audit logs, answer the user query: "${query}"
        Focus on identifying patterns, anomalies, or specific actors.
        
        Logs Context:
        ${JSON.stringify(logsContext)}`,
        config: {
          systemInstruction: "You are an expert security analyst for a sovereign trust system. Provide concise, actionable insights based on the logs provided."
        }
      });

      res.json({ answer: response.text });
    } catch (error) {
      logger.error('AI Log Search failed', { error });
      res.status(500).json({ error: 'AI Log Search failed' });
    }
  });

  // --- AI RISK ASSESSMENT ---
  app.get('/api/v2/ai/risk-assessment', async (req: Request, res: Response) => {
    try {
      // In a real app, we'd fetch system state from Firestore
      // For this demo, we'll provide a synthetic assessment based on recent "system metrics"
      
      const response = await ai.models.generateContent({
        model: "gemini-2.0-flash",
        contents: "Perform a high-level risk assessment for a Sovereign Trust platform. Consider identity, treasury, and compliance vectors.",
        config: {
          systemInstruction: "Provide a structured risk score (0-100) and top 3 priorities.",
          responseMimeType: "application/json",
          responseSchema: {
            type: Type.OBJECT,
            properties: {
              riskScore: { type: Type.NUMBER },
              status: { type: Type.STRING },
              priorities: { type: Type.ARRAY, items: { type: Type.STRING } },
              analysis: { type: Type.STRING }
            }
          }
        }
      });

      res.json(JSON.parse(response.text));
    } catch (error) {
      logger.error('AI Risk Assessment failed', { error });
      res.status(500).json({ error: 'AI Risk Assessment failed' });
    }
  });

  // --- AI WORKFLOW RECOMMENDATIONS ---
  app.post('/api/v2/ai/recommend-workflows', async (req: Request, res: Response) => {
    try {
      const { systemState } = req.body;
      
      const response = await ai.models.generateContent({
        model: "gemini-2.0-flash",
        contents: `Based on this system state, recommend 3 optimized workflows to improve platform efficiency or security.
        System State:
        ${JSON.stringify(systemState)}`,
        config: {
          responseMimeType: "application/json",
          responseSchema: {
            type: Type.OBJECT,
            properties: {
              recommendations: {
                type: Type.ARRAY,
                items: {
                  type: Type.OBJECT,
                  properties: {
                    title: { type: Type.STRING },
                    description: { type: Type.STRING },
                    impact: { type: Type.STRING }
                  }
                }
              }
            }
          }
        }
      });

      res.json(JSON.parse(response.text));
    } catch (error) {
      logger.error('AI Workflow Recommendation failed', { error });
      res.status(500).json({ error: 'AI Recommendation failed' });
    }
  });

  // --- AI TRUST COPILOT ---
  app.post('/api/v2/ai/copilot', async (req: Request, res: Response) => {
    try {
      const { message, context } = req.body;
      
      const response = await ai.models.generateContent({
        model: "gemini-2.0-flash",
        contents: `You are the Sovereign Trust Copilot. Answer the following user request based on the platform context provided.
        
        Platform Context:
        ${JSON.stringify(context)}
        
        User Request: "${message}"`,
        config: {
          systemInstruction: "Provide concise, grounded, and professional advice. Always clarify that you are an AI assistant providing decision support, not legal or fiduciary advice."
        }
      });

      res.json({ answer: response.text });
    } catch (error) {
      logger.error('Copilot failed', { error });
      res.status(500).json({ error: 'Copilot interaction failed' });
    }
  });

  // --- AI COMPLIANCE ANALYST ---
  app.post('/api/v2/ai/compliance-analysis', async (req: Request, res: Response) => {
    try {
      const { auditData } = req.body;
      
      const response = await ai.models.generateContent({
        model: "gemini-2.0-flash",
        contents: `Perform a deep compliance audit on these platform events. Identify suspicious patterns (AML/KYC), policy violations, and missing approvals.
        
        Events:
        ${JSON.stringify(auditData)}`,
        config: {
          responseMimeType: "application/json",
          responseSchema: {
            type: Type.OBJECT,
            properties: {
              riskLevel: { type: Type.STRING },
              findings: { 
                type: Type.ARRAY, 
                items: { 
                  type: Type.OBJECT,
                  properties: {
                    type: { type: Type.STRING },
                    severity: { type: Type.STRING },
                    description: { type: Type.STRING },
                    recommendation: { type: Type.STRING }
                  }
                } 
              },
              auditReadinessScore: { type: Type.NUMBER }
            }
          }
        }
      });

      res.json(JSON.parse(response.text));
    } catch (error) {
      logger.error('Compliance Analysis failed', { error });
      res.status(500).json({ error: 'Compliance analysis failed' });
    }
  });

  // --- TREASURY & ASSET INTELLIGENCE ---
  app.post('/api/v2/ai/treasury-intel', async (req: Request, res: Response) => {
    try {
      const { treasuryState, assetState } = req.body;
      
      const response = await ai.models.generateContent({
        model: "gemini-2.0-flash",
        contents: `Analyze the following treasury and digital asset states. Provide liquidity forecasts, settlement optimizations, and portfolio risk assessments.
        
        Treasury: ${JSON.stringify(treasuryState)}
        Digital Assets: ${JSON.stringify(assetState)}`,
        config: {
          responseMimeType: "application/json",
          responseSchema: {
            type: Type.OBJECT,
            properties: {
              liquidityForecast: { type: Type.STRING },
              optimizationSuggestions: { type: Type.ARRAY, items: { type: Type.STRING } },
              assetRiskScores: { type: Type.ARRAY, items: { 
                type: Type.OBJECT,
                properties: {
                  asset: { type: Type.STRING },
                  riskScore: { type: Type.NUMBER },
                  analysis: { type: Type.STRING }
                }
              } }
            }
          }
        }
      });

      res.json(JSON.parse(response.text));
    } catch (error) {
      logger.error('Treasury Intel failed', { error });
      res.status(500).json({ error: 'Treasury intelligence failed' });
    }
  });

  // --- EXECUTIVE BRIEFING ---
  app.get('/api/v2/ai/executive-briefing', async (req: Request, res: Response) => {
    try {
      const response = await ai.models.generateContent({
        model: "gemini-2.0-flash",
        contents: "Generate a daily executive briefing for a Sovereign Trust platform. Summarize health, risk, and growth.",
        config: {
          responseMimeType: "application/json",
          responseSchema: {
            type: Type.OBJECT,
            properties: {
              briefingDate: { type: Type.STRING },
              operationalHealth: { type: Type.STRING },
              growthMetrics: { type: Type.STRING },
              criticalPriorities: { type: Type.ARRAY, items: { type: Type.STRING } },
              sentimentAnalysis: { type: Type.STRING }
            }
          }
        }
      });

      res.json(JSON.parse(response.text));
    } catch (error) {
      logger.error('Executive Briefing failed', { error });
      res.status(500).json({ error: 'Executive briefing failed' });
    }
  });
}
