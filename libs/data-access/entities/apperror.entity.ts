import { Field, ObjectType } from "@nestjs/graphql";
import { Prop, Schema, SchemaFactory } from "@nestjs/mongoose";
import { HydratedDocument, Document } from "mongoose";
import { Platform } from "../enums/platform.enum";


@ObjectType()
@Schema({ timestamps: true, collection: "apperrors" })
export class AppError extends Document {
  @Field(() => Platform)
  @Prop({ type: String, enum: Platform, required: true })
  platform: Platform;

  @Field(() => String)
  @Prop({ type: String, required: true })
  version: string;

  @Field(() => String)
  @Prop({ type: String, required: true })
  errorInfo: string;
}

export type AppErrorDocument = HydratedDocument<AppError>;

export const AppErrorSchema = SchemaFactory.createForClass(AppError);

export const appErrorModel = {
  name: AppError.name,
  schema: AppErrorSchema,
};