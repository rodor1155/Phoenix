import { FileImport } from "@/components/import/file-import";

export const metadata = {
  title: "Import | Phoenix",
  description: "Upload CSV or Excel files to import data",
};

export default function ImportPage() {
  return (
    <div className="flex flex-col gap-8">
      <div className="flex flex-col gap-2">
        <h1 className="text-3xl font-semibold tracking-tight text-black dark:text-zinc-50">
          Import data
        </h1>
        <p className="max-w-xl text-lg leading-8 text-zinc-600 dark:text-zinc-400">
          Upload a CSV or Excel file to preview your data before importing.
        </p>
      </div>
      <FileImport />
    </div>
  );
}
