/**
 * Context validation to prevent hallucinations
 */

export interface ContextValidationResult {
  isValid: boolean;
  confidence: number;
  reasons: string[];
}

export class ContextValidator {
  /**
   * Validates that context is directly relevant to the queried entity
   */
  validateArtworkContext(
    artworkId: string,
    artworkTitle: string,
    context: any[]
  ): ContextValidationResult {
    const validContext = context.filter(doc => {
      // Check if document explicitly mentions the artwork
      const mentionsArtwork = this.checkArtworkMention(
        doc,
        artworkId,
        artworkTitle
      );

      // Check if document is from a reliable source
      const reliableSource = this.validateSource(doc);

      // Check semantic relevance score
      const relevanceScore = this.calculateRelevance(doc, artworkTitle);

      return mentionsArtwork && reliableSource && relevanceScore > 0.7;
    });

    return {
      isValid: validContext.length > 0,
      confidence: validContext.length / Math.max(context.length, 1),
      reasons: this.getValidationReasons(context, validContext),
    };
  }

  private checkArtworkMention(
    doc: any,
    artworkId: string,
    title: string
  ): boolean {
    const content = doc.content?.toLowerCase() || '';
    const titleLower = title.toLowerCase();

    // Exact title match or artwork ID reference
    return (
      content.includes(titleLower) ||
      content.includes(artworkId) ||
      content.includes(`artwork: ${titleLower}`)
    );
  }

  private validateSource(doc: any): boolean {
    // Ensure source is directly related to the specific artwork
    const allowedSources = [
      'catalog',
      'exhibition',
      'provenance',
      'conservation',
    ];
    return allowedSources.some(
      source =>
        doc.source?.type?.includes(source) ||
        doc.metadata?.source?.includes(source)
    );
  }

  private calculateRelevance(doc: any, artworkTitle: string): number {
    // Basic relevance scoring - could be enhanced with embeddings
    const content = doc.content?.toLowerCase() || '';
    const titleLower = artworkTitle.toLowerCase();
    const titleWords = titleLower.split(' ');

    let score = 0;
    titleWords.forEach(word => {
      if (word.length > 2 && content.includes(word)) {
        score += 0.3;
      }
    });

    return Math.min(score, 1.0);
  }

  private getValidationReasons(original: any[], valid: any[]): string[] {
    const filtered = original.length - valid.length;
    return filtered > 0
      ? [`Filtered ${filtered} low-relevance documents`]
      : ['All context validated as relevant'];
  }
}
