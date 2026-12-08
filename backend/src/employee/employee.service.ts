import {
  ConflictException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import * as bcrypt from 'bcrypt';
import { Employee } from 'src/entities/employee.entity';
import { Role, User } from 'src/entities/user.entity';
import { DataSource, FindOptionsWhere, ILike, Repository } from 'typeorm';
import { CreateEmployeeDto } from './dto/create-employee.dto';
import { UpdateEmployeeDto } from './dto/update-employee.dto';

@Injectable()
export class EmployeeService {
  constructor(
    @InjectRepository(Employee) private repository: Repository<Employee>,
    private dataSource: DataSource,
  ) {}

  findAll(query?: string, active?: string) {
    const base =
      active === undefined || active === ''
        ? {}
        : { isActive: active === 'true' };
    const where: FindOptionsWhere<Employee> | FindOptionsWhere<Employee>[] =
      query
        ? [
            { ...base, name: ILike(`%${query}%`) },
            { ...base, nik: ILike(`%${query}%`) },
          ]
        : base;

    return this.repository.find({ where, order: { name: 'ASC' } });
  }

  async findOne(id: number) {
    const employee = await this.repository.findOne({
      where: { id },
    });
    if (!employee)
      throw new NotFoundException(`Employee with id ${id} not found`);

    return employee;
  }

  async create(dto: CreateEmployeeDto) {
    try {
      const id = await this.dataSource.transaction(async (manager) => {
        let user: User | null = null;
        if (dto.username && dto.password) {
          user = await manager.save(User, {
            username: dto.username,
            password: await bcrypt.hash(dto.password, 10),
            role: dto.role ?? Role.EMPLOYEE,
          });
        }

        const employee = manager.create(Employee, {
          nik: dto.nik,
          name: dto.name,
          email: dto.email ?? null,
          phoneNumber: dto.phoneNumber ?? null,
          joinDate: dto.joinDate ?? null,
          department: dto.departmentId
            ? {
                id: dto.departmentId,
              }
            : null,
          position: dto.positionId
            ? {
                id: dto.positionId,
              }
            : null,
          user,
        });

        const saved = await manager.save(employee);
        return saved.id;
      });
      return this.findOne(id);
    } catch (error) {
      this.handleDuplicate(error);
    }
  }

  async update(id: number, dto: UpdateEmployeeDto) {
    const employee = await this.findOne(id);
    const { departmentId, positionId, ...rest } = dto;
    Object.assign(employee, rest);

    if (departmentId !== undefined)
      employee.department = departmentId
        ? ({ id: departmentId } as Employee['department'])
        : null;
    if (positionId !== undefined)
      employee.position = positionId
        ? ({ id: positionId } as Employee['position'])
        : null;

    try {
      await this.repository.save(employee);
    } catch (error) {
      this.handleDuplicate(error);
    }

    return this.findOne(id);
  }

  async setActive(id: number, active: boolean) {
    const employee = await this.findOne(id);
    employee.isActive = active;
    return this.repository.save(employee);
  }

  private handleDuplicate(error: unknown) {
    const pgError = error as {
      code?: unknown;
      driverError?: { code?: unknown };
    };
    const code = pgError?.code ?? pgError?.driverError?.code;
    if (code === '23505') {
      throw new ConflictException('NIK or username already exists');
    }
    throw error;
  }
}
