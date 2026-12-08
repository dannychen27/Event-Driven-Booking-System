import {
  BadRequestException,
  Body,
  Controller,
  Get,
  Param,
  Post,
  Query,
} from '@nestjs/common';
import { Throttle } from '@nestjs/throttler';
import { RATE_LIMITS } from '../config/rate-limits';
import { EventsService } from './events.service';
import { ParsePositiveIntPipe } from '../common/pipes/parse-positive-int.pipe';
import { validateEventSearchKeyword } from '../helpers/search/event-search-validation.helpers';
import { NaturalLanguageSearchService } from '../search/natural-language-search.service';

@Controller('events')
export class EventsController {
  constructor(
    private readonly eventsService: EventsService,
    private readonly naturalLanguageSearchService: NaturalLanguageSearchService,
  ) {}

  @Get()
  getAllEvents() {
    return this.eventsService.getAllEvents();
  }

  @Get('search')
  searchEvents(
    @Query('keyword') keyword?: unknown,
    @Query('filters') filters?: unknown,
  ) {
    if (keyword !== undefined && typeof keyword !== 'string') {
      throw new BadRequestException('keyword must be a string');
    }

    if (filters !== undefined && typeof filters !== 'string') {
      throw new BadRequestException('filters must be a JSON string');
    }

    validateEventSearchKeyword(keyword);

    let parsedFilters: unknown;

    if (filters !== undefined) {
      try {
        parsedFilters = JSON.parse(filters);
      } catch {
        throw new BadRequestException('filters must contain valid JSON');
      }
    }

    return this.naturalLanguageSearchService.searchWithKeyword({
      ...(keyword !== undefined ? { query: keyword.trim() } : {}),
      ...(parsedFilters !== undefined ? { filters: parsedFilters } : {}),
    });
  }

  @Post('natural-language-search')
  @Throttle({ default: { ...RATE_LIMITS.aiSearch } })
  searchEventsInNaturalLanguage(@Body() body: unknown) {
    return this.naturalLanguageSearchService.searchNaturalLanguage(body);
  }

  @Get(':id/availability')
  getAvailability(@Param('id', ParsePositiveIntPipe) event_id: number) {
    return this.eventsService.getAvailability(event_id);
  }

  @Get(':id')
  getEvent(@Param('id', ParsePositiveIntPipe) event_id: number) {
    return this.eventsService.getEvent(event_id);
  }
}
