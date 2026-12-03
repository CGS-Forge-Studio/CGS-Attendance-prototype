import {
  Controller,
  Get,
  Post,
  Delete,
  Body,
  Query,
  Param,
  Req,
  HttpCode,
  HttpStatus,
  BadRequestException,
  UseGuards,
} from '@nestjs/common';
import { AttendanceService } from './attendance.service';
import { CreateAttendanceDto } from './dto/create-attendance.dto';
import { AttendanceQueryDto } from './dto/attendance-query.dto';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';
import { Roles, RolesGuard } from '../auth/roles.guard';

@Controller('attendance')
export class AttendanceController {
  constructor(private readonly attendanceService: AttendanceService) {}

  @Get('dates')
  async getDates() {
    return this.attendanceService.getAttendanceDates();
  }

  @Get('holidays')
  async getHolidays() {
    return this.attendanceService.getHolidays();
  }

  @Post('holidays')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles('TEACHER', 'ADMIN')
  @HttpCode(HttpStatus.OK)
  async markHoliday(@Body() body: { date: string; reason?: string }) {
    if (!body?.date) {
      throw new BadRequestException('Field "date" (YYYY-MM-DD) is required.');
    }
    return this.attendanceService.markHoliday(body.date, body.reason);
  }

  @Delete('holidays/:date')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles('TEACHER', 'ADMIN')
  @HttpCode(HttpStatus.OK)
  async removeHoliday(@Param('date') dateParam: string) {
    return this.attendanceService.removeHoliday(dateParam);
  }

  @Get()
  async getAttendance(@Query() query: AttendanceQueryDto) {
    const targetDate = query.date || new Date().toISOString().split('T')[0];
    return this.attendanceService.getAttendanceByDate(targetDate);
  }

  @Get('analytics/:className')
  async getAnalytics(@Param('className') className: string) {
    return this.attendanceService.getClassAnalytics(className);
  }

  @Post()
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles('TEACHER', 'ADMIN')
  @HttpCode(HttpStatus.OK)
  async recordAttendance(
    @Body() dto: CreateAttendanceDto,
    @Req() req: { user?: { email?: string; role?: string } },
  ) {
    return this.attendanceService.recordAttendance(dto, req.user);
  }

  @Delete()
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles('TEACHER', 'ADMIN')
  @HttpCode(HttpStatus.OK)
  async deleteAttendanceByQuery(@Query('date') dateQuery?: string) {
    if (!dateQuery) {
      throw new BadRequestException('Query parameter "date" (YYYY-MM-DD) is required.');
    }
    return this.attendanceService.deleteAttendanceForDate(dateQuery);
  }

  @Delete(':date')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles('TEACHER', 'ADMIN')
  @HttpCode(HttpStatus.OK)
  async deleteAttendanceByParam(@Param('date') dateParam: string) {
    return this.attendanceService.deleteAttendanceForDate(dateParam);
  }
}
