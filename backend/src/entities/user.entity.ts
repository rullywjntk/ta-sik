import {
  Column,
  CreateDateColumn,
  Entity,
  PrimaryGeneratedColumn,
} from 'typeorm';

export enum Role {
  ADMIN = 'admin',
  MANAGER = 'manager',
  EMPLOYEE = 'employee',
}

@Entity('users')
export class User {
  @PrimaryGeneratedColumn() id: number;
  @Column({ unique: true }) username: string;
  @Column({ select: false }) password: string;
  @Column({ type: 'enum', enum: Role, default: Role.EMPLOYEE }) role: Role;
  @CreateDateColumn() createdAt: Date;
}
