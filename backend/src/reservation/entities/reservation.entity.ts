import { Entity, PrimaryGeneratedColumn, Column, CreateDateColumn, ManyToOne, JoinColumn } from "typeorm";
import { Equipment } from "./equipment.entity";

@Entity("reservations")
export class Reservation {
  @PrimaryGeneratedColumn()
  id!: number;

  @Column({ name: "user_name", length: 80 })
  userName!: string;

  @Column({ name: "user_email", length: 120, nullable: true })
  userEmail!: string;

  @Column({ name: "user_phone", length: 20, nullable: true })
  userPhone!: string;

  @Column({ name: "equipment_id" })
  equipmentId!: number;

  @Column({ name: "reservation_date", type: "date" })
  reservationDate!: string;

  @Column({ name: "time_slot", length: 20 })
  timeSlot!: string;

  @Column({ type: "text", nullable: true })
  purpose!: string;

  @Column({ length: 20, default: "pending" })
  status!: "pending" | "approved" | "rejected";

  @Column({ length: 80, nullable: true })
  approver!: string;

  @Column({ name: "approved_at", type: "timestamp", nullable: true })
  approvedAt!: Date | null;

  @CreateDateColumn({ name: "created_at" })
  createdAt!: Date;

  @ManyToOne(() => Equipment, (equipment) => equipment.reservations)
  @JoinColumn({ name: "equipment_id" })
  equipment!: Equipment;
}
