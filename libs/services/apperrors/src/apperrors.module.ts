import { Module } from "@nestjs/common";
import { AppErrorResolver } from "./apperrors.resolver";
import { AppErrorService } from "./apperrors.service";

@Module({
  providers: [AppErrorResolver, AppErrorService],
  exports: [AppErrorResolver, AppErrorService],
})
export class AppErrorModule {}