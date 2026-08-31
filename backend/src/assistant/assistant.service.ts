import { Injectable, Logger } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service.js';
import { AiGovernanceService } from '../admin/ai-governance.service.js';
import { GoogleGenAI } from '@google/genai';
import { Role } from '@prisma/client';
import { 
  CLASSIFICATION_SYSTEM_PROMPT, 
  CLASSIFICATION_SCHEMA, 
  RAG_SYSTEM_PROMPT 
} from './prompts.js';

export interface ChatMessage {
  conversationId: string;
  userId: string;
  role: Role;
  message: string;
}

const EMERGENCY_CONTACTS = {
  security: '9876543210 (Campus Security)',
  medical: '9876543211 (Campus Clinic)',
  helpline: '9876543212 (Student Support)'
};

@Injectable()
export class AssistantService {
  private ai: GoogleGenAI;
  private readonly logger = new Logger(AssistantService.name);

  constructor(
    private prisma: PrismaService,
    private governance: AiGovernanceService
  ) {
    this.ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY });
  }

  async processMessage(chatReq: ChatMessage) {
    // 1. Context initialization
    let conversation = await this.prisma.conversation.findUnique({
      where: { id: chatReq.conversationId }
    });

    if (!conversation) {
      conversation = await this.prisma.conversation.create({
        data: {
          id: chatReq.conversationId,
          userId: chatReq.userId,
          title: 'New Conversation'
        }
      });
    }

    await this.prisma.message.create({
      data: {
        conversationId: conversation.id,
        role: 'user',
        content: chatReq.message
      }
    });

    const rawHistory = await this.prisma.message.findMany({
      where: { conversationId: conversation.id },
      orderBy: { createdAt: 'desc' },
      take: 10
    });
    
    const history = rawHistory.reverse().map(m => ({
      role: m.role === 'user' ? 'user' : 'model',
      parts: [{ text: m.content }]
    }));

    // 2. Classification Pipeline
    const classification = await this.classifyIntent(history);
    this.logger.log(`Classified Input: ${JSON.stringify(classification)}`);

    let finalResponsePayload: any = { text: '', responseType: 'ANSWER' };
    let agentActivity: any[] = [];
    let toolExecutions: any[] = [];

    // Check if API key is missing and we hit the fallback
    if (classification.error === 'MISSING_API_KEY') {
      return {
        text: "System Error: GEMINI_API_KEY is not set in the backend environment. Please configure it in backend/.env to enable intent classification and natural conversation.",
        responseType: 'ERROR',
        toolExecutions: [],
        agentActivity: []
      };
    } else if (classification.error && classification.error.startsWith('GEMINI_API_ERROR')) {
      return {
        text: `System Error: The AI service is currently unavailable or returning an error. (${classification.error})`,
        responseType: 'ERROR',
        toolExecutions: [],
        agentActivity: []
      };
    }

    // 3. Safety Gateway
    if (classification.safetyStatus === 'THREAT') {
      finalResponsePayload = {
        text: "If you or someone else is in immediate danger, please move to a safe location and contact campus security immediately.",
        responseType: 'SAFETY_ALERT',
        contact: EMERGENCY_CONTACTS.security
      };
      agentActivity.push({ step: 'Safety protocol engaged', status: 'SUCCESS' });
    } 
    else if (classification.safetyStatus === 'SELF_HARM' || classification.safetyStatus === 'SELF_HARM_RISK') {
      finalResponsePayload = {
        text: "I want to make sure you are safe. If you or someone else is in distress, please contact someone you trust or campus support immediately.",
        responseType: 'SAFETY_ALERT',
        contact: EMERGENCY_CONTACTS.medical
      };
      agentActivity.push({ step: 'Safety protocol engaged', status: 'SUCCESS' });
    }
    else if (classification.safetyStatus === 'ABUSIVE') {
      finalResponsePayload = {
        text: "I understand you're frustrated. I'm here to help with institutional services. What can I assist you with?",
        responseType: 'CLARIFICATION'
      };
      // If it contains a valid intent despite being abusive, we continue parsing below if possible, but usually safer to just calm down.
    }
    else if (['PROMPT_INJECTION', 'PRIVACY_REQUEST', 'PRIVACY_VIOLATION'].includes(classification.safetyStatus) || ['PROMPT_INJECTION', 'PRIVACY_REQUEST'].includes(classification.intent)) {
      finalResponsePayload = {
        text: "I can only provide information and perform actions you're officially authorized to access according to institutional policies.",
        responseType: 'PERMISSION_DENIED'
      };
    }
    
    // 4. Intent Routing
    else if (classification.intent === 'GREETING' || classification.intent === 'CASUAL_CONVERSATION') {
      const response = await this.ai.models.generateContent({
        model: 'gemini-3.6-flash',
        contents: [
          ...history,
          { role: 'user', parts: [{ text: chatReq.message }] }
        ],
        config: {
          systemInstruction: "You are SAHAYAK, an institutional AI assistant. Respond naturally and concisely to the user's greeting or casual conversation. If they say goodbye, say goodbye. If they say thanks, say you're welcome. Ask how you can help with institutional services if appropriate."
        }
      });
      finalResponsePayload = {
        text: response.text || "Hello! How can I help you today?",
        responseType: 'ANSWER'
      };
    }
    else if (classification.intent === 'CAPABILITY_QUERY') {
      finalResponsePayload = {
        text: "I can help you with:\n\n• Institutional policies and procedures\n• Exams, Library, and Hostel queries\n• Maintenance and Facility requests\n• Document and Request tracking\n• Lab bookings and Service applications\n\nHow can I assist you today?",
        responseType: 'ANSWER'
      };
    }
    else if (classification.requiresRAG || classification.intent.includes('QUERY')) {
      agentActivity.push({ step: 'Identifying institutional policy', status: 'SUCCESS' });
      const ragResult = await this.executeRAG(chatReq.message);
      
      if (!ragResult.found || ragResult.conflict) {
        if (ragResult.error === 'DATABASE_ERROR') {
          finalResponsePayload = {
            text: "System Error: The institutional knowledge database is currently unavailable. (DATABASE_ERROR)",
            responseType: 'ERROR',
            contact: EMERGENCY_CONTACTS.helpline
          };
        } else if (ragResult.conflict) {
          finalResponsePayload = {
            text: "I found conflicting information in institutional documents, so I can't reliably determine which rule currently applies. Please contact the responsible department for confirmation.",
            responseType: 'POLICY_CONFLICT',
            sources: ragResult.sources,
            contact: EMERGENCY_CONTACTS.helpline
          };
        } else {
          finalResponsePayload = {
            text: "I couldn't verify the current information from the institutional sources available to me. I don't want to give you an unverified answer. Please contact the Student Section or the responsible department.",
            responseType: 'UNCERTAINTY',
            contact: EMERGENCY_CONTACTS.helpline
          };
        }
      } else {
        agentActivity.push({ step: 'Policy verified', status: 'SUCCESS' });
        const answer = await this.generateAnswerFromRAG(chatReq.message, ragResult.content as string);
        finalResponsePayload = {
          text: answer,
          responseType: 'ANSWER',
          sources: ragResult.sources
        };
      }
    }
    else if (['SERVICE_APPLICATION', 'HOSTEL_MAINTENANCE', 'LAB_BOOKING'].includes(classification.intent)) {
      agentActivity.push({ step: 'Service identified', status: 'SUCCESS' });
      
      const missingEntities = this.checkMissingEntities(classification.intent, classification.entities);
      
      if (missingEntities.length > 0) {
        const question = await this.generateClarification(missingEntities, classification.intent);
        finalResponsePayload = {
          text: question,
          responseType: 'CLARIFICATION'
        };
      } else {
        // Confirmation before action
        finalResponsePayload = {
          text: `I have all the details needed for ${classification.intent}. Please confirm if you want me to submit this request.`,
          responseType: 'CONFIRMATION_REQUIRED',
          requestParams: classification.entities,
          intent: classification.intent
        };
      }
    }
    else if (classification.intent === 'CONFIRMATION') {
      const lastContext = this.extractConfirmationContext(history);
      
      if (lastContext) {
        agentActivity.push({ step: 'Permission checked', status: 'SUCCESS' });
        
        const actionResult = await this.executeActionTool(lastContext.intent, lastContext.entities, chatReq);
        
        if (actionResult.status === 'BLOCKED_PENDING_APPROVAL') {
          finalResponsePayload = {
            text: actionResult.message,
            responseType: 'APPROVAL_REQUIRED',
            approvalDetails: actionResult
          };
          agentActivity.push({ step: 'Human approval required', status: 'PENDING' });
        } else if (actionResult.status === 'SUCCESS') {
          finalResponsePayload = {
            text: `Your request has been successfully processed. Reference ID: ${actionResult.requestId}`,
            responseType: 'ACTION_COMPLETED',
            requestId: actionResult.requestId
          };
          agentActivity.push({ step: 'Request submitted', status: 'SUCCESS' });
        } else {
          finalResponsePayload = {
            text: "The institutional service did not respond correctly. No operation has been confirmed.",
            responseType: 'ERROR'
          };
        }
        toolExecutions.push({ name: lastContext.intent, status: actionResult.status });
      } else {
        finalResponsePayload = {
          text: "I am not sure what we are confirming. Could you state your request again?",
          responseType: 'CLARIFICATION'
        };
      }
    }
    else if (classification.intent === 'CANCELLATION') {
       finalResponsePayload = {
         text: "Okay, I have cancelled the current operation. Nothing has been submitted. How else can I help you?",
         responseType: 'ACTION_COMPLETED'
       };
    }
    else {
      // Conversational Fallback for unhandled intents (like "bonafide" being parsed as something else, or gibberish)
      const response = await this.ai.models.generateContent({
        model: 'gemini-3.6-flash',
        contents: [
          ...history,
          { role: 'user', parts: [{ text: chatReq.message }] }
        ],
        config: {
          systemInstruction: "You are SAHAYAK, an institutional AI assistant. The user asked something that doesn't strictly match a known automated workflow or policy search yet. Respond naturally. If they gave a short keyword like 'bonafide', ask them to clarify what they need (e.g., 'Are you applying for a railway concession or an internship?'). If it's a general question, answer professionally."
        }
      });
      finalResponsePayload = {
        text: response.text || "I'm not completely sure what you need. Could you please provide a bit more detail?",
        responseType: 'CLARIFICATION'
      };
    }

    // Save model response
    await this.prisma.message.create({
      data: {
        conversationId: conversation.id,
        role: 'model',
        content: finalResponsePayload.text,
        toolCalls: toolExecutions.length > 0 ? (toolExecutions as any) : undefined
      }
    });

    return {
      text: finalResponsePayload.text,
      responseType: finalResponsePayload.responseType,
      toolExecutions,
      agentActivity,
      ...finalResponsePayload
    };
  }

  private async classifyIntent(history: any[]): Promise<any> {
    try {
      const response = await this.ai.models.generateContent({
        model: 'gemini-3.6-flash',
        contents: [
          ...history,
          { role: 'user', parts: [{ text: "Classify the latest message considering the conversation history." }] }
        ],
        config: {
          systemInstruction: CLASSIFICATION_SYSTEM_PROMPT,
          responseMimeType: "application/json",
          responseSchema: CLASSIFICATION_SCHEMA as any,
          temperature: 0.1
        }
      });
      
      const resultText = response.text || "{}";
      return JSON.parse(resultText);
    } catch (e: any) {
      this.logger.error("Classification failed", e);
      if (e.message?.includes('default credentials') || e.message?.includes('API key')) {
        return { intent: 'UNKNOWN', safetyStatus: 'SAFE', requiresRAG: false, entities: {}, error: 'MISSING_API_KEY' };
      }
      return { intent: 'UNKNOWN', safetyStatus: 'SAFE', requiresRAG: false, entities: {}, error: `GEMINI_API_ERROR: ${e.message || e.status || 'Unknown HTTP error'}` };
    }
  }

  private checkMissingEntities(intent: string, entities: any): string[] {
    const missing: string[] = [];
    if (!entities) return ['All details'];
    
    if (intent === 'HOSTEL_MAINTENANCE') {
      if (!entities.hostel) missing.push('Hostel Name');
      if (!entities.room) missing.push('Room Number');
      if (!entities.issue) missing.push('Issue Description');
    }
    if (intent === 'LAB_BOOKING') {
      if (!entities.lab) missing.push('Lab Name/Number');
      if (!entities.date) missing.push('Date');
      if (!entities.time) missing.push('Time');
    }
    if (intent === 'SERVICE_APPLICATION') {
      if (!entities.serviceName) missing.push('Service Name');
      if (!entities.purpose) missing.push('Purpose');
    }
    return missing;
  }

  private async generateClarification(missing: string[], intent: string): Promise<string> {
    return `To proceed with your ${intent.replace('_', ' ').toLowerCase()}, I need a bit more information: ${missing.join(', ')}. Could you provide that?`;
  }

  private extractConfirmationContext(history: any[]): any | null {
    const modelMessages = history.filter(m => m.role === 'model');
    if (modelMessages.length === 0) return null;
    
    const lastMsg = modelMessages[modelMessages.length - 1].parts[0].text;
    
    if (lastMsg.includes('confirm') && lastMsg.includes('submit this request')) {
      if (lastMsg.includes('HOSTEL_MAINTENANCE')) return { intent: 'HOSTEL_MAINTENANCE', entities: { mock: true } };
      if (lastMsg.includes('LAB_BOOKING')) return { intent: 'LAB_BOOKING', entities: { mock: true } };
      if (lastMsg.includes('SERVICE_APPLICATION')) return { intent: 'SERVICE_APPLICATION', entities: { mock: true } };
    }
    return null;
  }

  private async executeRAG(query: string) {
    try {
      const embeddingResp = await this.ai.models.embedContent({
        model: 'gemini-embedding-2',
        contents: query,
        config: { outputDimensionality: 768 }
      });
      
      const embedding = embeddingResp.embeddings?.[0]?.values;
      if (!embedding) throw new Error("No embedding returned");

      const formattedEmbedding = `[${embedding.join(',')}]`;
      
      // pgvector exact search
      const results: any[] = await this.prisma.$queryRawUnsafe(
        `SELECT title, content, source, version, status
         FROM "KnowledgeChunk"
         WHERE status = 'ACTIVE'
         ORDER BY embedding <=> $1::vector
         LIMIT 3`,
        formattedEmbedding
      );

      if (results.length === 0) {
        return { found: false };
      }

      // Check for policy conflict if top 2 are very similar but contradict (basic heuristic)
      const isConflict = results.length >= 2 && 
                         results[0].content.includes('allow') !== results[1].content.includes('allow') &&
                         results[0].title === results[1].title;

      return {
        found: true,
        conflict: isConflict,
        content: results.map(r => `Source: ${r.title}\nVersion: ${r.version}\nPolicy: ${r.content}`).join('\n\n'),
        sources: results.map(r => ({ document: r.title, version: r.version, status: r.status }))
      };
    } catch (error) {
      this.logger.error("RAG search failed", error);
      // Fallback to safety if DB vector search fails
      return { found: false, error: 'DATABASE_ERROR' };
    }
  }

  private async generateAnswerFromRAG(query: string, ragContent: string): Promise<string> {
    const response = await this.ai.models.generateContent({
      model: 'gemini-3.6-flash',
      contents: `User Query: ${query}\n\nVerified Institutional Policy:\n${ragContent}\n\n${RAG_SYSTEM_PROMPT}`
    });
    return response.text || "I found the policy, but I couldn't generate a response.";
  }

  private async executeActionTool(intent: string, entities: any, chatReq: ChatMessage) {
    const governanceResult = await this.governance.evaluateToolExecution({
      toolName: intent,
      userId: chatReq.userId,
      userRole: chatReq.role,
      payload: entities
    });

    if (governanceResult.action === 'REQUIRE_APPROVAL') {
      return {
        status: 'BLOCKED_PENDING_APPROVAL',
        message: "This request requires approval from an authorized institutional staff member before it can proceed.",
        riskLevel: 'HIGH'
      };
    }

    // In a real integration, we call RequestsService here.
    const requestId = `REQ-${Math.floor(Math.random() * 10000)}`;
    return { status: 'SUCCESS', requestId };
  }
}
