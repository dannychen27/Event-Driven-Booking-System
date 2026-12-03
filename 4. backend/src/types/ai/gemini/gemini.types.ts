export type GeminiClient = {
  models: {
    generateContent: (args: {
      model: string;
      contents: string;
      config: {
        responseMimeType: string;
      } & (
        | {
            responseSchema: object;
            responseJsonSchema?: never;
          }
        | {
            responseJsonSchema: object;
            responseSchema?: never;
          }
      );
    }) => Promise<{ text?: string }>;
  };
};
