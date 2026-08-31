import { Controller, Post, Body, BadRequestException, UnauthorizedException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service.js';
import { Role } from '@prisma/client';
import { JwtService } from '@nestjs/jwt';
import * as bcrypt from 'bcrypt';

@Controller('auth')
export class AuthController {
  constructor(
    private readonly prisma: PrismaService,
    private readonly jwtService: JwtService
  ) {}

  @Post('setup')
  async activateAccount(@Body() body: { instId: string; phone: string; password: string }) {
    const { instId, password } = body;
    const isStudent = /^STD\d{3,4}$/.test(instId.toUpperCase());
    const isStaff = /^STF\d{3}$/.test(instId.toUpperCase());
    
    if (!isStudent && !isStaff) {
      throw new BadRequestException('Invalid Institutional ID Format for setup.');
    }

    const user = await this.prisma.user.findFirst({
      where: { email: `${instId.toLowerCase()}@institution.edu` }
    });

    if (!user) {
      throw new UnauthorizedException('Institutional ID is not provisioned. Contact Administration.');
    }

    if (user.role === Role.ADMIN) {
      throw new UnauthorizedException('Administrator accounts cannot be self-activated.');
    }

    if (user.isActivated) {
      throw new BadRequestException('Your account is already activated. Please use the normal login.');
    }

    const hashedPassword = await bcrypt.hash(password, 10);

    await this.prisma.user.update({
      where: { id: user.id },
      data: { password: hashedPassword, isActivated: true }
    });

    return { success: true, message: 'Account activated successfully.' };
  }

  @Post('login')
  async login(@Body() body: { instId: string; password: string; expectedRole?: Role }) {
    const { instId, password, expectedRole } = body;

    const isStudent = /^STD\d{3,4}$/.test(instId.toUpperCase());
    const isStaff = /^STF\d{3}$/.test(instId.toUpperCase());
    const isAdmin = /^ADM\d{3}$/.test(instId.toUpperCase());

    if (!isStudent && !isStaff && !isAdmin) {
      throw new BadRequestException('Invalid Institutional ID Format.');
    }

    const user = await this.prisma.user.findFirst({
      where: { email: `${instId.toLowerCase()}@institution.edu` }
    });

    if (!user) {
      throw new UnauthorizedException('Invalid credentials.');
    }

    if (!user.isActivated) {
      throw new UnauthorizedException('Account not activated. Please perform first-time setup.');
    }

    if (expectedRole && user.role !== expectedRole) {
      throw new UnauthorizedException('Unauthorized access for this portal.');
    }

    const isPasswordValid = await bcrypt.compare(password, user.password);
    if (!isPasswordValid) {
      throw new UnauthorizedException('Invalid credentials.');
    }

    const payload = { sub: user.id, email: user.email, role: user.role, name: user.name, department: user.department };
    const accessToken = await this.jwtService.signAsync(payload);

    return {
      accessToken,
      role: user.role
    };
  }
}
