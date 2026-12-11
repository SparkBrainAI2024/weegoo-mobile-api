import { Resolver, Mutation, Args, Query } from "@nestjs/graphql";
import { AppErrorService } from "./apperrors.service";
import { AppErrorInput, AppErrorResponse } from "@libs/data-access";
@Resolver(() => AppErrorResponse)
export class AppErrorResolver {
  constructor(private readonly errorService: AppErrorService) { }

  @Mutation(() => AppErrorResponse)
  async saveError(
    @Args("input") input: AppErrorInput,
  ): Promise<AppErrorResponse> {
    const savedError = await this.errorService.saveErrorToDatabase(
      input.platform,
      input.version,
      input.errorInfo
    );
    return savedError;
  }
}