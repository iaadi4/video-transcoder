import { Queue, Worker } from "bullmq";

export const myQueue = new Queue("video-transcoding", {
  connection: {
    host: "localhost",
    port: 6379,
  },
});

export const worker = new Worker("video-transcoding", async (job) => {}, {
  connection: {
    host: "localhost",
    port: 6379,
  },
});
