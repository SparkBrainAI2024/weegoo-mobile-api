import { Resolver, Mutation, Args, Query } from "@nestjs/graphql";
import { AppErrorService } from "./apperrors.service";
import { AppErrorInput, AppErrorResponse } from "./apperrors.schema";

@Resolver(() => AppErrorResponse)
export class AppErrorResolver {
  constructor(private readonly errorService: AppErrorService) {}


  @Mutation(() => AppErrorResponse)
  async saveError(
    @Args("input") input: AppErrorInput,
  ): Promise<AppErrorResponse> {
    const savedError = await this.errorService.saveErrorToDatabase(
      input.code,
      input.message,
      input.details,
      input.stack,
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