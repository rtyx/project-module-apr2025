export interface Embeddings {
  embed(texts: string[]): Promise<number[][]>;
  dims: number;
}

export class OpenAIEmbeddings implements Embeddings {
  public dims: number;
  constructor(
    _apiKey = process.env.OPENAI_API_KEY || "",
    model = process.env.EMBED_MODEL || "text-embedding-3-small",
    dims = Number(process.env.EMBED_DIMS || 1536)
  ) {
    this.dims = dims;
    // model kept for later use
    void model;
  }
  async embed(_texts: string[]): Promise<number[][]> {
    throw new Error("Embeddings not implemented yet (will be added in Step 3).");
  }
}
