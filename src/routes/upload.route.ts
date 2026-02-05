import { Router } from "express";
import { getPreSignedUrl, createJob } from "../controllers/upload.controller";

const uploadRouter = Router();

uploadRouter.get("/preSignedUrl", getPreSignedUrl);
uploadRouter.post("/upload-complete", createJob);

export default uploadRouter;
