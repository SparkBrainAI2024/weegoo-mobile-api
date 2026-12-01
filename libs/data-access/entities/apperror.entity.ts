import { Field, ObjectType } from "@nestjs/graphql";
import { Prop, Schema, SchemaFactory } from "@nestjs/mongoose";
import { HydratedDocument, Document } from "mongoose";

@ObjectType()
@Schema({ timestamps: true, collection: "apperrors" })
export class AppError extends Document {
  @Field(() => String)
  @Prop({ type: String, required: true, index: true })
  code: string;

  @Field(() => String)
  @Prop({ type: String, required: true })
  message: string;

  @Field(() => String, { nullable: true })
  @Prop({ type: String, default: null })
  details?: string;

  @Field(() => String)
  @Prop({ type: String, required: true })
  path: string;

  @Field(() => Date)
  @Prop({ type: Date, required: true })
  createdAt: Date;

  @Field(() => Date)
  @Prop({ type: Date, required: true })
  updatedAt: Date;
}

export type AppErrorDocument = HydratedDocument<AppError>;

export const AppErrorSchema = SchemaFactory.createForClass(AppError);