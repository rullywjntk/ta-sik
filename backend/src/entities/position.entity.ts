import { Column, Entity, PrimaryGeneratedColumn } from 'typeorm';

@Entity('position')
export class Position {
    @PrimaryGeneratedColumn() id: number;
    @Column({ unique: true }) name: string;
}
