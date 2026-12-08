import {
  Body,
  Controller,
  Delete,
  Get,
  Headers,
  Param,
  Post,
} from '@nestjs/common';
import { Throttle } from '@nestjs/throttler';
import { RATE_LIMITS } from '../config/rate-limits';
import { BookingsService } from './bookings.service';
import { BookingUserDto } from './dto/booking-user.dto';
import { ParsePositiveIntPipe } from '../common/pipes/parse-positive-int.pipe';

@Controller()
export class BookingsController {
  constructor(private readonly bookingsService: BookingsService) {}

  @Post('events/:id/book')
  @Throttle({ default: { ...RATE_LIMITS.bookingWrite } })
  createBooking(
    @Param('id', ParsePositiveIntPipe) event_id: number,
    @Body() body: BookingUserDto,
    @Headers('Idempotency-Key') idempotency_key?: string,
  ) {
    return this.bookingsService.createBooking(
      body.user_id,
      event_id,
      idempotency_key,
    );
  }

  @Post('booking-holds/:id/confirm')
  @Throttle({ default: { ...RATE_LIMITS.bookingWrite } })
  confirmHold(
    @Param('id', ParsePositiveIntPipe) hold_id: number,
    @Body() body: BookingUserDto,
    @Headers('Idempotency-Key') idempotency_key?: string,
  ) {
    return this.bookingsService.confirmHold(
      body.user_id,
      hold_id,
      idempotency_key,
    );
  }

  @Delete('booking-holds/:id')
  @Throttle({ default: { ...RATE_LIMITS.bookingWrite } })
  cancelHold(
    @Param('id', ParsePositiveIntPipe) hold_id: number,
    @Body() body: BookingUserDto,
  ) {
    return this.bookingsService.cancelHold(body.user_id, hold_id);
  }

  @Delete('bookings/:id')
  @Throttle({ default: { ...RATE_LIMITS.bookingWrite } })
  cancelBooking(
    @Param('id', ParsePositiveIntPipe) booking_id: number,
    @Body() body: BookingUserDto,
  ) {
    return this.bookingsService.cancelBooking(body.user_id, booking_id);
  }

  @Get('/users/:id/bookings')
  getBookingHistory(@Param('id', ParsePositiveIntPipe) user_id: number) {
    return this.bookingsService.getBookingHistory(user_id);
  }
}
