import { NextRequest, NextResponse } from 'next/server';

export async function POST(req: NextRequest) {
  try {
    const { text } = await req.json();

    if (!text || typeof text !== 'string') {
      return NextResponse.json({ error: 'Text is required' }, { status: 400 });
    }

    // Use OpenAI to detect language
    const response = await fetch('https://api.openai.com/v1/chat/completions', {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${process.env.OPENAI_API_KEY}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        model: 'gpt-4o-mini',
        messages: [
          {
            role: 'system',
            content:
              'Detect the language of the given text. Respond with only "de" for German, "en" for English, or "unknown" if uncertain. Be very accurate.',
          },
          {
            role: 'user',
            content: `Detect language: "${text}"`,
          },
        ],
        max_tokens: 5,
        temperature: 0,
      }),
    });

    if (!response.ok) {
      console.warn('OpenAI language detection failed:', response.status);
      return NextResponse.json({ language: 'unknown' });
    }

    const data = await response.json();
    const detectedLanguage = data.choices?.[0]?.message?.content
      ?.trim()
      .toLowerCase();

    // Only return valid languages
    const language =
      detectedLanguage === 'de' || detectedLanguage === 'en'
        ? detectedLanguage
        : 'unknown';

    return NextResponse.json({ language });
  } catch (error) {
    console.error('Language detection error:', error);
    return NextResponse.json({ language: 'unknown' });
  }
}
