import { S3Client, PutObjectCommand } from "@aws-sdk/client-s3";
import { getSignedUrl } from "@aws-sdk/s3-request-presigner";

const s3Client = new S3Client({
  region: "ap-south-1",
  endpoint: "http://localhost:9000",
  credentials: {
    accessKeyId: "minioadmin",
    secretAccessKey: "minioadmin",
  },
  forcePathStyle: true, // REQUIRED for MinIO
});

export default async function generateUploadUrl() {
  const bucketName = "video";
  const key = `raw-video-${Date.now()}.mp4`;

  const command = new PutObjectCommand({
    Bucket: bucketName,
    Key: key,
    ContentType: "video/mp4",
  });

  const url = await getSignedUrl(s3Client, command, { expiresIn: 3600 }); // Valid for 1 hour

  return { url, key };
}
