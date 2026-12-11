import { Module } from "@nestjs/common";
import { MongooseModule } from "@nestjs/mongoose";
import { AppErrorResolver } from "./apperrors.resolver";
import { AppErrorService } from "./apperrors.service";
import { appErrorModel } from "@libs/data-access/entities/apperror.entity";

@Module({
  imports: [MongooseModule.forFeature([appErrorModel])],
  providers: [AppErrorResolver, AppErrorService],
  exports: [AppErrorResolver, AppErrorService],
})
export class AppErrorModule {}