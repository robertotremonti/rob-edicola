// Ricrea l'ambiente di test completo (docs/test-environment.md) nel database di DATABASE_URL, che deve finire con
// «_testenv». Si può rilanciare: cancella e ricarica, senza duplicare.
//
//   DATABASE_URL=postgres://localhost:5432/rob_edicola_testenv npm run db:test-env
import { testEnvData } from '../src/data/test-env.ts';
import { runSeed } from './seed-run.ts';

await runSeed('Ambiente di test pronto', testEnvData, ['_testenv', '-testenv']);
