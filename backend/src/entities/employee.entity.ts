import {
  Column,
  Entity,
  JoinColumn,
  ManyToOne,
  OneToOne,
  PrimaryGeneratedColumn,
} from 'typeorm';
import { Department } from './department.entity';
import { Position } from './position.entity';
import { User } from './user.entity';

@Entity('employees')
export class Employee {
  @PrimaryGeneratedColumn() id: number;

  @Column({ unique: true }) nik: string;
  @Column() name: string;
  @Column({ type: 'varchar', nullable: true }) email: string | null;
  @Column({ type: 'varchar', nullable: true }) phoneNumber: string | null;
  @Column({ type: 'date', nullable: true }) joinDate: string | null;

  @Column({ default: true }) isActive: boolean;

  @ManyToOne(() => Department, { nullable: true, eager: true })
  department: Department | null;
  @ManyToOne(() => Position, { nullable: true, eager: true })
  position: Position | null;

  @OneToOne(() => User, { nullable: true, onDelete: 'SET NULL' })
  @JoinColumn()
  user: User | null;
}
