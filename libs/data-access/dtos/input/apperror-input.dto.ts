
import { Platform } from "@libs/data-access/enums/platform.enum";
import { Field, InputType } from "@nestjs/graphql";
import { IsEnum, IsString } from "class-validator";

@InputType()
export class AppErrorInput {
  @Field(() => Platform)
  @IsEnum(Platform, { message: "Platform must be either ANDROID or APPLE" })
  platform: Platform;

  @Field(() => String)
  @IsString({ message: "Version must be a string" })
  version: string;

  @Field(() => String)
  @IsString({ message: "Error info must be a string" })
  errorInfo: string;
}

