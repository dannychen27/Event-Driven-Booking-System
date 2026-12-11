import { ApiError } from "@google/genai";
import { GeminiEmbeddingService } from "../../../4. backend/src/ai/gemini/gemini-embedding.service";
import {
  GEMINI_EMBEDDING_DIMENSIONS,
  GEMINI_EMBEDDING_MODEL,
} from "../../../4. backend/src/ai/gemini/constants/gemini-embedding.constants";
import type { GeminiEmbeddingClient } from "../../../4. backend/src/types/ai/gemini/gemini-embedding.types";

describe("GeminiEmbeddingService", () => {
  const validEmbedding = Array<number>(GEMINI_EMBEDDING_DIMENSIONS).fill(0.25);

  const createClient = (
    response: unknown = {
      embeddings: [{ values: validEmbedding }],
    },
  ) => {
    const embedContent = jest.fn().mockResolvedValue(response);

    const client = {
      models: { embedContent },
    } as unknown as GeminiEmbeddingClient;

    return { client, embedContent };
  };

  describe("embedDocument", () => {
    it("should format document title and content", async () => {
      const { client, embedContent } = createClient();
      const service = new GeminiEmbeddingService("test-api-key", client);

      const result = await service.embedDocument(
        "  Summer Concert  ",
        "  Live music at the waterfront.  ",
      );

      expect(result).toEqual(validEmbedding);
      expect(embedContent).toHaveBeenCalledWith({
        model: GEMINI_EMBEDDING_MODEL,
        contents: "title: Summer Concert | text: Live music at the waterfront.",
        config: {
          outputDimensionality: GEMINI_EMBEDDING_DIMENSIONS,
        },
      });
    });

    it("should reject an empty document title", async () => {
      const { client, embedContent } = createClient();
      const service = new GeminiEmbeddingService("test-api-key", client);

      await expect(
        service.embedDocument("   ", "Some content"),
      ).rejects.toThrow("Document title must not be empty");

      expect(embedContent).not.toHaveBeenCalled();
    });

    it("should reject empty document content", async () => {
      const { client, embedContent } = createClient();
      const service = new GeminiEmbeddingService("test-api-key", client);

      await expect(
        service.embedDocument("Summer Concert", "   "),
      ).rejects.toThrow("Document content must not be empty");

      expect(embedContent).not.toHaveBeenCalled();
    });
  });

  describe("embedQuery", () => {
    it("should format a search query", async () => {
      const { client, embedContent } = createClient();
      const service = new GeminiEmbeddingService("test-api-key", client);

      const result = await service.embedQuery(
        "  accessible outdoor music events  ",
      );

      expect(result).toEqual(validEmbedding);
      expect(embedContent).toHaveBeenCalledWith({
        model: GEMINI_EMBEDDING_MODEL,
        contents:
          "task: search result | query: accessible outdoor music events",
        config: {
          outputDimensionality: GEMINI_EMBEDDING_DIMENSIONS,
        },
      });
    });

    it("should reject an empty query", async () => {
      const { client, embedContent } = createClient();
      const service = new GeminiEmbeddingService("test-api-key", client);

      await expect(service.embedQuery("   ")).rejects.toThrow(
        "Search query must not be empty",
      );

      expect(embedContent).not.toHaveBeenCalled();
    });
  });

  describe("embedding response validation", () => {
    it("should return an embedding with the configured dimensions", async () => {
      const { client } = createClient();
      const service = new GeminiEmbeddingService("test-api-key", client);

      const result = await service.embedQuery("music events");

      expect(result).toHaveLength(GEMINI_EMBEDDING_DIMENSIONS);
      expect(result.every(Number.isFinite)).toBe(true);
    });

    it("should reject a response with no embeddings", async () => {
      const { client } = createClient({});
      const service = new GeminiEmbeddingService("test-api-key", client);

      await expect(service.embedQuery("music events")).rejects.toThrow(
        "Gemini returned an invalid embedding",
      );
    });

    it("should reject an embedding with the wrong dimensions", async () => {
      const { client } = createClient({
        embeddings: [{ values: [0.1, 0.2, 0.3] }],
      });
      const service = new GeminiEmbeddingService("test-api-key", client);

      await expect(service.embedQuery("music events")).rejects.toThrow(
        `Gemini returned an invalid embedding; expected ${GEMINI_EMBEDDING_DIMENSIONS} finite values`,
      );
    });

    it("should reject non-finite embedding values", async () => {
      const malformedEmbedding = [...validEmbedding];
      malformedEmbedding[0] = Number.NaN;

      const { client } = createClient({
        embeddings: [{ values: malformedEmbedding }],
      });
      const service = new GeminiEmbeddingService("test-api-key", client);

      await expect(service.embedQuery("music events")).rejects.toThrow(
        "Gemini returned an invalid embedding",
      );
    });
  });

  describe("transient provider retries", () => {
    afterEach(() => {
      jest.useRealTimers();
    });

    it.each([429, 503])(
      "should retry transient provider status %i and recover",
      async (status) => {
        jest.useFakeTimers();

        const providerError = new ApiError({
          message: "Temporary Gemini failure",
          status,
        });
        const { client, embedContent } = createClient();
        embedContent
          .mockRejectedValueOnce(providerError)
          .mockResolvedValueOnce({
            embeddings: [{ values: validEmbedding }],
          });

        const service = new GeminiEmbeddingService("test-api-key", client);
        const resultPromise = service.embedQuery("music events");

        await jest.advanceTimersByTimeAsync(500);

        await expect(resultPromise).resolves.toEqual(validEmbedding);
        expect(embedContent).toHaveBeenCalledTimes(2);
      },
    );

    it("should stop after three attempts when transient failures persist", async () => {
      jest.useFakeTimers();

      const providerError = new ApiError({
        message: "Gemini remains unavailable",
        status: 503,
      });
      const { client, embedContent } = createClient();
      embedContent.mockRejectedValue(providerError);

      const service = new GeminiEmbeddingService("test-api-key", client);
      const resultPromise = service.embedQuery("music events");
      const rejectionAssertion = expect(resultPromise).rejects.toBe(
        providerError,
      );

      await jest.advanceTimersByTimeAsync(1_500);

      await rejectionAssertion;
      expect(embedContent).toHaveBeenCalledTimes(3);
    });

    it("should not retry non-transient provider errors", async () => {
      const providerError = new ApiError({
        message: "Invalid request",
        status: 400,
      });
      const { client, embedContent } = createClient();
      embedContent.mockRejectedValue(providerError);

      const service = new GeminiEmbeddingService("test-api-key", client);

      await expect(service.embedQuery("music events")).rejects.toBe(providerError);
      expect(embedContent).toHaveBeenCalledTimes(1);
    });

    it("should not retry an invalid embedding response", async () => {
      const { client, embedContent } = createClient({
        embeddings: [{ values: [0.1, 0.2, 0.3] }],
      });
      const service = new GeminiEmbeddingService("test-api-key", client);

      await expect(service.embedQuery("music events")).rejects.toThrow(
        "Gemini returned an invalid embedding",
      );
      expect(embedContent).toHaveBeenCalledTimes(1);
    });
  });

  describe("API key and provider errors", () => {
    it("should reject requests when the API key is missing", async () => {
      const { client, embedContent } = createClient();
      const service = new GeminiEmbeddingService("", client);

      await expect(service.embedQuery("music events")).rejects.toThrow(
        "Gemini API key is required",
      );

      expect(embedContent).not.toHaveBeenCalled();
    });

    it("should propagate Gemini API failures", async () => {
      const providerError = new Error("Gemini unavailable");
      const { client, embedContent } = createClient();
      embedContent.mockRejectedValue(providerError);

      const service = new GeminiEmbeddingService("test-api-key", client);

      await expect(service.embedQuery("music events")).rejects.toThrow(
        "Gemini unavailable",
      );
    });
  });
});
