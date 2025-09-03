/**
 * Relevance scoring to filter context and prevent hallucinations
 */

export interface RelevanceScore {
  score: number;
  reasons: string[];
  shouldInclude: boolean;
}

export class RelevanceScorer {
  /**
   * Score context relevance for artwork queries
   */
  scoreArtworkContext(
    artworkTitle: string,
    artworkId: string,
    contextDoc: any,
    threshold: number = 0.6
  ): RelevanceScore {
    // For external documents, use a more permissive scoring approach
    if (
      contextDoc.type === 'external' ||
      contextDoc.metadata?.sourceType === 'wikipedia'
    ) {
      return this.scoreExternalContext(
        artworkTitle,
        artworkId,
        contextDoc,
        threshold
      );
    }
    let score = 0;
    const reasons: string[] = [];

    // Direct artwork mention (highest relevance)
    if (this.hasDirectArtworkMention(contextDoc, artworkTitle, artworkId)) {
      score += 0.5;
      reasons.push('Direct artwork mention');
    }

    // Artist mention for the specific artwork
    if (this.hasArtistContextMatch(contextDoc, artworkId)) {
      score += 0.3;
      reasons.push('Artist context match');
    }

    // Exhibition or catalog reference
    if (this.hasExhibitionReference(contextDoc, artworkId)) {
      score += 0.2;
      reasons.push('Exhibition reference');
    }

    // Temporal relevance (creation period)
    if (this.hasTemporalRelevance(contextDoc, artworkId)) {
      score += 0.1;
      reasons.push('Temporal relevance');
    }

    // Penalize generic content
    if (this.isGenericContent(contextDoc)) {
      score -= 0.3;
      reasons.push('Generic content penalty');
    }

    // Penalize location mentions without artwork context
    if (this.hasUnrelatedLocationMention(contextDoc, artworkTitle)) {
      score -= 0.4;
      reasons.push('Unrelated location mention penalty');
    }

    return {
      score: Math.max(0, Math.min(1, score)),
      reasons,
      shouldInclude: score >= threshold,
    };
  }

  /**
   * More permissive scoring for external documents (Wikipedia, etc.)
   */
  private scoreExternalContext(
    artworkTitle: string,
    artworkId: string,
    contextDoc: any,
    threshold: number = 0.3
  ): RelevanceScore {
    let score = 0.4; // Start with base relevance for external sources
    const reasons: string[] = ['External document base score'];
    const content = contextDoc.content?.toLowerCase() || '';

    // Check for artist name or artwork mentions
    if (this.hasDirectArtworkMention(contextDoc, artworkTitle, artworkId)) {
      score += 0.3;
      reasons.push('Direct artwork/artist mention');
    }

    // Check for art-related content
    const artTerms = [
      'painting',
      'artwork',
      'museum',
      'exhibition',
      'gallery',
      'collection',
    ];
    if (artTerms.some(term => content.includes(term))) {
      score += 0.2;
      reasons.push('Art-related content');
    }

    // Don't heavily penalize location mentions in external documents
    // They often contain valid biographical or historical information

    return {
      score: Math.max(0.1, Math.min(1, score)), // Minimum 0.1 for external docs
      reasons,
      shouldInclude: score >= threshold,
    };
  }

  private hasDirectArtworkMention(
    doc: any,
    title: string,
    id: string
  ): boolean {
    const content = doc.content?.toLowerCase() || '';
    const titleLower = title.toLowerCase();

    return (
      content.includes(titleLower) ||
      content.includes(id) ||
      content.includes(`"${titleLower}"`)
    );
  }

  private hasArtistContextMatch(doc: any, artworkId: string): boolean {
    // Check if document specifically discusses the artist in context of this artwork
    return (
      doc.metadata?.artworkId === artworkId ||
      doc.metadata?.relatedArtworks?.includes(artworkId)
    );
  }

  private hasExhibitionReference(doc: any, artworkId: string): boolean {
    return (
      doc.type === 'exhibition' &&
      (doc.metadata?.featuredArtworks?.includes(artworkId) ||
        doc.metadata?.artworkId === artworkId)
    );
  }

  private hasTemporalRelevance(doc: any, artworkId: string): boolean {
    // Placeholder for temporal matching logic
    return false;
  }

  private isGenericContent(doc: any): boolean {
    const content = doc.content?.toLowerCase() || '';
    const genericTerms = [
      'art history',
      'general information',
      'overview',
      'introduction',
    ];

    return (
      genericTerms.some(term => content.includes(term)) &&
      !content.includes('specific') &&
      !content.includes('particular artwork')
    );
  }

  private hasUnrelatedLocationMention(doc: any, artworkTitle: string): boolean {
    // For external documents (like Wikipedia), location mentions are generally valid
    if (doc.type === 'external' || doc.metadata?.sourceType === 'wikipedia') {
      return false;
    }

    // For provenance documents, historical locations are expected
    if (
      doc.section === 'provenance' ||
      doc.metadata?.section === 'provenance'
    ) {
      return false;
    }

    // Otherwise assume content is relevant - let natural ranking decide
    return false;
  }
}
