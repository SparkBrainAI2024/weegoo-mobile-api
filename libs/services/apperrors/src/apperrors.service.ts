import { Injectable, Logger } from "@nestjs/common";
import { AppErrorInput, AppErrorResponse } from "./apperrors.schema";
import { InjectModel } from "@nestjs/mongoose";
import { Model } from "mongoose";
import { AppError } from "@libs/data-access/entities/apperror.entity";

@Injectable()
export class AppErrorService {
  private readonly logger = new Logger(AppErrorService.name);

  constructor(@InjectModel(AppError.name) private readonly errorModel: Model<AppError>) {}


  async saveErrorToDatabase(
    platform: "ANDROID" | "APPLE",
    version: string,
    errorInfo: string,
  ): Promise<AppError> {
    const error = new this.errorModel({
      platform,
      version,
      errorInfo,
    });

    return error.save();
  }
}