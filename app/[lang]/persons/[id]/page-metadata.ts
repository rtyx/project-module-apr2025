import type { Locale } from '../../../i18n/settings';
import type { Metadata } from 'next';

interface PersonPageProps {
  params: Promise<{
    id: string;
    lang: string;
  }>;
}

export async function generateMetadata({
  params,
}: PersonPageProps): Promise<Metadata> {
  try {
    const { id, lang } = await params;
    const artistId = parseInt(id);

    if (isNaN(artistId)) {
      return { title: 'Person - KUNSTHAUS' };
    }

    const locale = lang as Locale;

    // Fetch person data
    const response = await fetch(
      `${process.env.NEXT_PUBLIC_API_URL}/${locale}/persons/${artistId}`,
      {
        cache: 'no-store',
      }
    );

    if (!response.ok) {
      return { title: 'Person - KUNSTHAUS' };
    }

    const data = await response.json();
    const person = data.data;

    if (!person) {
      return { title: 'Person - KUNSTHAUS' };
    }

    return {
      title: `${person.name || 'Unknown Person'} - KUNSTHAUS`,
      description: `View information about ${person.name || 'this person'} at KUNSTHAUS`,
    };
  } catch {
    return { title: 'Person - KUNSTHAUS' };
  }
}
