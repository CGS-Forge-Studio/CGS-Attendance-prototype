import { Injectable, UnauthorizedException } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import * as bcrypt from 'bcryptjs';
import { PrismaService } from '../prisma/prisma.service';
import { LoginDto } from './dto/login.dto';

@Injectable()
export class AuthService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly jwtService: JwtService,
  ) {}

  async login(dto: LoginDto) {
    const email = dto.email.trim().toLowerCase();
    const user = await this.prisma.user.findUnique({
      where: { email },
      include: {
        student: {
          select: { rollNumber: true },
        },
      },
    });

    if (!user) {
      throw new UnauthorizedException('Invalid email or password.');
    }

    let isValid = false;
    if (user.password.startsWith('$2a$') || user.password.startsWith('$2b$') || user.password.startsWith('$2y$')) {
      isValid = await bcrypt.compare(dto.password, user.password);
    } else {
      isValid = dto.password === user.password;
    }

    if (!isValid) {
      throw new UnauthorizedException('Invalid email or password.');
    }

    const rollNumber = user.student?.rollNumber ?? null;

    const payload = {
      sub: user.id,
      email: user.email,
      name: user.name,
      role: user.role,
      studentId: user.studentId,
      teacherId: user.teacherId,
      rollNumber,
    };

    const accessToken = await this.jwtService.signAsync(payload);

    return {
      accessToken,
      user: {
        id: user.id,
        email: user.email,
        name: user.name,
        role: user.role,
        studentId: user.studentId,
        teacherId: user.teacherId,
        rollNumber,
      },
    };
  }
}
