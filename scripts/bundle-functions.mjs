// Builds each Edge Function into one file for pasting into the Supabase dashboard
// (Edge Functions -> function -> Code), for when `supabase functions deploy` is not allowed.
// Output: supabase/dashboard-paste/<name>.ts   Run: npm run bundle:functions
import { build } from 'esbuild';
import { readdirSync, existsSync, readFileSync, writeFileSync } from 'node:fs';

const root = 'supabase/functions';
for (const name of readdirSync(root)) {
  const entry = `${root}/${name}/index.ts`;
  if (name.startsWith('_') || !existsSync(entry)) continue;
  const out = `supabase/dashboard-paste/${name}.ts`;
  await build({
    entryPoints: [entry], outfile: out, bundle: true, format: 'esm', platform: 'neutral',
    target: 'es2022', external: ['npm:*'], legalComments: 'none', logLevel: 'warning',
  });
  writeFileSync(out, `// GENERATED from ${entry} by npm run bundle:functions. Do not edit; edit the source and rebuild.\n`
    + readFileSync(out, 'utf8'));
  console.log(`built ${out}`);
}
