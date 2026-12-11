import { Field, ObjectType } from "@nestjs/graphql";
import { Prop, Schema, SchemaFactory } from "@nestjs/mongoose";
import { BaseEntity } from "../base/base.entity";
import { HydratedDocument, Types } from "mongoose";
import { RideStatus, RideTypes } from "../enums/rides.enum";
import { RideLocation } from "../common/ride.location";
import { Fare } from "../common/fare";
import { PaymentDetails } from "../common/payment-details";
import { RideSchedule } from "../common/ride-schedule";
import { Vehicle } from "./vehicle.entity";
import { customAlphabet } from "nanoid";
import { CancellationDetail } from "../dtos/response/cancel-ride.response";
import { RideUserSnapshot } from "../common/ride-user-snapshot";
const nanoid = customAlphabet(
  "1234567890ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz",
  16,
);
@ObjectType()
@Schema({ timestamps: true })
export class Rides extends BaseEntity {
  @Field(() => RideTypes)
  @Prop({ type: String, enum: RideTypes, required: true })
  rideType: RideTypes;

  @Field(() => Date)
  @Prop({ type: Date, required: true })
  bookingTime: Date;

  /**
   * Schedule info for a SCHEDULED ride booking. Populated at booking creation.
   * Only present for RideTypes.SCHEDULED; INSTANT rides leave it null.
   */
  @Field(() => RideSchedule, { nullable: true })
  @Prop({ type: RideSchedule, required: false, default: null })
  schedule?: RideSchedule | null;

  @Field(() => RideStatus)
  @Prop({ type: String, enum: RideStatus, required: true })
  rideStatus: RideStatus;

  @Field(() => String)
  @Prop({ type: Types.ObjectId, required: true, ref: "User", index: true })
  passengerId: Types.ObjectId;

  @Field(() => String, { nullable: true })
  @Prop({
    type: Types.ObjectId,
    required: false,
    ref: "User",
    index: true,
    default: null,
  })
  driverId?: Types.ObjectId;

  @Field(() => RideLocation, { nullable: true })
  @Prop({ type: RideLocation, required: false })
  pickupLocation: RideLocation;

  @Field(() => RideLocation, { nullable: true })
  @Prop({ type: RideLocation, required: false })
  dropoffLocation: RideLocation;

  @Field(() => String, { nullable: true })
  @Prop({
    type: String,
    required: true,
    unique: true,
    default: () => "WG-" + nanoid(),
  })
  rideUUId: string;

  @Field(() => Number, { nullable: true })
  @Prop({ type: Number, required: false, default: 0 })
  estimatedTimeInMinutes?: number;

  @Field(() => Number, { nullable: true })
  @Prop({ type: Number, required: false, default: 0 })
  estimatedFare?: number;

  @Field(() => Boolean, { nullable: true })
  @Prop({ type: Boolean, required: false, default: false })
  isFavourite?: Number;

  @Field(() => String, { nullable: true,defaultValue: null })
  favouriteId?: Types.ObjectId | null;

  @Field(() => Date, { nullable: true })
  @Prop({ type: Date, required: false })
  rideStartedAt?: Date;

  @Field(() => Date, { nullable: true })
  @Prop({ type: Date, required: false })
  rideEndedAt?: Date;

  @Field(() => Date, { nullable: true })
  @Prop({ type: Date, required: false })
  rideCompletedAt?: Date;

  @Field(() => Number, { nullable: true })
  @Prop({ type: Number, required: false, default: 0 })
  distanceInKm?: number;

  @Field(() => Fare, { nullable: true })
  @Prop({ type: Fare, required: false })
  fare?: Fare;

  @Field(() => PaymentDetails, { nullable: true })
  @Prop({ type: PaymentDetails, required: false })
  paymentDetails?: PaymentDetails;

  @Field(() => Boolean, { nullable: true, defaultValue: false })
  @Prop({ type: Boolean, required: false, default: false })
  isAcknowledgeByDriver?: boolean;

  @Field(() => Number, { nullable: true })
  @Prop({ type: Number, required: false, default: 0 })
  timeToReachPassengerInMinutes?: number;

