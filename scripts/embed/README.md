# Credential embeddings

Run `npm run embed` from the repository root after changing `src/data/experience.ts`, `projects.ts`, `aiLab.ts`, or `certificates.ts`. Use Node with TypeScript type stripping (22.6 or newer). The first run downloads all-MiniLM-L6-v2 from Hugging Face.

Commit the regenerated `src/data/generated/credential-space.json` with the data changes. The site build reads that file directly.
