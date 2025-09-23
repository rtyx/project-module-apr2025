/**
 * Simplified NDCG@5 Evaluation Framework
 *
 * Streamlined implementation for measuring search relevance quality using
 * Normalized Discounted Cumulative Gain at rank 5.
 */

export interface RelevanceJudgment {
  queryId: string;
  documentId: string;
  /** Relevance score: 0 (not relevant), 1 (somewhat relevant), 2 (highly relevant), 3 (perfectly relevant) */
  relevance: 0 | 1 | 2 | 3;
}

export interface SearchResult {
  id: string;
  score: number;
  rank: number;
}

export interface NDCGResult {
  queryId: string;
  /** NDCG@5 score (0-1) */
  ndcg5: number;
  /** Number of relevant documents found in top 5 */
  relevantFound: number;
  /** Total number of relevant documents for this query */
  totalRelevant: number;
}

export interface EvaluationQuery {
  id: string;
  text: string;
  language: 'en' | 'de';
}

/**
 * Calculate Discounted Cumulative Gain at rank k
 */
function calculateDCG(relevanceScores: number[], k: number = 5): number {
  let dcg = 0;
  for (let i = 0; i < Math.min(relevanceScores.length, k); i++) {
    const relevance = relevanceScores[i];
    const position = i + 1;
    dcg += position === 1 ? relevance : relevance / Math.log2(position + 1);
  }
  return dcg;
}

/**
 * Calculate Ideal Discounted Cumulative Gain at rank k
 */
function calculateIDCG(relevanceScores: number[], k: number = 5): number {
  const sortedRelevance = [...relevanceScores].sort((a, b) => b - a);
  return calculateDCG(sortedRelevance, k);
}

/**
 * Calculate Normalized Discounted Cumulative Gain at rank k
 */
export function calculateNDCG(
  actualRelevance: number[],
  allRelevance: number[],
  k: number = 5
): number {
  const dcg = calculateDCG(actualRelevance, k);
  const idcg = calculateIDCG(allRelevance, k);
  return idcg === 0 ? 0 : dcg / idcg;
}

/**
 * Evaluate search results using NDCG@5 metric
 */
export function evaluateNDCG5(
  queryId: string,
  searchResults: SearchResult[],
  judgments: RelevanceJudgment[]
): NDCGResult {
  // Create relevance lookup map
  const relevanceMap = new Map<string, number>();
  const queryJudgments = judgments.filter(j => j.queryId === queryId);

  for (const judgment of queryJudgments) {
    relevanceMap.set(judgment.documentId, judgment.relevance);
  }

  // Extract relevance scores for top 5 results
  const top5Results = searchResults.slice(0, 5);
  const actualRelevance = top5Results.map(
    result => relevanceMap.get(result.id) ?? 0
  );
  const allRelevance = Array.from(relevanceMap.values());

  // Calculate NDCG@5
  const ndcg5 = calculateNDCG(actualRelevance, allRelevance, 5);

  // Count relevant documents
  const relevantFound = actualRelevance.filter(score => score > 0).length;
  const totalRelevant = allRelevance.filter(score => score > 0).length;

  return {
    queryId,
    ndcg5,
    relevantFound,
    totalRelevant,
  };
}

/**
 * Calculate average NDCG@5 across multiple queries
 */
export function calculateAverageNDCG(results: NDCGResult[]): number {
  if (results.length === 0) return 0;
  const totalNDCG = results.reduce((sum, result) => sum + result.ndcg5, 0);
  return totalNDCG / results.length;
}

/**
 * Generate simple evaluation report
 */
export function generateSimpleReport(
  results: NDCGResult[],
  searchSystemName: string
): string {
  if (results.length === 0) {
    return `No evaluation results for ${searchSystemName}`;
  }

  const avgNDCG = calculateAverageNDCG(results);
  const relevantFoundTotal = results.reduce(
    (sum, r) => sum + r.relevantFound,
    0
  );
  const totalRelevantTotal = results.reduce(
    (sum, r) => sum + r.totalRelevant,
    0
  );
  const recallAtK =
    totalRelevantTotal > 0 ? relevantFoundTotal / totalRelevantTotal : 0;

  return `
=== Search Evaluation Report ===
System: ${searchSystemName}
Average NDCG@5: ${avgNDCG.toFixed(4)}
Queries: ${results.length}
Recall@5: ${recallAtK.toFixed(4)} (${relevantFoundTotal}/${totalRelevantTotal})

Per-Query Results:
${results
  .map(
    r =>
      `${r.queryId}: NDCG@5=${r.ndcg5.toFixed(4)}, Found=${r.relevantFound}/${r.totalRelevant}`
  )
  .join('\n')}
`.trim();
}

