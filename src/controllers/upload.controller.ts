import { Request, Response } from "express";
import generateUploadUrl from "../services/pre-signed-url.service";
import Send from "../utils/response.util";
import { prisma } from "../lib/prisma.lib";

export const getPreSignedUrl = async (req: Request, res: Response) => {
  const data = await generateUploadUrl();

  await prisma.videoJob.create({
    data: {
      rawKey: data.key
    }
  })

  Send.created(res, data);
};
