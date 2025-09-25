export interface Embeddings {
  dims: number;

  embed(texts: string[]): Promise<number[][]>;
}

export class OpenAIEmbeddings implements Embeddings {
  public dims: number;
  private readonly apiKey: string;
  private readonly model: string;

  constructor(
    apiKey = process.env.OPENAI_API_KEY || '',
    model = process.env.EMBED_MODEL || 'text-embedding-3-small',
    dims = Number(process.env.EMBED_DIMS || 1536)
  ) {
    if (!apiKey) throw new Error('OPENAI_API_KEY missing');
    this.apiKey = apiKey;
    this.model = model;
    this.dims = dims;
  }

  async embed(texts: string[]): Promise<number[][]> {
    const BATCH = 64;
    const out: number[][] = [];
    for (let i = 0; i < texts.length; i += BATCH) {
      const batch = texts.slice(i, i + BATCH);
      const res = await fetch('https://api.openai.com/v1/embeddings', {
        method: 'POST',
        headers: {
          Authorization: `Bearer ${this.apiKey}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ input: batch, model: this.model }),
      });
      if (!res.ok) {
        const t = await res.text();
        throw new Error(`Embeddings failed: ${res.status} ${t}`);
      }
      const json = await res.json();
      for (const d of json.data) out.push(d.embedding as number[]);
    }
    return out;
  }
}
