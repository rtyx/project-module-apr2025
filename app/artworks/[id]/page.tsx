'use client';

import {
  Box,
  Button,
  Code,
  Container,
  Divider,
  Group,
  Image,
  Space,
  Text,
  Title,
  Tooltip,
  useMantineColorScheme,
  useMantineTheme,
  ActionIcon
} from '@mantine/core';
import { useEffect, useState } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import Link from 'next/link';

import { BackButton } from '@/app/ui/button';
import { ArtworkDetailAttribute } from '@/app/ui/artworks/artwork-detail-attribute';
import { CheckedLabel } from '@/app/ui/artworks/checked-label';
import { FavoriteButton } from '@/app/ui/artworks/favorite-button';
import { ColorPalette } from '@/app/ui/artworks/color-palette';
import { IIIFViewerButton } from '@/app/ui/artworks/iiif-viewer-button';
import { IIIFViewerProvider } from '@/app/ui/artworks/iiif-viewer-provider';

import { CloudBackground } from '@/app/ui/artworks/cloud-background';
import styles from './artwork-detail.module.css';

// Use the inferred type from Prisma operations
type Artwork = Awaited<ReturnType<typeof import('@/app/lib/artworks').getArtwork>>;

interface PageProps {
  params: Promise<{ id: string }>;
}

