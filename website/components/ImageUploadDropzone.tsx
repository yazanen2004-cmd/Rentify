"use client";

import React, { useState, useRef, ChangeEvent, DragEvent } from "react";

interface ImageUploadDropzoneProps {
  onImagesSelected: (images: string[]) => void;
  selectedImages: string[];
  onImageRemoved: (index: number) => void;
  maxImages?: number;
  maxFileSize?: number; // in bytes, default 5MB
  language?: "en" | "ar";
  disabled?: boolean;
}

/**
 * Reusable Image Upload Dropzone Component
 * Supports drag-and-drop and click-to-browse file selection
 * Displays thumbnail previews and allows image removal
 */
export default function ImageUploadDropzone({
  onImagesSelected,
  selectedImages,
  onImageRemoved,
  maxImages = 10,
  maxFileSize = 5 * 1024 * 1024, // 5MB
  language = "en",
  disabled = false,
}: ImageUploadDropzoneProps) {
  const [isDragOver, setIsDragOver] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const t = (en: string, ar: string) => (language === "ar" ? ar : en);

  /**
   * Convert file to base64 for preview and storage
   */
  const fileToBase64 = (file: File): Promise<string> => {
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.onload = () => resolve(reader.result as string);
      reader.onerror = reject;
      reader.readAsDataURL(file);
    });
  };

  /**
   * Process selected files
   */
  const processFiles = async (files: FileList | null) => {
    if (!files) return;

    const newImages: string[] = [];
    const totalImages = selectedImages.length + files.length;

    // Check if exceeding max images
    if (totalImages > maxImages) {
      alert(t(
        `Maximum ${maxImages} images allowed. You have selected ${totalImages}.`,
        `الحد الأقصى ${maxImages} صور. لقد حددت ${totalImages}.`
      ));
      return;
    }

    for (let i = 0; i < files.length; i++) {
      const file = files[i];

      // Validate file type
      if (!file.type.startsWith("image/")) {
        alert(t(
          `"${file.name}" is not an image. Please select only image files.`,
          `"${file.name}" ليست صورة. يرجى اختيار ملفات صور فقط.`
        ));
        continue;
      }

      // Validate file size
      if (file.size > maxFileSize) {
        alert(t(
          `"${file.name}" is too large. Maximum size is ${(maxFileSize / 1024 / 1024).toFixed(1)}MB.`,
          `"${file.name}" كبير جداً. الحد الأقصى ${(maxFileSize / 1024 / 1024).toFixed(1)}MB.`
        ));
        continue;
      }

      try {
        const base64 = await fileToBase64(file);
        newImages.push(base64);
      } catch (error) {
        console.error("Failed to read file:", error);
        alert(t(
          `Failed to read "${file.name}". Please try again.`,
          `فشل في قراءة "${file.name}". يرجى المحاولة مجدداً.`
        ));
      }
    }

    // Add new images to selected images
    if (newImages.length > 0) {
      onImagesSelected([...selectedImages, ...newImages]);
    }
  };

  /**
   * Handle file input change
   */
  const handleInputChange = (e: ChangeEvent<HTMLInputElement>) => {
    processFiles(e.target.files);
    // Reset input value to allow same file selection again
    e.target.value = "";
  };

  /**
   * Handle drag over
   */
  const handleDragOver = (e: DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragOver(true);
  };

  /**
   * Handle drag leave
   */
  const handleDragLeave = (e: DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragOver(false);
  };

  /**
   * Handle drop
   */
  const handleDrop = (e: DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragOver(false);

    if (!disabled) {
      processFiles(e.dataTransfer?.files || null);
    }
  };

  /**
   * Trigger file input
   */
  const triggerFileInput = () => {
    if (!disabled) {
      fileInputRef.current?.click();
    }
  };

  return (
    <div>
      {/* Dropzone */}
      <div
        onDragOver={handleDragOver}
        onDragLeave={handleDragLeave}
        onDrop={handleDrop}
        onClick={triggerFileInput}
        className={`flex flex-col items-center justify-center w-full h-52 border-2 border-dashed rounded-2xl cursor-pointer transition-all ${
          disabled
            ? "opacity-50 cursor-not-allowed bg-gray-100 border-gray-300"
            : isDragOver
              ? "border-[#ba0036] bg-red-50 scale-[1.02]"
              : "border-zinc-300 bg-zinc-50 hover:border-[#ba0036]"
        }`}
      >
        <span
          className="material-symbols-outlined text-4xl mb-2"
          style={{ color: isDragOver ? "#ba0036" : "#d4d4d8" }}
        >
          add_photo_alternate
        </span>
        <span
          className="text-sm font-semibold"
          style={{ color: isDragOver ? "#ba0036" : "#a1a1aa" }}
        >
          {isDragOver
            ? t("Drop your photos here!", "أفلت صورك هنا!")
            : t("Drag your photos here", "اسحب صورك هنا")}
        </span>
        <span
          className="text-xs mt-1"
          style={{ color: isDragOver ? "#ba0036" : "#d4d4d8" }}
        >
          {t("or click to browse", "أو انقر للتصفح")}
        </span>

        {/* Hidden file input */}
        <input
          ref={fileInputRef}
          type="file"
          accept="image/*"
          multiple
          onChange={handleInputChange}
          className="hidden"
          aria-label={t("Upload images", "تحميل الصور")}
          disabled={disabled}
        />
      </div>

      {/* Image Previews */}
      {selectedImages.length > 0 && (
        <div className="mt-6">
          <p className="text-sm font-semibold text-zinc-700 mb-3">
            {t("Selected images", "الصور المختارة")}: {selectedImages.length}/{maxImages}
          </p>
          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-3">
            {selectedImages.map((image, index) => (
              <div key={index} className="relative group">
                {/* Thumbnail */}
                <img
                  src={image}
                  alt={`Preview ${index + 1}`}
                  className="w-full h-28 object-cover rounded-lg border border-zinc-200 shadow-sm"
                />

                {/* Remove Button */}
                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    onImageRemoved(index);
                  }}
                  className="absolute top-1 right-1 bg-red-500 text-white rounded-full w-7 h-7 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity shadow-md hover:bg-red-600"
                  title={t("Remove image", "حذف الصورة")}
                  disabled={disabled}
                >
                  <span className="material-symbols-outlined text-sm">close</span>
                </button>

                {/* Primary Image Badge */}
                {index === 0 && (
                  <div className="absolute bottom-1 left-1 bg-[#ba0036] text-white text-[10px] font-bold px-2 py-1 rounded-full">
                    {t("Primary", "الرئيسية")}
                  </div>
                )}

                {/* Image Index */}
                <div className="absolute bottom-1 right-1 bg-zinc-900 text-white text-[10px] font-bold px-2 py-1 rounded-full">
                  {index + 1}
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
