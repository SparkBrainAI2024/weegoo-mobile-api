import { Injectable, Logger } from "@nestjs/common";
import { AppErrorInput, AppErrorResponse } from "./apperrors.schema";
import { generate } from "short-uuid";

@Injectable()
export class AppErrorService {
  private readonly logger = new Logger(AppErrorService.name);

  createError(
    code: string,
    message: string,
    details?: string,
    path?: string,
  ): AppErrorResponse {
    const errorId = generate();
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

  // Convenience methods for common error scenarios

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