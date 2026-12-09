import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { User } from './entities/user.entity';
import { Employee } from './entities/employee.entity';
import { Position } from './entities/position.entity';
import { Department } from './entities/department.entity';
import { SeedService } from './database/seed.service';
import { OrganizationModule } from './organization/organization.module';
import { EmployeeModule } from './employee/employee.module';
import { AuthModule } from './auth/auth.module';

@Module({
  imports: [
    TypeOrmModule.forRootAsync({
      useFactory: () => ({
        type: 'postgres',
        host: process.env.DB_HOST,
        port: (Number(process.env.DB_PORT)),
        username: process.env.DB_USERNAME,
        password: process.env.DB_PASSWORD,
        database: process.env.DB_NAME,
        entities: [User, Employee, Department, Position],
        synchronize: true,
      }),
    }),
    TypeOrmModule.forFeature([User, Employee, Department, Position]),
    AuthModule,
    EmployeeModule,
    OrganizationModule,
  ],
  providers: [SeedService],
})
export class AppModule {}
