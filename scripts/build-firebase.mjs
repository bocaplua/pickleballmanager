import {build} from 'esbuild';
await build({entryPoints:['scripts/firebase-entry.js'],bundle:true,minify:true,format:'esm',target:'es2020',outfile:'dist/firebase-sdk.js',legalComments:'linked'});
