import { Router } from "express";
import {
  getPreSignedUrl,
  createJob,
  downloadVideo,
} from "../controllers/upload.controller";

const uploadRouter = Router();

uploadRouter.get("/preSignedUrl", getPreSignedUrl);
uploadRouter.post("/upload-complete", createJob);
uploadRouter.get("/download/:videoId", downloadVideo);

export default uploadRouter;