/**
 * Simple search method comparison
 */
export async function compareSearchMethods(
  queries: EvaluationQuery[],
  judgments: RelevanceJudgment[],
  searchMethods: Array<{
    name: string;
    searchFn: (query: string, k: number) => Promise<SearchResult[]>;
  }>
): Promise<{
  winner: string;
  scores: Record<string, number>;
  results: Record<string, NDCGResult[]>;
}> {
  const results: Record<string, NDCGResult[]> = {};
  const scores: Record<string, number> = {};

  for (const method of searchMethods) {
    const methodResults: NDCGResult[] = [];

    for (const query of queries) {
      try {
        const searchResults = await method.searchFn(query.text, 5);
        const ndcgResult = evaluateNDCG5(query.id, searchResults, judgments);
        methodResults.push(ndcgResult);
      } catch (error) {
        console.error(
          `Error evaluating ${method.name} with query ${query.id}:`,
          error
        );
        methodResults.push({
          queryId: query.id,
          ndcg5: 0,
          relevantFound: 0,
          totalRelevant: 0,
        });
      }
    }

    results[method.name] = methodResults;
    scores[method.name] = calculateAverageNDCG(methodResults);
  }

  const winner = Object.keys(scores).reduce((a, b) =>
    scores[a] > scores[b] ? a : b
  );

  return { winner, scores, results };
}

/**
 * Load evaluation data from JSON files
 */
async function loadEvaluationData(): Promise<{
  queries: EvaluationQuery[];
  judgments: RelevanceJudgment[];
}> {
  const fs = await import('node:fs/promises');
  const path = await import('node:path');
  const { fileURLToPath } = await import('node:url');

  try {
    // Get current directory
    const __filename = fileURLToPath(import.meta.url);
    const __dirname = path.dirname(__filename);

    // Load queries from rag-queries.json
    const queriesPath = path.join(__dirname, '..', 'rag-queries.json');
    const queriesContent = await fs.readFile(queriesPath, 'utf-8');
    const queriesData = JSON.parse(queriesContent);

    // Transform queries to match EvaluationQuery interface
    const queries: EvaluationQuery[] = queriesData.map((q: any) => ({
      id: q.id,
      text: q.text,
      language: q.language,
    }));

    // Load judgments from judgments.json
    const judgmentsPath = path.join(__dirname, 'judgments.json');
    const judgmentsContent = await fs.readFile(judgmentsPath, 'utf-8');
    const judgmentsData = JSON.parse(judgmentsContent);

    // Transform judgments to match RelevanceJudgment interface
    const judgments: RelevanceJudgment[] = [];
    for (const queryJudgment of judgmentsData) {
      // Find the corresponding query to get the queryId
      const query = queries.find(q =>
        q.text.toLowerCase().includes(queryJudgment.query.toLowerCase())
      );
      if (query) {
        for (const judgment of queryJudgment.judgments) {
          judgments.push({
            queryId: query.id,
            documentId: judgment.doc_id,
            relevance: judgment.relevance,
          });
        }
      }
    }

    return { queries, judgments };
  } catch (error) {
    console.error('Error loading evaluation data from JSON files:', error);
    throw new Error(
      `Failed to load evaluation data: ${error instanceof Error ? error.message : 'Unknown error'}`
    );
  }
}

/**
 * Run NDCG@5 evaluation (main entry point)
 */
