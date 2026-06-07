import { Controller, Get, Post, Put, Param, Body, Query, HttpException, HttpStatus } from "@nestjs/common";
import { ReservationService } from "./reservation.service";
import { CreateReservationDto } from "./dto/create-reservation.dto";
import { ApproveReservationDto } from "./dto/approve-reservation.dto";

@Controller()
export class ReservationController {
  constructor(private readonly reservationService: ReservationService) {}

  @Get("api/equipments")
  getEquipments() {
    return this.reservationService.getEquipments();
  }

  @Get("api/schedule")
  getDaySchedule(@Query("equipmentId") equipmentId: string, @Query("date") date: string) {
    if (!equipmentId || !date) {
      throw new HttpException("缺少必要参数", HttpStatus.BAD_REQUEST);
    }
    return this.reservationService.getDaySchedule(parseInt(equipmentId, 10), date);
  }

  @Post("api/reservations")
  createReservation(@Body() dto: CreateReservationDto) {
    try {
      return this.reservationService.createReservation(dto);
    } catch (error) {
      if (error instanceof HttpException) {
        throw error;
      }
      throw new HttpException(
        { message: (error as Error).message },
        HttpStatus.BAD_REQUEST,
      );
    }
  }

  @Get("api/reservations")
  getReservations(@Query("status") status?: string) {
    return this.reservationService.getReservations(status);
  }

  @Put("api/reservations/:id/approve")
  approveReservation(@Param("id") id: string, @Body() dto: ApproveReservationDto) {
    return this.reservationService.approveReservation(parseInt(id, 10), dto);
  }
}
