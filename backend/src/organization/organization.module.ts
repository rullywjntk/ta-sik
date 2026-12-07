import { TypeOrmModule } from '@nestjs/typeorm';
import { Department } from 'src/entities/department.entity';
import { Position } from 'src/entities/position.entity';
import { OrganizationController } from './organization.controller';
import { Module } from '@nestjs/common';

@Module({
  imports: [TypeOrmModule.forFeature([Department, Position])],
  controllers: [OrganizationController],
})
export class OrganizationModule {}
