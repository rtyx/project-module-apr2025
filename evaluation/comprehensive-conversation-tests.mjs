#!/usr/bin/env node

/**
 * Comprehensive Conversational RAG Test Scenarios
 * Tests various conversation patterns, user types, and edge cases
 */

const ENDPOINT = 'http://localhost:3000/api/en/rag/answer';

const testScenarios = [
  // === BASIC CONVERSATION FLOWS ===
  {
    name: 'Art Novice Discovery Flow',
    description: 'First-time museum visitor exploring an artwork',
    queries: [
      {
        q: 'hi there',
        context: { type: 'artwork', id: '4161', lang: 'en' },
        history: [],
      },
      {
        q: 'what am I looking at?',
        context: { type: 'artwork', id: '4161', lang: 'en' },
        history: [
          { role: 'user', content: 'hi there' },
          { role: 'assistant', content: "Hello! I'm here to help you learn about this artwork." },
        ],
      },
      {
        q: "I don't really get it. What's the point?",
        context: { type: 'artwork', id: '4161', lang: 'en' },
        history: [], // Will be built dynamically
      },
      {
        q: 'is this worth a lot of money?',
        context: { type: 'artwork', id: '4161', lang: 'en' },
        history: [],
      },
      {
        q: 'thanks for explaining!',
        context: { type: 'artwork', id: '4161', lang: 'en' },
        history: [],
      },
    ],
  },

  // === ART STUDENT/EXPERT FLOW ===
  {
    name: 'Art Student Research Flow',
    description: 'Art history student doing research',
    queries: [
      {
        q: 'Can you tell me about the conceptual framework of this piece?',
        context: { type: 'artwork', id: '4161', lang: 'en' },
        history: [],
      },
      {
        q: "How does this relate to Margolles' broader body of work?",
        context: { type: 'artwork', id: '4161', lang: 'en' },
        history: [],
      },
      {
        q: 'What art historical precedents influenced this work?',
        context: { type: 'artwork', id: '4161', lang: 'en' },
        history: [],
      },
      {
        q: 'Is there any scholarly literature about this specific piece?',
        context: { type: 'artwork', id: '4161', lang: 'en' },
        history: [],
      },
    ],
  },

  // === EMOTIONAL/PERSONAL RESPONSES ===
  {
    name: 'Emotional Response Flow',
    description: 'User having strong emotional reactions',
    queries: [
      {
        q: 'this is disturbing',
        context: { type: 'artwork', id: '4161', lang: 'en' },
        history: [],
      },
      {
        q: 'why would someone make this?',
        context: { type: 'artwork', id: '4161', lang: 'en' },
        history: [],
      },
      {
        q: 'I find this really moving actually',
        context: { type: 'artwork', id: '4161', lang: 'en' },
        history: [],
      },
      {
        q: 'wow',
        context: { type: 'artwork', id: '4161', lang: 'en' },
        history: [],
      },
    ],
  },

  // === COMPARISON AND CONTEXT ===
  {
    name: 'Contextual Comparison Flow',
    description: 'User asking about relationships and comparisons',
    queries: [
      {
        q: 'How is this different from traditional sculpture?',
        context: { type: 'artwork', id: '4161', lang: 'en' },
        history: [],
      },
      {
        q: 'Are there other artists doing similar work?',
        context: { type: 'artwork', id: '4161', lang: 'en' },
        history: [],
      },
      {
        q: 'Does the museum have other works by this artist?',
        context: { type: 'artwork', id: '4161', lang: 'en' },
        history: [],
      },
      {
        q: "What else should I see while I'm here?",
        context: { type: 'artwork', id: '4161', lang: 'en' },
        history: [],
      },
    ],
  },

  // === TECHNICAL/PRACTICAL QUESTIONS ===
  {
    name: 'Technical Information Flow',
    description: 'User interested in technical and practical aspects',
    queries: [
      {
        q: 'How was this made?',
        context: { type: 'artwork', id: '4161', lang: 'en' },
        history: [],
      },
      {
        q: 'What kind of concrete did they use?',
        context: { type: 'artwork', id: '4161', lang: 'en' },
        history: [],
      },
      {
        q: 'How long did it take to make?',
        context: { type: 'artwork', id: '4161', lang: 'en' },
        history: [],
      },
      {
        q: 'Can I take photos?',
        context: { type: 'artwork', id: '4161', lang: 'en' },
        history: [],
      },
      {
        q: 'Is this fragile?',
        context: { type: 'artwork', id: '4161', lang: 'en' },
        history: [],
      },
    ],
  },

  // === CONFUSED/FRUSTRATED USER ===
  {
    name: 'Confused User Flow',
    description: 'User having trouble understanding or navigating',
    queries: [
      {
        q: "I'm confused",
        context: { type: 'artwork', id: '4161', lang: 'en' },
        history: [],
      },
      {
        q: 'can you explain that differently?',
        context: { type: 'artwork', id: '4161', lang: 'en' },
        history: [],
      },
      {
        q: "I still don't get it",
        context: { type: 'artwork', id: '4161', lang: 'en' },
        history: [],
      },
      {
        q: "maybe art isn't for me",
        context: { type: 'artwork', id: '4161', lang: 'en' },
        history: [],
      },
      {
        q: 'actually, tell me something interesting about it',
        context: { type: 'artwork', id: '4161', lang: 'en' },
        history: [],
      },
    ],
  },

  // === CASUAL CONVERSATION PATTERNS ===
  {
    name: 'Casual Chat Flow',
    description: 'Natural, informal conversation patterns',
    queries: [
      {
        q: 'hey',
        context: { type: 'artwork', id: '4161', lang: 'en' },
        history: [],
      },
      {
        q: "so what's the deal with this thing?",
        context: { type: 'artwork', id: '4161', lang: 'en' },
        history: [],
      },
      {
        q: 'huh',
        context: { type: 'artwork', id: '4161', lang: 'en' },
        history: [],
      },
      {
        q: "that's wild",
        context: { type: 'artwork', id: '4161', lang: 'en' },
        history: [],
      },
      {
        q: 'anything else cool about it?',
        context: { type: 'artwork', id: '4161', lang: 'en' },
        history: [],
      },
      {
        q: 'alright cool, thanks dude',
        context: { type: 'artwork', id: '4161', lang: 'en' },
        history: [],
      },
    ],
  },

  // === MULTILINGUAL ATTEMPTS ===
  {
    name: 'Language Mix Flow',
    description: 'User mixing languages or having language issues',
    queries: [
      {
        q: 'Was ist das?',
        context: { type: 'artwork', id: '4161', lang: 'en' },
        history: [],
      },
      {
        q: 'sorry, what is this?',
        context: { type: 'artwork', id: '4161', lang: 'en' },
        history: [],
      },
      {
        q: 'can you explain in simple English?',
        context: { type: 'artwork', id: '4161', lang: 'en' },
        history: [],
      },
    ],
  },

  // === TYPOS AND SPEECH-TO-TEXT ERRORS ===
  {
    name: 'Input Error Handling Flow',
    description: 'Common typos, autocorrect, and speech recognition errors',
    queries: [
      {
        q: "what's thi?",
        context: { type: 'artwork', id: '4161', lang: 'en' },
        history: [],
      },
      {
        q: 'who mad this',
        context: { type: 'artwork', id: '4161', lang: 'en' },
        history: [],
      },
      {
        q: 'Teresa margins?',
        context: { type: 'artwork', id: '4161', lang: 'en' },
        history: [],
      },
      {
        q: 'win was it maid',
        context: { type: 'artwork', id: '4161', lang: 'en' },
        history: [],
      },
    ],
  },

  // === RAPID-FIRE QUESTIONS ===
  {
    name: 'Quick Fire Questions Flow',
    description: 'User asking multiple quick questions in succession',
    queries: [
      {
        q: 'who made this',
        context: { type: 'artwork', id: '4161', lang: 'en' },
        history: [],
      },
      {
        q: 'when',
        context: { type: 'artwork', id: '4161', lang: 'en' },
        history: [],
      },
      {
        q: 'where',
        context: { type: 'artwork', id: '4161', lang: 'en' },
        history: [],
      },
      {
        q: 'why',
        context: { type: 'artwork', id: '4161', lang: 'en' },
        history: [],
      },
      {
        q: 'how much',
        context: { type: 'artwork', id: '4161', lang: 'en' },
        history: [],
      },
    ],
  },

  // === EDGE CASES ===
  {
    name: 'Edge Cases Flow',
    description: 'Unusual inputs and edge cases',
    queries: [
      {
        q: '',
        context: { type: 'artwork', id: '4161', lang: 'en' },
        history: [],
      },
      {
        q: '...',
        context: { type: 'artwork', id: '4161', lang: 'en' },
        history: [],
      },
      {
        q: '???',
        context: { type: 'artwork', id: '4161', lang: 'en' },
        history: [],
      },
      {
        q: 'a'.repeat(1000), // Very long query
        context: { type: 'artwork', id: '4161', lang: 'en' },
        history: [],
      },
      {
        q: '🎨🖼️👀',
        context: { type: 'artwork', id: '4161', lang: 'en' },
        history: [],
      },
    ],
  },

  // === CONTEXT SWITCHING ===
  {
    name: 'Context Switching Flow',
    description: 'User changing topics mid-conversation',
    queries: [
      {
        q: 'tell me about this artwork',
        context: { type: 'artwork', id: '4161', lang: 'en' },
        history: [],
      },
      {
        q: "actually, where's the bathroom?",
        context: { type: 'artwork', id: '4161', lang: 'en' },
        history: [],
      },
      {
        q: 'never mind, back to the art',
        context: { type: 'artwork', id: '4161', lang: 'en' },
        history: [],
      },
      {
        q: 'what time do you close?',
        context: { type: 'artwork', id: '4161', lang: 'en' },
        history: [],
      },
    ],
  },

  // === PERSON-FOCUSED CONVERSATION ===
  {
    name: 'Artist Deep Dive Flow',
    description: 'User primarily interested in the artist',
    queries: [
      {
        q: 'Tell me about Teresa Margolles',
        context: { type: 'person', id: '93052', lang: 'en' },
        history: [],
      },
      {
        q: 'What other works has she made?',
        context: { type: 'person', id: '93052', lang: 'en' },
        history: [],
      },
      {
        q: 'Is she still alive?',
        context: { type: 'person', id: '93052', lang: 'en' },
        history: [],
      },
      {
        q: "What's her most famous work?",
        context: { type: 'person', id: '93052', lang: 'en' },
        history: [],
      },
      {
        q: 'Has she won any awards?',
        context: { type: 'person', id: '93052', lang: 'en' },
        history: [],
      },
    ],
  },

  // === COMPARATIVE ANALYSIS ===
  {
    name: 'Art Historical Analysis Flow',
    description: 'User making sophisticated art historical connections',
    queries: [
      {
        q: 'How does this relate to memento mori traditions?',
        context: { type: 'artwork', id: '4161', lang: 'en' },
        history: [],
      },
      {
        q: 'What about death masks in art history?',
        context: { type: 'artwork', id: '4161', lang: 'en' },
        history: [],
      },
      {
        q: 'Is this influenced by Mexican Day of the Dead traditions?',
        context: { type: 'artwork', id: '4161', lang: 'en' },
        history: [],
      },
      {
        q: 'How does concrete as a material contribute to the meaning?',
        context: { type: 'artwork', id: '4161', lang: 'en' },
        history: [],
      },
    ],
  },
];