  @Field(() => Date, { nullable: true })
  @Prop({ type: Date, required: false })
  timeToReachPassenger?: Date;

  @Field(() => Number, { nullable: true })
  @Prop({ type: Number, required: false, default: 0 })
  distanceToReachPassenger?: number;

  @Field(() => Number, { nullable: true })
  @Prop({ type: Number, required: false, default: 0 })
  estimatedTimeToReachPassenger?: number;

  @Field(() => Number, { nullable: true })
  @Prop({ type: Number, required: false, default: 1 })
  noOfPassengers: number;

  @Field(() => Boolean, { nullable: true })
  @Prop({ type: Boolean, required: false, default: false })
  driverArrivingNotified?: boolean;

  @Field(() => Boolean, { nullable: true })
  @Prop({ type: Boolean, required: false, default: false })
  driverArrivedAtDestinationNotified?: boolean;

  @Field(() => String, { nullable: true })
  @Prop({ type: String, required: false })
  ablyChannelId?: string;

  @Field(() => String, { nullable: true })
  transactionId?: string;

  @Prop({
    type: Types.ObjectId,
    required: false,
    ref: Vehicle.name,
    index: false,
  })
  vehicleId: Types.ObjectId;

  @Field(() => Number, { nullable: true })
  @Prop({ type: Number, required: false, default: 0 })
  actualCompletedDurationInMinutes?: number;

  @Field(() => Vehicle, { nullable: true })
  vehicle?: Vehicle;

  @Field(() => CancellationDetail, { nullable: true })
  @Prop({ type: CancellationDetail, default: null })
  cancellationDetail: CancellationDetail | null;

  @Field(() => RideUserSnapshot, { nullable: true })
  passenger?: RideUserSnapshot;

  @Field(() => RideUserSnapshot, { nullable: true })
  driver?: RideUserSnapshot;

  @Field(() => Number, {
    nullable: true,
    description:
      "Wallet balance of the requesting user at the time of this response",
  })
  walletAmount?: number;
}
export type RidesDocument = HydratedDocument<Rides>;
export const RidesSchema = SchemaFactory.createForClass(Rides);

RidesSchema.pre<RidesDocument>("save", function (next) {
  // 2. Calculate timeToReachRider (based on distance and bookingTime)
  if (this.distanceInKm && this.bookingTime) {
    // Assume avg speed of 30km/h => 2 minutes per km
    this.timeToReachPassengerInMinutes = Math.ceil(this.distanceInKm * 2);
    this.timeToReachPassenger = new Date(
      this.bookingTime.getTime() + this.timeToReachPassengerInMinutes * 60000,
    );
  }

  // Set unified channel ID based on rideUUId if not already set
  if (this.rideUUId && !this.ablyChannelId) {
    this.ablyChannelId = `WG-RIDE-${this.rideUUId}-ride-details`;
  }

  // 3. Calculate Estimated Fare and Time when ride starts or is ongoing
  const baseFare = 50;
  const perKmRate = 20;
  const perMinuteRate = 5;

  if (this.distanceInKm) {
    this.estimatedTimeInMinutes = Math.ceil(this.distanceInKm * 2);
    this.estimatedFare = baseFare + this.distanceInKm * perKmRate;
  }

  // 4. Recalculate if ride is completed (using actual duration)
  if (this.rideStartedAt && this.rideCompletedAt) {
    const durationMs =
      this.rideCompletedAt.getTime() - this.rideStartedAt.getTime();
    const actualMinutes = Math.ceil(durationMs / 60000);

    this.estimatedTimeInMinutes = actualMinutes;
    this.estimatedFare =
      baseFare +
      (this.distanceInKm || 0) * perKmRate +
      actualMinutes * perMinuteRate;
  }

  next();
});

export const ridesModel = {
  name: Rides.name,
  schema: RidesSchema,
};

RidesSchema.index({ deleted: 1, deletedAt: 1 });
RidesSchema.index({ driverId: 1, createdAt: -1 });
// Covers driver trip listing (getDriverTripsWithCommission) and
// driver earnings summaries that filter completed rides per driver.
RidesSchema.index({ driverId: 1, rideStatus: 1, createdAt: -1 });
