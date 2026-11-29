import { Body, Controller, Delete, Get, Param, ParseIntPipe, Post, Req, UseGuards } from '@nestjs/common';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';
import { AuthenticatedActor, PortfolioService } from './portfolio.service';
import { CreateAchievementDto } from './dto/create-achievement.dto';
import { CreateVaultItemDto } from './dto/create-vault-item.dto';

@Controller('portfolio')
export class PortfolioController {
  constructor(private readonly portfolioService: PortfolioService) {}

  @Get(':rollNumber')
  async getPortfolio(@Param('rollNumber') rollNumber: string) {
    return this.portfolioService.getPortfolio(rollNumber);
  }

  @Post(':rollNumber/achievements')
  @UseGuards(JwtAuthGuard)
  async addAchievement(
    @Param('rollNumber') rollNumber: string,
    @Body() dto: CreateAchievementDto,
    @Req() req: { user: AuthenticatedActor },
  ) {
    return this.portfolioService.addAchievement(rollNumber, dto, req.user);
  }

  @Post(':rollNumber/vault')
  @UseGuards(JwtAuthGuard)
  async addVaultItem(
    @Param('rollNumber') rollNumber: string,
    @Body() dto: CreateVaultItemDto,
    @Req() req: { user: AuthenticatedActor },
  ) {
    return this.portfolioService.addVaultItem(rollNumber, dto, req.user);
  }

  @Delete(':rollNumber/achievements/:id')
  @UseGuards(JwtAuthGuard)
  async deleteAchievement(
    @Param('rollNumber') rollNumber: string,
    @Param('id', ParseIntPipe) id: number,
    @Req() req: { user: AuthenticatedActor },
  ) {
    return this.portfolioService.deleteAchievement(rollNumber, id, req.user);
  }

  @Delete(':rollNumber/vault/:id')
  @UseGuards(JwtAuthGuard)
  async deleteVaultItem(
    @Param('rollNumber') rollNumber: string,
    @Param('id', ParseIntPipe) id: number,
    @Req() req: { user: AuthenticatedActor },
  ) {
    return this.portfolioService.deleteVaultItem(rollNumber, id, req.user);
  }
}
