"use client";

import { useCallback, useRef, useState } from "react";
import {
  isAcceptedSpreadsheet,
  parseSpreadsheet,
  type ParsedSpreadsheet,
} from "@/lib/parse-spreadsheet";

const PREVIEW_ROW_COUNT = 5;
const ACCEPTED_TYPES =
  ".csv,.xlsx,.xls,application/vnd.ms-excel,application/vnd.openxmlformats-officedocument.spreadsheetml.sheet,text/csv";

type FileImportProps = {
  onParsed?: (data: ParsedSpreadsheet, file: File) => void;
};

export function FileImport({ onParsed }: FileImportProps) {
  const inputRef = useRef<HTMLInputElement>(null);
  const [isDragging, setIsDragging] = useState(false);
  const [file, setFile] = useState<File | null>(null);
  const [preview, setPreview] = useState<ParsedSpreadsheet | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(false);

  const processFile = useCallback(
    async (selected: File) => {
      if (!isAcceptedSpreadsheet(selected)) {
        setError("Please upload a CSV or Excel file (.csv, .xlsx, .xls).");
        setFile(null);
        setPreview(null);
        return;
      }

      setError(null);
      setIsLoading(true);
      setFile(selected);

      try {
        const parsed = await parseSpreadsheet(selected);
        setPreview(parsed);
        onParsed?.(parsed, selected);
      } catch {
        setError("Could not read this file. Check the format and try again.");
        setFile(null);
        setPreview(null);
      } finally {
        setIsLoading(false);
      }
    },
    [onParsed],
  );

  const handleFiles = useCallback(
    (files: FileList | null) => {
      const selected = files?.[0];
      if (selected) {
        void processFile(selected);
      }
    },
    [processFile],
  );

  const handleDragOver = useCallback((event: React.DragEvent) => {
    event.preventDefault();
    setIsDragging(true);
  }, []);

  const handleDragLeave = useCallback((event: React.DragEvent) => {
    event.preventDefault();
    setIsDragging(false);
  }, []);

  const handleDrop = useCallback(
    (event: React.DragEvent) => {
      event.preventDefault();
      setIsDragging(false);
      handleFiles(event.dataTransfer.files);
    },
    [handleFiles],
  );

  const handleClear = useCallback(() => {
    setFile(null);
    setPreview(null);
    setError(null);
    if (inputRef.current) {
      inputRef.current.value = "";
    }
  }, []);

  const previewRows = preview?.rows.slice(0, PREVIEW_ROW_COUNT) ?? [];
  const hasHeaders = (preview?.headers.length ?? 0) > 0;

  return (
    <div className="flex w-full flex-col gap-8">
      <div
        role="button"
        tabIndex={0}
        onKeyDown={(event) => {
          if (event.key === "Enter" || event.key === " ") {
            event.preventDefault();
            inputRef.current?.click();
          }
        }}
        onClick={() => inputRef.current?.click()}
        onDragOver={handleDragOver}
        onDragLeave={handleDragLeave}
        onDrop={handleDrop}
        className={[
          "flex cursor-pointer flex-col items-center justify-center gap-4 rounded-2xl border-2 border-dashed px-8 py-16 transition-colors",
          isDragging
            ? "border-zinc-950 bg-zinc-100 dark:border-zinc-50 dark:bg-zinc-900"
            : "border-black/[.12] bg-white hover:border-black/[.24] hover:bg-zinc-50 dark:border-white/[.18] dark:bg-black dark:hover:border-white/[.28] dark:hover:bg-zinc-950",
        ].join(" ")}
      >
        <input
          ref={inputRef}
          type="file"
          accept={ACCEPTED_TYPES}
          className="sr-only"
          onChange={(event) => handleFiles(event.target.files)}
        />

        <div className="flex h-14 w-14 items-center justify-center rounded-full bg-zinc-100 dark:bg-zinc-900">
          <UploadIcon className="h-7 w-7 text-zinc-600 dark:text-zinc-400" />
        </div>

        <div className="flex flex-col items-center gap-2 text-center">
          <p className="text-lg font-medium text-black dark:text-zinc-50">
            {isDragging ? "Drop your file here" : "Drag and drop your file"}
          </p>
          <p className="text-sm text-zinc-600 dark:text-zinc-400">
            or{" "}
            <span className="font-medium text-zinc-950 dark:text-zinc-50">
              click to browse
            </span>
          </p>
          <p className="text-xs text-zinc-500 dark:text-zinc-500">
            CSV or Excel (.csv, .xlsx, .xls)
          </p>
        </div>
      </div>

      {error && (
        <p
          role="alert"
          className="rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-800 dark:border-red-900/50 dark:bg-red-950/40 dark:text-red-200"
        >
          {error}
        </p>
      )}

      {file && !error && (
        <div className="flex flex-col gap-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex min-w-0 items-center gap-3">
              <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-zinc-100 dark:bg-zinc-900">
                <FileIcon className="h-5 w-5 text-zinc-600 dark:text-zinc-400" />
              </div>
              <div className="min-w-0">
                <p className="truncate font-medium text-black dark:text-zinc-50">
                  {file.name}
                </p>
                <p className="text-sm text-zinc-600 dark:text-zinc-400">
                  {formatFileSize(file.size)}
                  {preview &&
                    ` · ${preview.rows.length} row${preview.rows.length === 1 ? "" : "s"}`}
                </p>
              </div>
            </div>
            <button
              type="button"
              onClick={(event) => {
                event.stopPropagation();
                handleClear();
              }}
              className="rounded-full border border-solid border-black/[.08] px-4 py-2 text-sm font-medium text-zinc-950 transition-colors hover:border-transparent hover:bg-black/[.04] dark:border-white/[.145] dark:text-zinc-50 dark:hover:bg-[#1a1a1a]"
            >
              Remove
            </button>
          </div>

          {isLoading ? (
            <p className="text-sm text-zinc-600 dark:text-zinc-400">
              Reading file…
            </p>
          ) : (
            hasHeaders && (
              <div className="overflow-hidden rounded-xl border border-solid border-black/[.08] dark:border-white/[.145]">
                <div className="border-b border-solid border-black/[.08] bg-zinc-50 px-4 py-3 dark:border-white/[.145] dark:bg-zinc-950">
                  <h2 className="text-sm font-medium text-black dark:text-zinc-50">
                    Preview
                  </h2>
                  <p className="text-xs text-zinc-600 dark:text-zinc-400">
                    First {Math.min(PREVIEW_ROW_COUNT, previewRows.length)} rows
                  </p>
                </div>
                <div className="overflow-x-auto">
                  <table className="w-full min-w-[32rem] border-collapse text-left text-sm">
                    <thead>
                      <tr className="border-b border-solid border-black/[.08] bg-white dark:border-white/[.145] dark:bg-black">
                        {preview!.headers.map((header, index) => (
                          <th
                            key={`${header}-${index}`}
                            className="whitespace-nowrap px-4 py-3 font-medium text-zinc-950 dark:text-zinc-50"
                          >
                            {header || `Column ${index + 1}`}
                          </th>
                        ))}
                      </tr>
                    </thead>
                    <tbody>
                      {previewRows.length > 0 ? (
                        previewRows.map((row, rowIndex) => (
                          <tr
                            key={rowIndex}
                            className="border-b border-solid border-black/[.06] last:border-0 dark:border-white/[.08]"
                          >
                            {preview!.headers.map((_, colIndex) => (
                              <td
                                key={colIndex}
                                className="max-w-[16rem] truncate px-4 py-3 text-zinc-700 dark:text-zinc-300"
                              >
                                {row[colIndex] ?? ""}
                              </td>
                            ))}
                          </tr>
                        ))
                      ) : (
                        <tr>
                          <td
                            colSpan={preview!.headers.length}
                            className="px-4 py-8 text-center text-zinc-500 dark:text-zinc-500"
                          >
                            No data rows found in this file.
                          </td>
                        </tr>
                      )}
                    </tbody>
                  </table>
                </div>
              </div>
            )
          )}

          {!isLoading && preview && !hasHeaders && (
            <p className="text-sm text-zinc-600 dark:text-zinc-400">
              This file appears to be empty.
            </p>
          )}
        </div>
      )}
    </div>
  );
}

