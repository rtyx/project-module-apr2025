import { GetObjectCommand, S3Client } from '@aws-sdk/client-s3';
import { getSignedUrl } from '@aws-sdk/s3-request-presigner';

const s3Client = new S3Client({
  region: 'eu-central-1',
});

export async function getSignedImageUrl(Key: string): Promise<string> {
  const getObjectParams = {
    Bucket: 'kunsthaus-inventory',
    Key,
  };

  const command = new GetObjectCommand(getObjectParams);
  return await getSignedUrl(s3Client, command, { expiresIn: 3600 }); // URL expires in 1 hour
}

export async function getSignedCloudBackgroundUrl(artworkId: string): Promise<string> {
  const key = `cloud-backgrounds/${artworkId}.webp`;
  return await getSignedImageUrl(key);
} 