import { Body, Controller, Get, Param, Post, Query } from '@nestjs/common';
import { AdminService } from './admin.service';
import { UpsertAcademicRecordDto } from './dto/upsert-academic-record.dto';

@Controller('admin')
export class AdminController {
  constructor(private readonly adminService: AdminService) {}

  @Get('overview')
  async getOverview() {
    return this.adminService.getOverview();
  }

  @Get('students/search')
  async searchStudents(@Query('q') q?: string) {
    return this.adminService.searchStudents(q);
  }

  @Get('students/:rollNumber/report-360')
  async getReport360(@Param('rollNumber') rollNumber: string) {
    return this.adminService.getReport360(rollNumber);
  }

  @Post('students/:rollNumber/academics')
  async upsertAcademicRecord(
    @Param('rollNumber') rollNumber: string,
    @Body() dto: UpsertAcademicRecordDto,
  ) {
    return this.adminService.upsertAcademicRecord(rollNumber, dto);
  }

  @Get('audit-logs')
  async getAuditLogs(@Query('limit') limit?: string) {
    return this.adminService.getAuditLogs(limit ? parseInt(limit, 10) : 25);
  }
}
