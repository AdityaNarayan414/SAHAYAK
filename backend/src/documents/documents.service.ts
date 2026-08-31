import { Injectable } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service.js';

@Injectable()
export class DocumentsService {
  constructor(private prisma: PrismaService) {}

  async uploadDocument(userId: string, name: string, category: string, fileData: any) {
    // In a real application, we would upload to S3/Cloud Storage here.
    // For this demonstration, we'll store a mock URL.
    return this.prisma.document.create({
      data: {
        userId,
        name,
        category,
        url: 'https://storage.example.com/mock-url/' + Math.random().toString(36).substring(7),
        status: 'PENDING'
      }
    });
  }

  async findStudentDocuments(userId: string) {
    return this.prisma.document.findMany({
      where: { userId },
      orderBy: { createdAt: 'desc' }
    });
  }
}
