import { Request, Response } from "express";
import generateUploadUrl from "../services/pre-signed-url.service";
import Send from "../utils/response.util";

export const getPreSignedUrl = async (req: Request, res: Response) => {
  const preSignedUrl = await generateUploadUrl();

  Send.created(res, preSignedUrl);
};
