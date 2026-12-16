import { UploadApiResponse } from "cloudinary";
import cloudinary from "../config/cloudinary";

export const uploadBuffer = (
  buffer: Buffer,
  folder: string
): Promise<UploadApiResponse> =>
  new Promise((resolve, reject) => {
    const stream = cloudinary.uploader.upload_stream(
      { folder, resource_type: "auto" },
      (error, result) => {
        if (error || !result) return reject(error ?? new Error("Upload failed"));
        resolve(result);
      }
    );
    stream.end(buffer);
  });