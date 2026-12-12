import { Module } from '@nestjs/common';
import { DocumentEmbeddingService } from '../ai/document-embedding.service';
import { GeminiEmbeddingService } from '../ai/gemini/gemini-embedding.service';
import { DatabaseModule } from '../database/database.module';
import { EventsController } from './events.controller';
import { EventsService } from './events.service';

import { ConfigService } from '@nestjs/config';
import { NaturalLanguageSearchService } from '../search/natural-language-search.service';
import { GeminiEventSearchInterpreter } from './search/gemini-event-search-interpreter';
import { GeminiEventRanker } from './search/gemini-event-ranker';
import { SemanticSearchService } from '../search/semantic-search.service';

@Module({
	imports: [DatabaseModule],
	controllers: [EventsController],
	providers: [
		EventsService,
		NaturalLanguageSearchService,
		DocumentEmbeddingService,
		SemanticSearchService,
		{
			provide: GeminiEmbeddingService,
			useFactory: (configService: ConfigService) =>
				new GeminiEmbeddingService(
					configService.get<string>('GEMINI_API_KEY') ?? '',
				),
			inject: [ConfigService],
		},
		{
			provide: GeminiEventSearchInterpreter,
			useFactory: (configService: ConfigService) =>
				new GeminiEventSearchInterpreter(
					configService.get<string>('GEMINI_API_KEY') ?? '',
				),
			inject: [ConfigService],
		},
		{
			provide: GeminiEventRanker,
			useFactory: (configService: ConfigService) =>
				new GeminiEventRanker(
					configService.get<string>('GEMINI_API_KEY') ?? '',
				),
			inject: [ConfigService],
		},
	],
	exports: [DocumentEmbeddingService],
})
export class EventsModule {}
