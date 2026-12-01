import { Resolver, Query, Mutation, Arg } from "@nestjs/graphql";
import { AppErrorService } from "./apperrors.service";
import { AppErrorInput, AppErrorResponse } from "./apperrors.schema";

@Resolver(() => AppErrorResponse)
export class AppErrorResolver {
  constructor(private readonly errorService: AppErrorService) {}

  /**
   * Generate a standard error response for demonstration/testing purposes.
   * In production, use the errorService directly in your application logic.
   */
  @Query(() => AppErrorResponse, { nullable: true })
  generateTestError(
    @Arg("code") code: "NOT_FOUND" | "BAD_REQUEST" | "UNAUTHORIZED" | "FORBIDDEN" | "INTERNAL_SERVER_ERROR" = "NOT_FOUND",
    @Arg("message") message: string = "An error occurred",
    @Arg("path") path: string = "/api/test",
  ): Promise<AppErrorResponse> {
    return Promise.resolve(this.errorService[code.toLowerCase() + "Error"](message, path));
  }

  /**
   * Get the application's error handler service instance.
   * This is useful for introspection and testing.
   */
  @Query(() => AppErrorService, { nullable: true })
  getErrorService(): Promise<AppErrorService> {
    // Return a new instance for demonstration; in production, inject the service
    // return this.errorService;
    return Promise.resolve(this.errorService);
  }
}