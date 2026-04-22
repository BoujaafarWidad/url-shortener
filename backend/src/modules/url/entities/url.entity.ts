import {
  Entity,
  Column,
  PrimaryGeneratedColumn,
  CreateDateColumn,
  Index,
} from 'typeorm';

@Entity('urls')
export class Url {
  @PrimaryGeneratedColumn()
  id: number;

  @Column({ type: 'varchar', length: 2048 })
  @Index({ unique: true })
  originalUrl: string;

  @Column({ type: 'varchar', length: 10, unique: true })
  @Index()
  shortCode: string;

  @CreateDateColumn()
  createdAt: Date;

  @Column({ type: 'int', default: 0 })
  clickCount: number;

  @Column({ type: 'timestamp', nullable: true })
  lastAccessed: Date | null;
}
