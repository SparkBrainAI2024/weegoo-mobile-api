import { Injectable, Logger } from "@nestjs/common";
import { AppErrorInput, AppErrorResponse } from "./apperrors.schema";
import { InjectModel } from "@nestjs/mongoose";
import { Model } from "mongoose";
import { AppError } from "@libs/data-access/entities/apperror.entity";

@Injectable()
export class AppErrorService {
  private readonly logger = new Logger(AppErrorService.name);

  constructor(@InjectModel(AppError.name) private readonly errorModel: Model<AppError>) {}

  createError(
    code: string,
    message: string,
    details?: string,
    path?: string,
  ): AppErrorResponse {
    const response: AppErrorResponse = {
      code,
      message,
      details,
      timestamp: new Date().toISOString(),
      path: path || "",
    };

    this.logger.error(
      `AppError [${code}]: ${message}`,
      details ? new Error(details) : undefined,
    );

    return response;
  }

  async saveErrorToDatabase(
    code: string,
    message: string,
    details?: string,
    path?: string,
  ): Promise<AppError> {
    const error = new this.errorModel({
      code,
      message,
      details,
      path: path || "",
    });

    return error.save();
  }

  notFoundError(message: string, path?: string): AppErrorResponse {
    return this.createError("NOT_FOUND", message, undefined, path);
  }

  badRequestError(message: string, path?: string): AppErrorResponse {
    return this.createError("BAD_REQUEST", message, undefined, path);
  }

  unauthorizedError(message: string, path?: string): AppErrorResponse {
    return this.createError("UNAUTHORIZED", message, undefined, path);
  }

  forbiddenError(message: string, path?: string): AppErrorResponse {
    return this.createError("FORBIDDEN", message, undefined, path);
  }

  internalError(message: string, path?: string, details?: string): AppErrorResponse {
    return this.createError("INTERNAL_SERVER_ERROR", message, details, path);
  }
}