"use client";

import { useState, useRef } from "react";
import { Upload, X, File, Image as ImageIcon } from "lucide-react";

type FileWithPreview = {
  file: File;
  preview?: string;
  id: string;
};

type Props = {
  accept?: string;
  maxSize?: number;
  maxFiles?: number;
  onFilesChange: (files: File[]) => void;
  className?: string;
  label?: string;
};

export function FileUpload({
  accept = "image/*,.pdf,.doc,.docx",
  maxSize = 10 * 1024 * 1024,
  maxFiles = 5,
  onFilesChange,
  className = "",
  label = "Upload files",
}: Props) {
  const [files, setFiles] = useState<FileWithPreview[]>([]);
  const [error, setError] = useState<string>("");
  const inputRef = useRef<HTMLInputElement>(null);

  const handleFileSelect = (selectedFiles: FileList | null) => {
    if (!selectedFiles) return;

    const newFiles: FileWithPreview[] = [];
    const newErrors: string[] = [];

    Array.from(selectedFiles).forEach((file) => {
      if (file.size > maxSize) {
        newErrors.push(`${file.name} exceeds ${maxSize / 1024 / 1024}MB limit`);
        return;
      }

      if (files.length + newFiles.length >= maxFiles) {
        newErrors.push(`Maximum ${maxFiles} files allowed`);
        return;
      }

      const preview = file.type.startsWith("image/")
        ? URL.createObjectURL(file)
        : undefined;

      newFiles.push({
        file,
        preview,
        id: `${file.name}-${Date.now()}`,
      });
    });

    if (newErrors.length > 0) {
      setError(newErrors.join(", "));
    } else {
      setError("");
    }

    const updatedFiles = [...files, ...newFiles];
    setFiles(updatedFiles);
    onFilesChange(updatedFiles.map((f) => f.file));
  };

  const removeFile = (id: string) => {
    const updatedFiles = files.filter((f) => f.id !== id);
    setFiles(updatedFiles);
    onFilesChange(updatedFiles.map((f) => f.file));
    setError("");
  };

  const getFileIcon = (file: File) => {
    if (file.type.startsWith("image/")) {
      return <ImageIcon className="h-5 w-5" />;
    }
    return <File className="h-5 w-5" />;
  };

  return (
    <div className={className}>
      <div
        className="border-2 border-dashed border-gray-300 rounded-lg p-8 text-center hover:border-[#1EA0EB] transition-colors cursor-pointer"
        onClick={() => inputRef.current?.click()}
      >
        <Upload className="h-10 w-10 mx-auto text-gray-400 mb-3" />
        <p className="text-sm font-medium text-gray-700">{label}</p>
        <p className="text-xs text-gray-500 mt-1">
          Max {maxFiles} files, {maxSize / 1024 / 1024}MB each
        </p>
        <input
          ref={inputRef}
          type="file"
          accept={accept}
          multiple
          className="hidden"
          onChange={(e) => handleFileSelect(e.target.files)}
        />
      </div>

      {error && (
        <p className="mt-2 text-sm text-red-600">{error}</p>
      )}

      {files.length > 0 && (
        <div className="mt-4 space-y-2">
          {files.map((fileItem) => (
            <div
              key={fileItem.id}
              className="flex items-center justify-between p-3 bg-gray-50 rounded-lg"
            >
              <div className="flex items-center gap-3">
                {fileItem.preview ? (
                  <img
                    src={fileItem.preview}
                    alt={fileItem.file.name}
                    className="h-10 w-10 object-cover rounded"
                  />
                ) : (
                  <div className="h-10 w-10 bg-gray-200 rounded flex items-center justify-center text-gray-500">
                    {getFileIcon(fileItem.file)}
                  </div>
                )}
                <div className="min-w-0 flex-1">
                  <p className="text-sm font-medium text-gray-900 truncate">
                    {fileItem.file.name}
                  </p>
                  <p className="text-xs text-gray-500">
                    {(fileItem.file.size / 1024).toFixed(1)} KB
                  </p>
                </div>
              </div>
              <button
                onClick={() => removeFile(fileItem.id)}
                className="text-gray-400 hover:text-red-600 transition-colors"
                aria-label="Remove file"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
