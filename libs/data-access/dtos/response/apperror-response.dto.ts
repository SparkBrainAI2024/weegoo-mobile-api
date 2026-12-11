import { Platform } from "@libs/data-access/enums/platform.enum";
import { Field, ObjectType } from "@nestjs/graphql";

@ObjectType()
export class AppErrorResponse {
  @Field(() => Platform)
  platform: Platform;

  @Field(() => String)
  version: string;

  @Field(() => String)
  errorInfo: string;
}