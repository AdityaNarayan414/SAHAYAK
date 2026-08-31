import { Injectable, ForbiddenException, BadRequestException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service.js';
import { Role, RiskLevel } from '@prisma/client';

export interface ToolExecutionRequest {
  toolName: string;
  userId: string;
  userRole: Role;
  payload: any;
}

@Injectable()
export class AiGovernanceService {
  constructor(private prisma: PrismaService) {}

  /**
   * Core Human-in-the-Loop Gateway
   * Intercepts all AI Tool executions and evaluates risk and approval requirements.
   */
  async evaluateToolExecution(req: ToolExecutionRequest) {
    const tool = await this.prisma.aiToolConfig.findUnique({
      where: { name: req.toolName }
    });

    if (!tool) {
      throw new BadRequestException(`Tool ${req.toolName} is not registered in the system.`);
    }

    if (!tool.status) {
      throw new ForbiddenException(`Tool ${req.toolName} is currently disabled by the Administrator.`);
    }

    if (tool.allowedRoles.length > 0 && !tool.allowedRoles.includes(req.userRole)) {
      throw new ForbiddenException(`User role ${req.userRole} is not permitted to execute ${req.toolName}.`);
    }

    // Determine Execution Path based on Risk and Approval Configuration
    if (tool.requiresApproval || tool.riskLevel === RiskLevel.HIGH) {
      return {
        action: 'REQUIRE_APPROVAL',
        reason: 'Human approval is required for this action.',
        risk: tool.riskLevel
      };
    }

    if (tool.riskLevel === RiskLevel.MEDIUM) {
      // Potentially route through a conditional check or workflow stage
      return {
        action: 'REQUIRE_APPROVAL',
        reason: 'Medium risk actions require staff review.',
        risk: tool.riskLevel
      };
    }

    // Low risk, no approval required -> Execute immediately
    return {
      action: 'EXECUTE_IMMEDIATELY',
      reason: 'Low risk action. Execution permitted.',
      risk: tool.riskLevel
    };
  }

  async getAllTools() {
    return this.prisma.aiToolConfig.findMany({
      orderBy: { name: 'asc' }
    });
  }

  async updateToolConfig(id: string, updates: any) {
    return this.prisma.aiToolConfig.update({
      where: { id },
      data: updates
    });
  }
}
