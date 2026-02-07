import { Request, Response } from "express";
import generateUploadUrl, {
  generateDownloadUrl,
} from "../services/pre-signed-url.service";
import Send from "../utils/response.util";
import { prisma } from "../lib/prisma.lib";
import { s3Client } from "../lib/s3-client.lib";
import { HeadObjectCommand } from "@aws-sdk/client-s3";
import { statusCode } from "../utils/status-code.utils";
import { myQueue } from "../workers/video.worker";

export const getPreSignedUrl = async (req: Request, res: Response) => {
  const data = await generateUploadUrl();

  await prisma.videoJob.create({
    data: {
      rawKey: data.key,
    },
  });

  Send.created(res, data);
};

export const createJob = async (req: Request, res: Response) => {
  const { key } = req.body;

  if (!key) {
    Send.error(res, {}, "key missing", statusCode.BAD_REQUEST);
  }

  try {
    await s3Client.send(new HeadObjectCommand({ Bucket: "video", Key: key }));
  } catch (err) {
    if ((err as any).$metadata?.httpStatusCode === 404) {
      Send.error(res, {}, "presigned url not found", statusCode.BAD_REQUEST);
    }
  }

  await prisma.videoJob.update({
    where: {
      rawKey: key,
    },
    data: {
      status: "PENDING",
    },
  });

  await myQueue.add("video-transcoding", { key });

  Send.success(res, { job: "started" });
  Send.success(res, { job: "started" });
};

export const downloadVideo = async (req: Request, res: Response) => {
  const { videoId } = req.params;

  const job = await prisma.videoJob.findUnique({
    where: {
      id: videoId,
    },
  });

  if (!job) {
    Send.error(res, {}, "video not found", statusCode.NOT_FOUND);
    return;
  }

  if (job.status !== "COMPLETED" || !job.processedKey) {
    Send.error(res, {}, "video not ready", statusCode.BAD_REQUEST);
    return;
  }

  const url = await generateDownloadUrl(job.processedKey);

  Send.success(res, { url });
};
