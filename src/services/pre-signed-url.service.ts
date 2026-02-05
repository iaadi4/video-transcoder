import { PutObjectCommand } from "@aws-sdk/client-s3";
import { getSignedUrl } from "@aws-sdk/s3-request-presigner";
import { s3Client } from "../lib/s3-client.lib";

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