// Test execution function
async function runConversationTest(scenario) {
  console.log(`\n🎭 Testing: ${scenario.name}`);
  console.log(`📖 ${scenario.description}`);
  console.log('='.repeat(60));

  let conversationHistory = [];

  for (let i = 0; i < scenario.queries.length; i++) {
    const query = { ...scenario.queries[i] };

    // Use accumulated history instead of predefined history
    query.history = [...conversationHistory];

    console.log(`\n${i + 1}. User: "${query.q}"`);

    try {
      const response = await fetch(ENDPOINT, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(query),
      });

      if (!response.ok) {
        console.log(`   ❌ Error: ${response.status}`);
        continue;
      }

      const result = await response.json();
      const answer = result.answer || '(No response)';
      console.log(`   🤖 Bot: "${answer.substring(0, 150)}${answer.length > 150 ? '...' : ''}"`);

      // Analyze response quality
      if (answer.includes("I don't have information")) {
        console.log(`   ⚠️  Generic fallback response`);
      }
      if (result.citations && result.citations.length > 0) {
        console.log(`   📚 Citations: ${result.citations.length}`);
      }

      // Add to conversation history for next query
      conversationHistory.push({
        role: 'user',
        content: query.q,
      });
      conversationHistory.push({
        role: 'assistant',
        content: answer,
      });

      // Keep history reasonable length
      if (conversationHistory.length > 12) {
        conversationHistory = conversationHistory.slice(-8);
      }
    } catch (error) {
      console.log(`   ❌ Network Error: ${error.message}`);
    }

    // Small delay between requests
    await new Promise(resolve => setTimeout(resolve, 100));
  }
}

async function runAllConversationTests() {
  console.log('🧪 Running Comprehensive Conversational RAG Tests');
  console.log('='.repeat(80));

  for (const scenario of testScenarios) {
    try {
      await runConversationTest(scenario);
    } catch (error) {
      console.error(`❌ Scenario "${scenario.name}" failed:`, error.message);
    }
  }

  console.log('\n\n📊 Test Summary');
  console.log('='.repeat(50));
  console.log(`✅ Tested ${testScenarios.length} conversation scenarios`);
  console.log('🔍 Key areas tested:');
  console.log('   • Art novice vs expert conversations');
  console.log('   • Emotional and personal responses');
  console.log('   • Technical and practical questions');
  console.log('   • Casual conversation patterns');
  console.log('   • Error handling (typos, edge cases)');
  console.log('   • Context switching and topic changes');
  console.log('   • Multilingual attempts');
  console.log('   • Rapid-fire questioning');
  console.log('   • Art historical analysis');
  console.log('   • Person-focused inquiries');
}

// Run tests if script is executed directly
if (process.argv[1].includes('comprehensive-conversation-tests.mjs')) {
  runAllConversationTests().catch(console.error);
}

export { runAllConversationTests, runConversationTest, testScenarios };
