import { Entity, PrimaryGeneratedColumn, Column, CreateDateColumn, OneToMany } from "typeorm";
import { Reservation } from "./reservation.entity";

@Entity("equipments")
export class Equipment {
  @PrimaryGeneratedColumn()
  id!: number;

  @Column({ length: 120 })
  name!: string;

  @Column({ length: 40, unique: true })
  code!: string;

  @Column({ length: 120 })
  location!: string;

  @Column({ length: 20, default: "available" })
  status!: string;

  @Column({ type: "text", nullable: true })
  description!: string;

  @CreateDateColumn({ name: "created_at" })
  createdAt!: Date;

  @OneToMany(() => Reservation, (reservation) => reservation.equipment)
  reservations!: Reservation[];
}
