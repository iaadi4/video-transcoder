# Video Transcoder

![System Design](video%20transcoder.png)

A robust and scalable video transcoding service built with **Node.js**, **TypeScript**, and **Express**. It leverages **BullMQ** for job queue management and **FFmpeg** for high-performance video processing, orchestrated via **Docker**.

## 🚀 Features

- **Queue-Based Processing**: Asynchronous video transcoding using Redis and BullMQ.
- **Scalable Storage**: S3-compatible storage integration (MinIO) for raw and processed videos.
- **Robust Error Handling**: Comprehensive logging and monitoring with Prometheus metrics.
- **Type-Safe**: Full TypeScript implementation with Prisma ORM for database interactions.

## 🛠️ Quick Start

### Prerequisites

- Node.js & npm/pnpm
- Docker & Docker Compose

### 1. Start Infrastructure

Spin up Postgres, Redis, and MinIO:

```bash
docker-compose up -d
```

### 2. Install Dependencies

```bash
npm install
npx prisma generate
```

### 3. Run the Service

Start the API server:

```bash
npm run dev
```

Run the worker (in a separate terminal):

```bash
npx ts-node src/scripts/run-worker.ts
```

## 📡 API Reference

- **`GET /preSignedUrl`**: Generate an S3 pre-signed URL for video upload.
- **`POST /upload-complete`**: Notify the service that a video upload is complete to trigger transcoding.
