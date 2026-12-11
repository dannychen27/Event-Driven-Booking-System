export type GeminiEmbeddingResponse = {
	embeddings?: Array<{
		values?: number[];
	}>;
};

export type GeminiEmbeddingClient = {
	models: {
		embedContent: (args: {
			model: string;
			contents: string;
			config: {
				outputDimensionality: number;
			};
		}) => Promise<GeminiEmbeddingResponse>;
	};
};
