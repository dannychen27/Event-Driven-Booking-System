import { Controller, Get, Param } from '@nestjs/common';
import { VenuesService } from './venues.service';
import { ParsePositiveIntPipe } from '../common/pipes/parse-positive-int.pipe';

@Controller('venues')
export class VenuesController {
  constructor(private readonly venuesService: VenuesService) {}

  @Get()
  getAllVenues() {
    return this.venuesService.getAllVenues();
  }

  @Get(':id')
  getVenue(@Param('id', ParsePositiveIntPipe) venue_id: number) {
    return this.venuesService.getVenue(venue_id);
  }
}
