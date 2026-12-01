import { Field, InputType } from "@nestjs/graphql";

@InputType()
export class AppErrorInput {
  @Field(() => String)
  code: string;

  @Field(() => String)
  message: string;

  @Field(() => String, { nullable: true })
  details?: string;

  @Field(() => String)
  path: string;
}