async function runNDCGEvaluation(): Promise<void> {
  try {
    console.log('🚀 Starting NDCG@5 Evaluation...\n');

    // Load evaluation data
    console.log('📋 Loading evaluation data...');
    const { queries, judgments } = await loadEvaluationData();
    console.log(`   Queries: ${queries.length}`);
    console.log(`   Judgments: ${judgments.length}\n`);

    // Define search methods to compare
    const searchMethods = [
      {
        name: 'lexical-only',
        searchFn: async (query: string, k: number) => {
          const { lexicalSearch } = await import('../../rag/stores/es');
          const searchResponse = await lexicalSearch(query, k, {});
          return searchResponse.hits.map((hit: any, index: number) => ({
            id: hit._id,
            score: hit._score,
            rank: index,
          }));
        },
      },
      {
        name: 'vector-only',
        searchFn: async (query: string, k: number) => {
          const { knnSearch } = await import('../../rag/stores/es');
          const { OpenAIEmbeddings } = await import('@langchain/openai');

          const embeddings = new OpenAIEmbeddings({
            apiKey: process.env.OPENAI_API_KEY,
            model: process.env.EMBED_MODEL || 'text-embedding-3-small',
          });

          let embedding: number[];
          try {
            embedding = await embeddings.embedQuery(query);
          } catch (error) {
            console.warn('Embedding generation failed, using mock embedding');
            embedding = Array(1536)
              .fill(0)
              .map(() => Math.random() * 2 - 1);
          }

          const searchResponse = await knnSearch(embedding, k, {});
          return searchResponse.hits.map((hit: any, index: number) => ({
            id: hit._id,
            score: hit._score,
            rank: index,
          }));
        },
      },
      {
        name: 'hybrid',
        searchFn: async (query: string, k: number) => {
          const { hybridSearch } = await import('../../rag/stores/es');
          const { OpenAIEmbeddings } = await import('@langchain/openai');

          const embeddings = new OpenAIEmbeddings({
            apiKey: process.env.OPENAI_API_KEY,
            model: process.env.EMBED_MODEL || 'text-embedding-3-small',
          });

          let embedding: number[];
          try {
            embedding = await embeddings.embedQuery(query);
          } catch (error) {
            console.warn('Embedding generation failed, using mock embedding');
            embedding = Array(1536)
              .fill(0)
              .map(() => Math.random() * 2 - 1);
          }

          const searchResults = await hybridSearch(query, embedding, k, {});
          return searchResults.map((result: any, index: number) => ({
            id: result.id,
            score: result.score,
            rank: index,
          }));
        },
      },
    ];

    // Run comparison
    console.log('🔍 Running search method comparison...');
    const startTime = Date.now();
    const comparisonResult = await compareSearchMethods(
      queries,
      judgments,
      searchMethods
    );
    const executionTimeMs = Date.now() - startTime;

    // Generate summary
    const summary = `
=== Search Method Comparison Results ===

Performance Ranking:
${Object.entries(comparisonResult.scores)
  .sort(([, a], [, b]) => b - a)
  .map(
    ([method, score], i) => `${i + 1}. ${method}: NDCG@5=${score.toFixed(4)}`
  )
  .join('\n')}

Winner: ${comparisonResult.winner} (NDCG@5: ${comparisonResult.scores[comparisonResult.winner].toFixed(4)})

Improvements vs Lexical-Only:
${Object.entries(comparisonResult.scores)
  .filter(([method]) => method !== 'lexical-only')
  .map(([method, score]) => {
    const improvement =
      ((score - comparisonResult.scores['lexical-only']) /
        comparisonResult.scores['lexical-only']) *
      100;
    return `- ${method}: ${improvement > 0 ? '+' : ''}${improvement.toFixed(1)}%`;
  })
  .join('\n')}
`.trim();

    // Display results
    console.log('\n📈 Evaluation Results:');
    console.log('========================');
    console.log(summary);

    // Export results
    const path = await import('node:path');
    const { fileURLToPath } = await import('node:url');
    const __filename = fileURLToPath(import.meta.url);
    const __dirname = path.dirname(__filename);
    const outputPath = path.join(__dirname, 'ndcg-evaluation-results.json');
    const fs = await import('fs');
    const result = {
      timestamp: new Date(),
      winner: comparisonResult.winner,
      scores: comparisonResult.scores,
      summary,
      executionTimeMs,
    };
    fs.writeFileSync(outputPath, JSON.stringify(result, null, 2));
    console.log(`\n💾 Results exported to: ${outputPath}`);

    console.log(`\n✅ Evaluation completed successfully!`);
    console.log(`⏱️  Total time: ${executionTimeMs}ms`);
    console.log(`🏆 Best method: ${comparisonResult.winner}`);
  } catch (error) {
    console.error('\n❌ Evaluation failed:', error);
    process.exit(1);
  }
}

// Run evaluation if this file is executed directly
if (import.meta.url === `file://${process.argv[1]}`) {
  import('dotenv/config').then(() => runNDCGEvaluation()).catch(console.error);
}
