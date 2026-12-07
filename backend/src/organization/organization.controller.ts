import { Controller, Get, UseGuards } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { JwtAuthGuard } from 'src/auth/guards/jwt-auth.guard';
import { Department } from 'src/entities/department.entity';
import { Position } from 'src/entities/position.entity';
import { Repository } from 'typeorm';

@UseGuards(JwtAuthGuard)
@Controller('organization')
export class OrganizationController {
  constructor(
    @InjectRepository(Department) private department: Repository<Department>,
    @InjectRepository(Position) private position: Repository<Position>,
  ) {}

  @Get('departments')
  departments() {
    return this.department.find({ order: { name: 'ASC' } });
  }

  @Get('positions')
  positions() {
    return this.position.find({ order: { name: 'ASC' } });
  }
}
