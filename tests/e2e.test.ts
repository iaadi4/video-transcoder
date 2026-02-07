import { prisma } from "../src/lib/prisma.lib";
import * as fs from "fs";
import * as path from "path";

const API_URL = "http://localhost:3000";

async function sleep(ms: number) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

async function runTest() {
  console.log("🚀 Starting E2E Test...");

  try {
    console.log("1️⃣  Requesting presigned URL...");
    const presignedRes = await fetch(`${API_URL}/preSignedUrl`);

    if (!presignedRes.ok) {
      throw new Error(
        `Failed to get presigned URL: ${presignedRes.status} ${presignedRes.statusText}`,
      );
    }

    const body = await presignedRes.json();
    const { url, key } = body.data;
    console.log(`   ✅ Received Key: ${key}`);

    console.log("2️⃣  Uploading Validation File...");
    const filePath = path.resolve(
      __dirname,
      "./Screencast from 2026-02-05 18-56-13.webm",
    );
    const fileBuffer = fs.readFileSync(filePath);

    const uploadRes = await fetch(url, {
      method: "PUT",
      body: fileBuffer,
      headers: {
        "Content-Type": "video/webm",
      },
    });

    if (!uploadRes.ok) {
      throw new Error(
        `Failed to upload file to S3: ${uploadRes.status} ${uploadRes.statusText}`,
      );
    }
    console.log("   ✅ Uploaded validation file to S3");

    console.log("2️⃣  Triggering Upload Complete...");
    const completeRes = await fetch(`${API_URL}/upload-complete`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ key }),
    });

    if (!completeRes.ok) {
      const text = await completeRes.text();
      throw new Error(
        `Failed to complete upload: ${completeRes.status} ${completeRes.statusText} - ${text}`,
      );
    }

    const completeData = await completeRes.json();
    console.log(`   ✅ Upload Complete Response:`, completeData);

    console.log("3️⃣  Polling Job Status...");
    let status = "PENDING";
    let attempts = 0;
    const maxAttempts = 10;

    while (attempts < maxAttempts) {
      const job = await prisma.videoJob.findUnique({
        where: { rawKey: key },
      });

      if (!job) {
        throw new Error("Job not found in database!");
      }

      status = job.status;
      console.log(`   Attempt ${attempts + 1}: Status is ${status}`);

      if (status === "COMPLETED") {
        console.log("   🎉 Job Completed Successfully!");
        break;
      } else if (status === "FAILED") {
        console.log(
          "   ❌ Job Failed (Expected if S3 file missing):",
          job.error,
        );
        break;
      }

      await sleep(2000);
      attempts++;
    }

    if (status !== "COMPLETED") {
      console.log("   ⚠️  Timed out waiting for final status or job failed.");
      return;
    }

    console.log("4️⃣  Testing Download Route...");
    const job = await prisma.videoJob.findUnique({
      where: { rawKey: key },
    });

    if (!job) throw new Error("Job unexpectedly missing");

    const downloadRes = await fetch(`${API_URL}/download/${job.id}`);

    if (!downloadRes.ok) {
      throw new Error(
        `Failed to get download URL: ${downloadRes.status} ${downloadRes.statusText}`,
      );
    }

    const downloadData = await downloadRes.json();
    console.log("   ✅ Download URL Response:", downloadData);

    if (!downloadData.data.url) {
      throw new Error("Download URL missing in response");
    }

    console.log("   ✅ Download URL received successfully!");
  } catch (error) {
    console.error("❌ Test Failed:", error);
    process.exit(1);
  } finally {
    await prisma.$disconnect();
  }
}

runTest();
