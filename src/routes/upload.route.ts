import { Router } from "express";
import { getPreSignedUrl } from "../controllers/upload.controller";

const uploadRouter = Router();

uploadRouter.get("/preSignedUrl", getPreSignedUrl);

export default uploadRouter;
