import { pipeline } from '@huggingface/transformers';
import { createHash } from 'node:crypto';
import { mkdirSync, writeFileSync } from 'node:fs';
import { aiLabCells } from '../../src/data/aiLab.ts';
import { certificates } from '../../src/data/certificates.ts';
import { buildCredentialCorpus, embeddingText } from '../../src/data/credentialCorpus.ts';
import { credentialPresets } from '../../src/data/credentialPresets.ts';
import { experience } from '../../src/data/experience.ts';
import { projects } from '../../src/data/projects.ts';

const model = 'Xenova/all-MiniLM-L6-v2';
const corpus = buildCredentialCorpus({ aiLabCells, certificates, experience, projects });
const texts = corpus.map(embeddingText);
const corpusHash = createHash('sha256').update(JSON.stringify(texts)).digest('hex');
const embed = await pipeline('feature-extraction', model);
const vector = async (text) => Array.from((await embed(text, { pooling: 'mean', normalize: true })).data);
const dot = (a, b) => a.reduce((sum, value, index) => sum + value * b[index], 0);
const round = (value) => Number(value.toFixed(3));

const vectors = [];
for (const text of texts) vectors.push(await vector(text));

// Power iteration with orthogonalization matches the prototype's PCA axes and signs.
const dimensions = vectors[0].length;
const mean = Array(dimensions).fill(0);
for (const row of vectors) row.forEach((value, index) => { mean[index] += value / vectors.length; });
const centered = vectors.map((row) => row.map((value, index) => value - mean[index]));
const axes = [];
for (let axis = 0; axis < 3; axis++) {
  let direction = Array.from({ length: dimensions }, (_, index) => Math.sin(index * 7.13 + axis * 3.1));
  for (let iteration = 0; iteration < 200; iteration++) {
    const next = Array(dimensions).fill(0);
    for (const row of centered) {
      const weight = dot(row, direction);
      row.forEach((value, index) => { next[index] += value * weight; });
    }
    for (const previous of axes) {
      const overlap = dot(next, previous);
      next.forEach((_, index) => { next[index] -= overlap * previous[index]; });
    }
    const length = Math.hypot(...next);
    direction = next.map((value) => value / length);
  }
  axes.push(direction);
}
const positions = centered.map((row) => axes.map((axis) => dot(row, axis)));
const scale = Math.max(...positions.flat().map(Math.abs));
const work = corpus.flatMap((doc, index) => doc.kind === 'work' ? [index] : []);
const docs = corpus.map(({ text, ...doc }, index) => ({
  ...doc,
  p: positions[index].map((value) => round(value / scale)),
  ...(doc.kind === 'cert' && {
    ev: work.map((other) => [other, dot(vectors[index], vectors[other])])
      .sort((a, b) => b[1] - a[1])
      .slice(0, 3)
      .map(([other, similarity]) => [other, round(similarity)]),
  }),
}));
const presets = [];
for (const text of credentialPresets) {
  const query = await vector(text);
  presets.push({ text, sims: vectors.map((row) => round(dot(query, row))) });
}

const output = new URL('../../src/data/generated/', import.meta.url);
mkdirSync(output, { recursive: true });
writeFileSync(new URL('credential-space.json', output), JSON.stringify({ model, corpusHash, docs, presets }) + '\n');
for (const doc of docs.filter((doc) => doc.ev)) {
  console.log(doc.title, '→', doc.ev.map(([index, score]) => `${docs[index].title} (${score.toFixed(3)})`).join(' | '));
}