function formatFileSize(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}

function UploadIcon({ className }: { className?: string }) {
  return (
    <svg
      className={className}
      fill="none"
      viewBox="0 0 24 24"
      strokeWidth={1.5}
      stroke="currentColor"
      aria-hidden
    >
      <path
        strokeLinecap="round"
        strokeLinejoin="round"
        d="M3 16.5v2.25A2.25 2.25 0 0 0 5.25 21h13.5A2.25 2.25 0 0 0 21 18.75V16.5m-13.5-9L12 3m0 0 4.5 4.5M12 3v13.5"
      />
    </svg>
  );
}

function FileIcon({ className }: { className?: string }) {
  return (
    <svg
      className={className}
      fill="none"
      viewBox="0 0 24 24"
      strokeWidth={1.5}
      stroke="currentColor"
      aria-hidden
    >
      <path
        strokeLinecap="round"
        strokeLinejoin="round"
        d="M19.5 14.25v-2.625a3.375 3.375 0 0 0-3.375-3.375h-1.5A1.125 1.125 0 0 1 13.5 7.125v-1.5a3.375 3.375 0 0 0-3.375-3.375H8.25m2.25 0H5.625c-.621 0-1.125.504-1.125 1.125v17.25c0 .621.504 1.125 1.125 1.125h12.75c.621 0 1.125-.504 1.125-1.125V11.25a9 9 0 0 0-9-9Z"
      />
    </svg>
  );
}
