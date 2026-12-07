import { ingestKnowledge } from "../src/server/rag/ingest";

ingestKnowledge()
  .then((report) => {
    console.log(
      `Ingested ${report.chunks} chunks from ${report.files} files. Embedded ${report.embedded}. Removed ${report.removed}.`,
    );
  })
  .catch((error: unknown) => {
    console.error(error instanceof Error ? error.message : error);
    process.exit(1);
  });
