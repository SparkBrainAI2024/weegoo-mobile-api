import { registerEnumType } from "@nestjs/graphql";

export enum Platform {
  ANDROID = "ANDROID",
  APPLE = "APPLE",
}

registerEnumType(Platform, {
  name: "Platform",
  description: "The platform for which the error occurred",
});
