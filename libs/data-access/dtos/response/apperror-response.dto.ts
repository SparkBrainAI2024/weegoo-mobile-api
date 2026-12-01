import { Field, ObjectType } from "@nestjs/graphql";

@ObjectType()
export class AppErrorResponse {
  @Field(() => String)
  code: string;

  @Field(() => String)
  message: string;

  @Field(() => String, { nullable: true })
  details?: string;

  @Field(() => String)
  timestamp: string;

  @Field(() => String)
  path: string;
}