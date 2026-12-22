import { apiRequest } from "@/lib/api/client";

export type UploadedImage = {
  url: string;
  displayUrl: string;
  width: number;
  height: number;
  size: number;
};

export const uploadsApi = {
  uploadImage(file: File): Promise<UploadedImage> {
    return apiRequest<UploadedImage>("/uploads/image", {
      method: "POST",
      headers: {
        "Content-Type": file.type,
      },
      body: file,
    });
  },
};
