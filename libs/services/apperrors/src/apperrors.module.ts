import { Module } from "@nestjs/common";
import { AppErrorResolver } from "./apperrors.resolver";
import { AppErrorService } from "./apperrors.service";
import { AppErrorInput, AppErrorResponse } from "./apperrors.schema";

@Module({
  providers: [AppErrorResolver, AppErrorService],
  exports: [AppErrorResolver, AppErrorService],
})
export class AppErrorModule {}