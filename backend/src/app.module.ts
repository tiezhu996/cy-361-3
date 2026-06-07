import { Module } from "@nestjs/common";
import { ConfigModule } from "@nestjs/config";
import { TypeOrmModule } from "@nestjs/typeorm";
import { OverviewController } from "./overview/overview.controller";
import { OverviewService } from "./overview/overview.service";
import { ReservationController } from "./reservation/reservation.controller";
import { ReservationService } from "./reservation/reservation.service";
import { Equipment } from "./reservation/entities/equipment.entity";
import { Reservation } from "./reservation/entities/reservation.entity";
import { AppLogger } from "./common/app.logger";

@Module({
  imports: [
    ConfigModule.forRoot(),
    TypeOrmModule.forRoot({
      type: "mysql",
      host: process.env.DB_HOST || "127.0.0.1",
      port: Number(process.env.DB_PORT || 3306),
      username: process.env.DB_USER || "app",
      password: process.env.DB_PASSWORD || "app_pwd",
      database: process.env.DB_NAME || "app",
      entities: [Equipment, Reservation],
      synchronize: false,
      logging: false,
    }),
    TypeOrmModule.forFeature([Equipment, Reservation]),
  ],
  controllers: [OverviewController, ReservationController],
  providers: [OverviewService, ReservationService, AppLogger],
})
export class AppModule {}
