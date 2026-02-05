import { spawn } from "child_process";
import fs from "fs";
import path from "path";
import { pipeline } from "stream/promises";
import { GetObjectCommand, PutObjectCommand } from "@aws-sdk/client-s3";
import { s3Client } from "../lib/s3-client.lib";

export async function transcodeVideo(rawKey: string): Promise<string> {
  const inputPath = path.join("/tmp", path.basename(rawKey));
  const outputKey = rawKey.replace("raw-", "processed-");
  const outputPath = path.join("/tmp", path.basename(outputKey));

  const { Body } = await s3Client.send(
    new GetObjectCommand({ Bucket: "video", Key: rawKey }),
  );

  if (!Body || !(Body as any).pipe) {
    throw new Error("Invalid S3 body stream");
  }

  await pipeline(
    Body as NodeJS.ReadableStream,
    fs.createWriteStream(inputPath),
  );

  await runFFmpeg(inputPath, outputPath);

  const fileStream = fs.createReadStream(outputPath);

  await s3Client.send(
    new PutObjectCommand({
      Bucket: "video",
      Key: outputKey,
      Body: fileStream,
      ContentType: "video/mp4",
    }),
  );

  fs.unlinkSync(inputPath);
  fs.unlinkSync(outputPath);

  return outputKey;
}

function runFFmpeg(input: string, output: string) {
  return new Promise<void>((resolve, reject) => {
    const ffmpeg = spawn("ffmpeg", [
      "-y",
      "-i",
      input,
      "-vf",
      "scale=-2:720",
      "-c:v",
      "libx264",
      "-preset",
      "veryfast",
      "-crf",
      "23",
      "-c:a",
      "aac",
      "-movflags",
      "+faststart",
      output,
    ]);

    ffmpeg.stderr.on("data", (data) => {
      console.log(data.toString());
    });

    ffmpeg.on("close", (code) => {
      if (code === 0) resolve();
      else reject(new Error(`FFmpeg exited with code ${code}`));
    });
  });
}
