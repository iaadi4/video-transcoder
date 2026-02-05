import { Queue, Worker, Job } from "bullmq";
import { prisma } from "../lib/prisma.lib";
import { transcodeVideo } from "../services/transcode-video.service";

import { logger } from "../utils/logger.util";

logger.info("Video worker loaded and starting...");

export const myQueue = new Queue("video-transcoding", {
  connection: {
    host: "localhost",
    port: 6379,
  },
});

export const worker = new Worker(
  "video-transcoding",
  async (job) => {
    const { key } = job.data;
    logger.info(`Processing video job for key: ${key}`);

    try {
      await prisma.videoJob.update({
        where: {
          rawKey: key,
        },
        data: {
          status: "PROCESSING",
        },
      });

      const outputKey = await transcodeVideo(key);

      await prisma.videoJob.update({
        where: {
          rawKey: key,
        },
        data: {
          status: "COMPLETED",
          processedKey: outputKey,
        },
      });
      logger.info(`Successfully processed video job for key: ${key}`);
    } catch (error) {
      logger.error(
        { err: error },
        `Failed to process video job for key: ${key}`,
      );
      await prisma.videoJob.update({
        where: {
          rawKey: key,
        },
        data: {
          status: "FAILED",
          error: (error as Error).message,
        },
      });
      throw error;
    }
  },
  {
    connection: {
      host: "localhost",
      port: 6379,
    },
  },
);

worker.on("active", (job: Job) => {
  logger.info(`Job ${job.id} active`);
});

worker.on("completed", (job: Job) => {
  logger.info(`Job ${job.id} completed`);
});

worker.on("failed", (job: Job | undefined, err: Error) => {
  logger.error(`Job ${job?.id} failed with error ${err.message}`);
});
