import { Module } from "@nestjs/common";
import { GraphQLModule } from "@nestjs/graphql";
import { ApolloDriver, ApolloDriverConfig } from "@nestjs/apollo";
import {
  ApolloServerPluginLandingPageLocalDefault,
  ApolloServerPluginLandingPageProductionDefault,
} from "@apollo/server/plugin/landingPage/default";
import { ConfigModule, ConfigService } from "@nestjs/config";
import { MongooseModule } from "@nestjs/mongoose";
import { join } from "path";
import { envConfiguration, HealthResolver } from "@libs/common";
import { AblyModule } from "@libs/services/ably";
import { AuthModule } from "./modules/auth/auth.module";
import { UserModule } from "./modules/user/user.module";
import { RidesModule } from "./modules/rides/rides.module";
import { ProfileModule } from "@libs/services/profile";
import { UserFavouritesModule } from "./modules/user-favourites/user-favourites.module";
import { IssueModule } from "./modules/issue/issue.module";
import { NotificationModule } from "./modules/notification/notification.module";
import { PageModule } from "./modules/page/page.module";
import { RatingIModule } from "./modules/rating/rating.module";
import { WalletApiModule } from "./modules/wallet/wallet.module";
import { TransactionModule } from "./modules/transaction/transaction.module";
import { UploadCenterModule } from "@libs/services/upload-center/src";
import { ContactUsModule } from "./modules/contact-us/contact-us.module";
import { SendGridMailModule } from "@libs/services/mail";
import { AppLocationModule } from "@libs/services/location/app-location.module";
import { InvoiceModule } from "./modules/invoice/invoice.module";
import { AppErrorModule } from "@libs/services/apperrors/src/apperrors.module";

@Module({
  imports: [
    ConfigModule.forRoot({
      isGlobal: true,
      envFilePath: "apps/api/.env",
      load: [envConfiguration],
    }),
    MongooseModule.forRootAsync({
      inject: [ConfigService],
      useFactory: (configService: ConfigService) => ({
        uri: configService.get<string>("DB_CONNECTION_URL"),
      }),
    }),
    GraphQLModule.forRoot<ApolloDriverConfig>({
      driver: ApolloDriver,
      autoSchemaFile: true,
      playground: false,
      introspection: true,
      plugins: [
        // Install a landing page plugin based on NODE_ENV
        process.env.NODE_ENV === "production"
          ? ApolloServerPluginLandingPageProductionDefault({
              graphRef: "api@current",
              footer: false,
            })
          : ApolloServerPluginLandingPageLocalDefault({ footer: false }),
      ],
    }),
    AblyModule,
    AuthModule,
    UserModule,
    RidesModule,
    ProfileModule,
    IssueModule,
    UserFavouritesModule,
    NotificationModule,
    PageModule,
    RatingIModule,
    UploadCenterModule,
    WalletApiModule,
    TransactionModule,
    InvoiceModule,
    ContactUsModule,
    SendGridMailModule,
    AppErrorModule,
    AppLocationModule,
  ],
  providers: [HealthResolver],
})
export class AppModule {}
