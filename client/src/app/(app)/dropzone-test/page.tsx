    "use client";

import { FileDropzone } from "@/components/batch/FileDropzone";

export default function DropzoneTest() {
  return (
    <main className="mx-auto flex max-w-[1120px] flex-wrap gap-8 px-8 py-14">
      <FileDropzone
        title="Upload filled Excel"
        description="Use the template you downloaded."
        accept={[".xlsx", ".csv"]}
        acceptedLabel="XLSX or CSV · one file · up to 10 MB"
        maxFiles={1}
        maxSizeMB={10}
        submitLabel="Check sheet"
        onSubmit={(files) => console.log(files)}
      />
      <FileDropzone
        title="Upload photos"
        description="Name each photo by roll number: 01.jpg, 02.jpg."
        accept={[".zip"]}
        acceptedLabel="ZIP · one file · up to 200 MB"
        maxFiles={1}
        maxSizeMB={200}
        submitLabel="Match photos"
        onSubmit={(files) => console.log(files)}
      />
    </main>
  );
}
