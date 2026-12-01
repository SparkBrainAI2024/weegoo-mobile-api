import { Field, ObjectType, InputType } from "@nestjs/graphql";

@InputType()
export class AppErrorInput {
  @Field(() => String)
  code: string;

  @Field(() => String)
  message: string;

  @Field(() => String, { nullable: true })
  details?: string;

  @Field(() => String, { nullable: true })
  path?: string;

  @Field(() => String, { nullable: true })
  stack?: string;
}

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