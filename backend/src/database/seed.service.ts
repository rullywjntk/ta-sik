import { Injectable, OnApplicationBootstrap } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import * as bcrypt from 'bcrypt';
import { Department } from 'src/entities/department.entity';
import { Position } from 'src/entities/position.entity';
import { Role, User } from 'src/entities/user.entity';
import { Repository } from 'typeorm';

@Injectable()
export class SeedService implements OnApplicationBootstrap {
  constructor(
    @InjectRepository(User) private users: Repository<User>,
    @InjectRepository(Department) private departments: Repository<Department>,
    @InjectRepository(Position) private positions: Repository<Position>,
  ) {}

  async onApplicationBootstrap() {
    if ((await this.users.count()) === 0) {
      const account = [
        { username: 'admin', password: 'admin123', role: Role.ADMIN },
        { username: 'manager', password: 'manager123', role: Role.MANAGER },
        { username: 'employee', password: 'employee123', role: Role.EMPLOYEE },
      ];
      for (const a of account)
        await this.users.save({
          ...a,
          password: await bcrypt.hash(a.password, 10),
        });
      console.log('[Seed] demo accounts created: admin / manager / employee');
    }

    if ((await this.departments.count()) === 0)
      await this.departments.save([
        { name: 'Human Resources' },
        { name: 'Finance' },
        { name: 'Marketing' },
      ]);
    console.log(
      '[Seed] demo departments created: Human Resources / Finance / Marketing',
    );

    if ((await this.positions.count()) === 0)
      await this.positions.save([
        { name: 'HR Manager' },
        { name: 'Finance Analyst' },
        { name: 'Marketing Specialist' },
      ]);
    console.log(
      '[Seed] demo positions created: HR Manager / Finance Analyst / Marketing Specialist',
    );
  }
}
