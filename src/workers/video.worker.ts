import { Queue, Worker } from "bullmq";
import { prisma } from "../lib/prisma.lib";
import { transcodeVideo } from "../services/transcode-video.service";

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

    await prisma.videoJob.update({
      where: {
        rawKey: key
      },
      data: {
        status: "PROCESSING"
      }
    })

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
  },
  {
    connection: {
      host: "localhost",
      port: 6379,
    },
  },
);
