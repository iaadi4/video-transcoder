import { worker } from "../workers/video.worker";
import { logger } from "../utils/logger.util";

logger.info("Standalone worker script started");

process.stdin.resume();

process.on("SIGINT", async () => {
  logger.info("Closing worker...");
  await worker.close();
  process.exit(0);
});
