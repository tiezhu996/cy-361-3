import { Injectable, BadRequestException } from "@nestjs/common";
import { InjectRepository } from "@nestjs/typeorm";
import { Repository } from "typeorm";
import { Equipment } from "./entities/equipment.entity";
import { Reservation } from "./entities/reservation.entity";
import { CreateReservationDto } from "./dto/create-reservation.dto";
import { ApproveReservationDto } from "./dto/approve-reservation.dto";

const TIME_SLOTS = [
  { key: "morning", label: "上午 09:00-12:00", startTime: "09:00", endTime: "12:00" },
  { key: "afternoon", label: "下午 14:00-17:00", startTime: "14:00", endTime: "17:00" },
  { key: "evening", label: "晚间 19:00-22:00", startTime: "19:00", endTime: "22:00" },
];

@Injectable()
export class ReservationService {
  constructor(
    @InjectRepository(Equipment)
    private readonly equipmentRepository: Repository<Equipment>,
    @InjectRepository(Reservation)
    private readonly reservationRepository: Repository<Reservation>,
  ) {}

  async getEquipments(): Promise<Equipment[]> {
    return this.equipmentRepository.find({
      where: { status: "available" },
      order: { id: "ASC" },
    });
  }

  async getDaySchedule(equipmentId: number, date: string) {
    const equipment = await this.equipmentRepository.findOne({
      where: { id: equipmentId },
    });

    if (!equipment) {
      throw new BadRequestException("设备不存在");
    }

    const reservations = await this.reservationRepository.find({
      where: {
        equipmentId,
        reservationDate: date,
        status: "approved",
      },
      relations: ["equipment"],
    });

    const reservedSlots = new Set(reservations.map((r) => r.timeSlot));

    const slots = TIME_SLOTS.map((slot) => {
      const isAvailable = !reservedSlots.has(slot.key);
      const reservation = reservations.find((r) => r.timeSlot === slot.key);

      return {
        timeSlot: slot.key,
        timeSlotLabel: slot.label,
        available: isAvailable,
        reservation: reservation ? this.mapToResponse(reservation) : undefined,
      };
    });

    return {
      date,
      equipment: {
        id: equipment.id,
        name: equipment.name,
        code: equipment.code,
        location: equipment.location,
      },
      slots,
    };
  }

  async createReservation(dto: CreateReservationDto): Promise<Reservation> {
    const equipment = await this.equipmentRepository.findOne({
      where: { id: dto.equipmentId },
    });

    if (!equipment) {
      throw new BadRequestException("设备不存在");
    }

    const existingReservation = await this.reservationRepository.findOne({
      where: {
        equipmentId: dto.equipmentId,
        reservationDate: dto.reservationDate,
        timeSlot: dto.timeSlot,
        status: "approved",
      },
    });

    if (existingReservation) {
      throw new BadRequestException("该时段已被预约，请选择其他时段");
    }

    const pendingReservation = await this.reservationRepository.findOne({
      where: {
        equipmentId: dto.equipmentId,
        reservationDate: dto.reservationDate,
        timeSlot: dto.timeSlot,
        status: "pending",
      },
    });

    if (pendingReservation) {
      throw new BadRequestException("该时段已有待审批的预约，请选择其他时段");
    }

    const today = new Date();
    today.setHours(0, 0, 0, 0);
    const reservationDate = new Date(dto.reservationDate);
    reservationDate.setHours(0, 0, 0, 0);

    if (reservationDate < today) {
      throw new BadRequestException("不能预约过去的日期");
    }

    const reservation = this.reservationRepository.create({
      ...dto,
      status: "pending",
    });

    return this.reservationRepository.save(reservation);
  }

  async getReservations(status?: string): Promise<Reservation[]> {
    const where = status ? { status: status as "pending" | "approved" | "rejected" } : {};
    const reservations = await this.reservationRepository.find({
      where,
      relations: ["equipment"],
      order: { createdAt: "DESC" },
    });

    return reservations.map((r) => this.mapToResponse(r));
  }

  async approveReservation(id: number, dto: ApproveReservationDto): Promise<Reservation> {
    const reservation = await this.reservationRepository.findOne({
      where: { id },
      relations: ["equipment"],
    });

    if (!reservation) {
      throw new BadRequestException("预约记录不存在");
    }

    if (reservation.status !== "pending") {
      throw new BadRequestException("该预约已处理，无法重复审批");
    }

    if (dto.status === "approved") {
      const existingApproved = await this.reservationRepository.findOne({
        where: {
          equipmentId: reservation.equipmentId,
          reservationDate: reservation.reservationDate,
          timeSlot: reservation.timeSlot,
          status: "approved",
        },
      });

      if (existingApproved) {
        throw new BadRequestException("该时段已有通过的预约，无法审批通过");
      }
    }

    reservation.status = dto.status;
    reservation.approver = dto.approver;
    reservation.approvedAt = new Date();

    const updated = await this.reservationRepository.save(reservation);
    return this.mapToResponse(updated);
  }

  private mapToResponse(reservation: Reservation): Reservation {
    const slot = TIME_SLOTS.find((s) => s.key === reservation.timeSlot);
    return {
      ...reservation,
      equipmentName: reservation.equipment?.name || "",
      timeSlotLabel: slot?.label || reservation.timeSlot,
    } as Reservation;
  }
}
