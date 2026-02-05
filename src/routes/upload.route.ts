import { Router } from "express";
import { getPreSignedUrl, createJob } from "../controllers/upload.controller";

const uploadRouter = Router();

uploadRouter.get("/preSignedUrl", getPreSignedUrl);
uploadRouter.post("/upload-complte", createJob);

export default uploadRouter;
