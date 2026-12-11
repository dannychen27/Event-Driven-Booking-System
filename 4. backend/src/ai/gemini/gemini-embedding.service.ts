import { GoogleGenAI } from '@google/genai';
import {
	GEMINI_EMBEDDING_DIMENSIONS,
	GEMINI_EMBEDDING_MODEL,
} from './constants/gemini-embedding.constants';
import { createGeminiClientConfig } from './gemini-client-config';
import type { GeminiEmbeddingClient } from '../../types/ai/gemini/gemini-embedding.types';
import { isTransientGeminiProviderError } from './gemini-provider-error.helper';

const MAX_EMBEDDING_ATTEMPTS = 3;
const FIRST_RETRY_DELAY_MS = 500;
const SECOND_RETRY_DELAY_MS = 1_000;

export class GeminiEmbeddingService {
	private readonly client?: GeminiEmbeddingClient;

	constructor(
		private readonly apiKey: string,
		client?: GeminiEmbeddingClient,
	) {
		this.client =
			client ??
			(apiKey.trim()
				? new GoogleGenAI(createGeminiClientConfig(apiKey))
				: undefined);
	}

	async embedDocument(title: string, content: string): Promise<number[]> {
		if (!title.trim()) {
			throw new Error('Document title must not be empty');
		}

		if (!content.trim()) {
			throw new Error('Document content must not be empty');
		}

		return this.embed(`title: ${title.trim()} | text: ${content.trim()}`);
	}

	async embedQuery(query: string): Promise<number[]> {
		if (!query.trim()) {
			throw new Error('Search query must not be empty');
		}

		return this.embed(`task: search result | query: ${query.trim()}`);
	}

	private async embed(contents: string): Promise<number[]> {
		if (!this.apiKey.trim()) {
			throw new Error('Gemini API key is required');
		}

		const client = this.client;
		if (!client) {
			throw new Error('Gemini embedding client is unavailable');
		}

		const response = await this.embedWithRetry(contents, client);

		const values = response.embeddings?.[0]?.values;

		if (
			!Array.isArray(values) ||
			values.length !== GEMINI_EMBEDDING_DIMENSIONS ||
			values.some((value) => !Number.isFinite(value))
		) {
			throw new Error(
				`Gemini returned an invalid embedding; expected ${GEMINI_EMBEDDING_DIMENSIONS} finite values`,
			);
		}

		return values;
	}

	private async embedWithRetry(
		contents: string,
		client: GeminiEmbeddingClient,
	) {
		for (let attempt = 1; attempt <= MAX_EMBEDDING_ATTEMPTS; attempt += 1) {
			try {
				return await client.models.embedContent({
					model: GEMINI_EMBEDDING_MODEL,
					contents,
					config: {
						outputDimensionality: GEMINI_EMBEDDING_DIMENSIONS,
					},
				});
			} catch (error) {
				if (
					attempt === MAX_EMBEDDING_ATTEMPTS ||
					!isTransientGeminiProviderError(error)
				) {
					throw error;
				}

				const delayMs =
					attempt === 1 ? FIRST_RETRY_DELAY_MS : SECOND_RETRY_DELAY_MS;

				await new Promise<void>((resolve) => setTimeout(resolve, delayMs));
			}
		}

		throw new Error('Gemini embedding request exhausted its retry attempts');
	}
}
