// Riporta la demo allo stato iniziale (docs/demo.md) nel database di DATABASE_URL, che deve finire con «_demo».
// Si rilancia dopo ogni presentazione.
//
//   DATABASE_URL=postgres://localhost:5432/rob_edicola_demo npm run db:demo
import { demoData } from '../src/data/demo.ts';
import { runSeed } from './seed-run.ts';

await runSeed('Demo pronta', demoData, ['_demo', '-demo']);
