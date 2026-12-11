
import { Platform } from "@libs/data-access/enums/platform.enum";
import { Field, InputType } from "@nestjs/graphql";

@InputType()
export class AppErrorInput {
  @Field(() => Platform)
  platform: Platform;

  @Field(() => String)
  version: string;

  @Field(() => String)
  errorInfo: string;
}