export default function ArtworkDetail({ params }: PageProps) {
  const [artwork, setArtwork] = useState<Artwork | null>(null);
  const [loading, setLoading] = useState(true);
  const [id, setId] = useState<string>('');
  const searchParams = useSearchParams();
  const router = useRouter();
  const theme = useMantineTheme();
  const { colorScheme } = useMantineColorScheme();

  const backUrl = searchParams.get('backUrl') || '/artworks';

  useEffect(() => {
    const getParams = async () => {
      const { id: artworkId } = await params;
      setId(artworkId);
    };
    getParams();
  }, [params]);

  useEffect(() => {
    if (!id) return;

    const fetchUrl = `/api/artworks/${id}`;

    fetch(fetchUrl)
      .then(response => {
        if (!response.ok) {
          throw new Error('Failed to fetch artwork');
        }
        return response.json();
      })
      .then(data => {
        if (data.artwork) {
          setArtwork(data.artwork);
        } else {
          setArtwork(null);
        }
        setLoading(false);
      })
      .catch(error => {
        console.error('Failed to fetch artwork:', error);
        setArtwork(null);
        setLoading(false);
      });
  }, [id]);

  if (loading) {
    return <Container>
      <Text>Loading...</Text>
    </Container>;
  }

  if (!artwork) {
    router.push('/404');
    return null;
  }

  return (
    <IIIFViewerProvider currentArtworkId={id}>
      <CloudBackground artworkId={id} opacity={0.5} blur={true}>
        <div className={styles.artworkDetailLayout}>
        {/* Left Column - Image */}
        <div className={styles.imageColumn}>
          <Box p="md">
            <Group justify="space-between" align="center">
              <BackButton href={decodeURIComponent(backUrl)} />
              <Group gap="xs">
                <FavoriteButton 
                  artworkId={id} 
                  size="md" 
                  variant="default" 
                  className={styles.glassButton}
                  data-dark={colorScheme === 'dark' || undefined}
                />
                {artwork.hasImageInS3 && (
                  <IIIFViewerButton
                    artworkId={id}
                    size="md"
                    variant="default"
                    className={styles.glassButton}
                    showTooltip={true}
                    tooltipLabel="Hochauflösende Ansicht"
                  />
                )}
              </Group>
            </Group>
            <Space h={12}></Space>
            {artwork.imageUrl && (
              <Box bg={colorScheme === 'dark' ? 'rgba(0,0,0,0.2)' : 'rgba(255,255,255,0.2)'} style={{ borderRadius: '0', overflow: 'visible' }}>
                <Image 
                  radius={0}
                  src={artwork.imageUrl || 'https://placehold.co/600x400?text=Placeholder'} 
                  h="80vh"
                  w="auto"
                  maw="100%"
                  fit="contain"
                  alt={artwork.title || 'Kein Titel'} 
                />
              </Box>
            )}
          </Box>
        </div>

        {/* Right Column - Artwork Details */}
        <div className={styles.detailsColumn}>
          <Box p="md">
            <Group justify="space-between">
              <Code style={{ background: 'rgba(255,255,255,0.1)', border: '1px solid rgba(255,255,255,0.2)' }}>{artwork.id}</Code>
              <CheckedLabel checked={!!artwork.checked}></CheckedLabel>
            </Group>
            <Space h={16}></Space>
            <Title c={colorScheme === 'dark' ? 'gray.2' : 'gray.8'} fw={600}>{artwork.title || 'Kein Titel'}</Title>
            <Space h={8}></Space>
            {artwork.personsDisplay && (
              <Text style={{ whiteSpace: 'break-spaces' }} c={colorScheme === 'dark' ? 'gray.3' : 'gray.7'} fw={500}>
                {artwork.personsDisplay.split(/[,;]/).map((part, index) => {
                  const trimmedPart = part.trim();
                  if (!trimmedPart) return null;
                  
                  const personId = artwork.persons?.[index] || artwork.persons?.[0];
                  
                  if (personId) {
                    return (
                      <span key={index}>
                        {index > 0 && ', '}
                        <Link 
                          href={`/artists/${personId}`} 
                          style={{ 
                            color: 'inherit', 
                            textDecoration: 'none',
                            transition: 'text-decoration 0.2s ease'
                          }}
                          onMouseEnter={(e) => e.currentTarget.style.textDecoration = 'underline'}
                          onMouseLeave={(e) => e.currentTarget.style.textDecoration = 'none'}
                        >
                          {trimmedPart}
                        </Link>
                      </span>
                    );
                  }
                  
                  return (
                    <span key={index}>
                      {index > 0 && ', '}
                      {trimmedPart}
                    </span>
                  );
                })}
              </Text>
            )}
            <Space h={16}></Space>
            
            <ArtworkDetailAttribute label="Weitere Titel" value={artwork.titleFurtherDe} persons={artwork.persons}></ArtworkDetailAttribute>
            <Space h={12}></Space>
            <ArtworkDetailAttribute label="Datierung" value={artwork.date} persons={artwork.persons}></ArtworkDetailAttribute>
            <Space h={12}></Space>
            <ArtworkDetailAttribute label="Medium" value={artwork.technique} persons={artwork.persons}></ArtworkDetailAttribute>
            <Space h={12}></Space>
            
            <Group>
              <ArtworkDetailAttribute label="Massangaben" value={artwork.dimensions} persons={artwork.persons}></ArtworkDetailAttribute>
              <ArtworkDetailAttribute label="Dauer" value={artwork.duration} persons={artwork.persons}></ArtworkDetailAttribute>
            </Group>
            <Space h={12}></Space>
            
            <ArtworkDetailAttribute label="Inventarnummer" value={artwork.id} persons={artwork.persons}></ArtworkDetailAttribute>
            <Space h={12}></Space>
            <ArtworkDetailAttribute label="Edition Nr." value={artwork.editionTextNumber} persons={artwork.persons}></ArtworkDetailAttribute>
            <Space h={12}></Space>
            <ArtworkDetailAttribute label="Edition" value={artwork.editionText} persons={artwork.persons}></ArtworkDetailAttribute>
            <Space h={12}></Space>
            
            <ArtworkDetailAttribute label="Creditline" value={artwork.credit} persons={artwork.persons}></ArtworkDetailAttribute>
            <Space h={12}></Space>
            <ArtworkDetailAttribute label="Zugangsjahr" value={artwork.acquisitionYear} persons={artwork.persons}></ArtworkDetailAttribute>
            <Space h={12}></Space>
            <ArtworkDetailAttribute label="Gattung" value={artwork.category} queryParam="categories" persons={artwork.persons}></ArtworkDetailAttribute>
            <Space h={12}></Space>
            
            <ArtworkDetailAttribute label="Klassifizierung" value={artwork.systematic} persons={artwork.persons}></ArtworkDetailAttribute>
            <Space h={12}></Space>
            <ArtworkDetailAttribute label="Kunstströmung" value={artwork.movements} persons={artwork.persons}></ArtworkDetailAttribute>
            <Space h={16}></Space>
            
            <Space h={16}></Space>
            
            <ArtworkDetailAttribute label="Schlagworte" value={artwork.keywords} queryParam="keywords" persons={artwork.persons}></ArtworkDetailAttribute>
            
            {/* Detailed Provenance Chain */}
                        {/* Additional Information Section */}
            <Space h={24}></Space>
            <Divider />
            <Space h={16}></Space>
            
            {/* Brief Description */}
            {artwork.briefDescriptionDe && (
              <>
                <Text size="sm" c="gray.6" fw={500}>Beschreibung</Text>
                <Text size="sm" c={colorScheme === "dark" ? "gray.3" : "gray.7"} style={{ whiteSpace: "pre-line" }}>
                  {artwork.briefDescriptionDe}
                </Text>
                <Space h={16}></Space>
              </>
            )}
            
            {/* Further Titles */}
            {artwork.titleFurtherDe && (
              <>
                <Text size="sm" c="gray.6" fw={500}>Weitere Titel</Text>
                <Text size="sm" c={colorScheme === "dark" ? "gray.3" : "gray.7"} style={{ whiteSpace: "pre-line" }}>
                  {artwork.titleFurtherDe}
                </Text>
                <Space h={16}></Space>
              </>
            )}
            
            {/* Provenance Literature */}
            {artwork.provenanceLiterature && (
              <>
                <Text size="sm" c="gray.6" fw={500}>Literatur (Provenienz)</Text>
                <Text size="sm" c={colorScheme === "dark" ? "gray.3" : "gray.7"} style={{ whiteSpace: "pre-line" }}>
                  {artwork.provenanceLiterature}
                </Text>
                <Space h={16}></Space>
              </>
            )}
            
            {/* About Provenance */}
            {artwork.aboutProvenanceDe && (
              <>
                <Text size="sm" c="gray.6" fw={500}>Zur Provenienz</Text>
                <Text size="sm" c={colorScheme === "dark" ? "gray.3" : "gray.7"} style={{ whiteSpace: "pre-line" }}>
                  {artwork.aboutProvenanceDe}
                </Text>
                <Space h={16}></Space>
              </>
            )}
            
            {/* Content Descriptions */}
            {artwork.contentDescriptions && artwork.contentDescriptions.length > 0 && (
              <>
                <Text size="sm" c="gray.6" fw={500}>Inhaltliche Beschreibungen</Text>
                {artwork.contentDescriptions.map((cd: any, index: number) => (
                  <Box key={index} mb={8}>
                    <Text size="xs" c="gray.5" fw={400}>
                      {cd.contentType?.nameDe || cd.contentType?.nameEn || "Unbekannt"}
                    </Text>
                    <Text size="sm" c={colorScheme === "dark" ? "gray.3" : "gray.7"}>
                      {cd.keyword?.nameDe || cd.keyword?.nameEn || cd.artisticMovement?.nameDe || cd.artisticMovement?.nameEn || "Keine Angabe"}
                    </Text>
                  </Box>
                ))}
                <Space h={16}></Space>
              </>
            )}
            
            {/* Object Type */}
            <Space h={16}></Space>
            <Text size="sm" c="gray.6" fw={500}>Objekttyp</Text>
            <Text size="sm" c={colorScheme === "dark" ? "gray.3" : "gray.7"}>
              {artwork.category?.nameDe || artwork.category?.nameEn || "Keine Angabe"}
            </Text>
            
            {/* Signature/Inscription */}
            {artwork.inscriptionDe && (
              <>
                <Space h={16}></Space>
                <Text size="sm" c="gray.6" fw={500}>Signatur/Inschrift</Text>
                <Text size="sm" c={colorScheme === "dark" ? "gray.3" : "gray.7"} style={{ whiteSpace: "pre-line" }}>
                  {artwork.inscriptionDe}
                </Text>
              </>
            )}
            
            {/* Current Location */}
            {artwork.currentLocation && (
              <>
                <Space h={16}></Space>
                <Text size="sm" c="gray.6" fw={500}>Aktueller Standort</Text>
                <Text size="sm" c={colorScheme === "dark" ? "gray.3" : "gray.7"}>
                  {artwork.currentLocation}
                </Text>
              </>
            )}
            
            {/* Acquisition Information */}
            {artwork.acquisitionYear && (
              <>
                <Space h={16}></Space>
                <Text size="sm" c="gray.6" fw={500}>Erwerb</Text>
                <Text size="sm" c={colorScheme === "dark" ? "gray.3" : "gray.7"}>
                  {artwork.acquisitionYear}, {artwork.credit}
                </Text>
                <Space h={12}></Space>
              </>
            )}
            
            {/* Related Objects */}
            {artwork.multimediaObjectReferences && artwork.multimediaObjectReferences.length > 0 && (
              <>
                <Space h={16}></Space>
                <Text size="sm" c="gray.6" fw={500}>Verwandte Objekte ({artwork.multimediaObjectReferences.length})</Text>
                <Text size="sm" c={colorScheme === "dark" ? "gray.3" : "gray.7"}>
                  {artwork.multimediaObjectReferences.map((ref: any, index: number) => (
                    <span key={index}>
                      {index > 0 && ", "}
                      Referenz-ID: {ref.referencedId}
                      {ref.referenceType && ` (Typ: ${ref.referenceType})`}
                    </span>
                  ))}
                </Text>
                <Space h={16}></Space>
              </>
            )}
            
            {artwork.ownershipEntries && artwork.ownershipEntries.length > 0 && (
              <>
                <Space h={16}></Space>
                <Text size="sm" c="gray.6" fw={500}>Provenienz (Detailliert)</Text>
                <ul style={{ listStyleType: "decimal", paddingLeft: "1.5rem" }}>
                  {artwork.ownershipEntries.map((entry: any, index: number) => (
                    <li key={index} style={{ 
                      fontSize: "0.875rem", 
                      color: colorScheme === "dark" ? "#d1d5db" : "#374151",
                      marginBottom: "0.25rem" 
                    }}>
                      {entry.provenanceText}
                    </li>
                  ))}
                </ul>
                <Space h={16}></Space>
              </>
            )}
          </Box>
        </div>
      </div>
    </CloudBackground>
    </IIIFViewerProvider>
  );
} 
