import { TypeOrmModule } from '@nestjs/typeorm';
import { Department } from '../entities/department.entity';
import { Position } from '../entities/position.entity';
import { OrganizationController } from './organization.controller';
import { Module } from '@nestjs/common';

@Module({
  imports: [TypeOrmModule.forFeature([Department, Position])],
  controllers: [OrganizationController],
})
export class OrganizationModule {}
