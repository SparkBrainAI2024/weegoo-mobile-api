import { Resolver, Mutation, Args, Query } from "@nestjs/graphql";
import { AppErrorService } from "./apperrors.service";
import { AppErrorInput, AppErrorResponse } from "./apperrors.schema";

@Resolver(() => AppErrorResponse)
export class AppErrorResolver {
  constructor(private readonly errorService: AppErrorService) {}

  @Query(() => AppErrorResponse, { nullable: true })
  generateTestError(
    @Args("code")
    code:
      | "NOT_FOUND"
      | "BAD_REQUEST"
      | "UNAUTHORIZED"
      | "FORBIDDEN"
      | "INTERNAL_SERVER_ERROR" = "NOT_FOUND",
    @Args("message") message: string = "An error occurred",
    @Args("path") path: string = "/api/test",
  ): Promise<AppErrorResponse> {
    const errorMethodMap: Record<string, keyof AppErrorService> = {
      NOT_FOUND: "notFoundError",
      BAD_REQUEST: "badRequestError",
      UNAUTHORIZED: "unauthorizedError",
      FORBIDDEN: "forbiddenError",
      INTERNAL_SERVER_ERROR: "internalError",
    };

    const errorMethod = errorMethodMap[code];
    return Promise.resolve(this.errorService[errorMethod](message, path));
  }

  @Mutation(() => AppErrorResponse)
  async saveError(
    @Args("input") input: AppErrorInput,
  ): Promise<AppErrorResponse> {
    const savedError = await this.errorService.saveErrorToDatabase(
      input.code,
      input.message,
      input.details,
      input.path,
    );

    return {
      code: savedError.code,
      message: savedError.message,
      details: savedError.details,
      timestamp: savedError.createdAt.toISOString(),
      path: savedError.path,
    };
  }
}