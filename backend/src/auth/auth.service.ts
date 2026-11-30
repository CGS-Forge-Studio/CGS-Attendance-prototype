import {
  BadRequestException,
  Injectable,
  UnauthorizedException,
} from '@nestjs/common';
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
    const identifier = (dto.loginId || dto.email || '').trim();
    if (!identifier) {
      throw new BadRequestException('Please provide a loginId or email.');
    }

    const user = await this.prisma.user.findFirst({
      where: {
        OR: [
          { loginId: { equals: identifier, mode: 'insensitive' } },
          { email: { equals: identifier, mode: 'insensitive' } },
          { student: { rollNumber: { equals: identifier, mode: 'insensitive' } } },
        ],
      },
      include: {
        student: {
          select: { rollNumber: true },
        },
      },
    });

    if (!user) {
      throw new UnauthorizedException('Invalid credentials.');
    }

    let isValid = false;
    if (
      user.password.startsWith('$2a$') ||
      user.password.startsWith('$2b$') ||
      user.password.startsWith('$2y$')
    ) {
      isValid = await bcrypt.compare(dto.password, user.password);
    } else {
      isValid = dto.password === user.password;
    }

    if (!isValid) {
      throw new UnauthorizedException('Invalid credentials.');
    }

    const rollNumber = user.student?.rollNumber ?? null;

    const payload = {
      sub: user.id,
      loginId: user.loginId,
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
        loginId: user.loginId,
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
