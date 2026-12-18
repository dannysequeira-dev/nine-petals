import {readFileSync,writeFileSync,mkdirSync} from 'node:fs';
import {resolve} from 'node:path';
import {fileURLToPath} from 'node:url';
import {stripTypeScriptTypes} from 'node:module';

const root=resolve(fileURLToPath(new URL('..',import.meta.url)));
const read=p=>readFileSync(resolve(root,p),'utf-8');
const strip=p=>stripTypeScriptTypes(read(p),{mode:'strip'});
const runtime=strip('src/runtime.ts');
const studio=strip('src/studio.ts');
const recipientCss=read('src/experience.css');
const css=recipientCss+'\n'+read('src/studio.css');
const emblem='data:image/webp;base64,'+readFileSync(resolve(root,'assets/branding/web/nine-petals-emblem.webp')).toString('base64');
const icon='data:image/png;base64,'+readFileSync(resolve(root,'assets/branding/icons/Nine_Petals_Micro_32.png')).toString('base64');
const inline = s=>s.replace(/<\/script/gi,'<\\/script');
const sources='const EXPORT_RUNTIME='+JSON.stringify(runtime)+';\nconst EXPORT_CSS='+JSON.stringify(recipientCss)+';\nconst BRAND_EMBLEM='+JSON.stringify(emblem)+';\n';
const html='<!doctype html>\n<html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="color-scheme" content="dark"><meta name="referrer" content="no-referrer"><meta http-equiv="Content-Security-Policy" content="default-src \'none\'; script-src \'unsafe-inline\'; style-src \'unsafe-inline\'; img-src data:; font-src \'none\'; base-uri \'none\'; form-action \'none\'"><link rel="icon" href="'+icon+'"><title>Nine Petals — Create a digital gift</title><style>'+css+'</style></head><body class="studio-body"><div id="studio"></div><noscript>Enable JavaScript to personalize an experience.</noscript><script>'+inline(runtime+'\n'+sources+'\n'+studio)+'</script></body></html>';
mkdirSync(resolve(root,'dist'),{recursive:true});
writeFileSync(resolve(root,'dist/index.html'),html);
writeFileSync(resolve(root,'dist/runtime.js'),runtime);
writeFileSync(resolve(root,'dist/experience.css'),recipientCss);
console.log('Built self-contained studio and shared recipient runtime in dist/.');
// Shared template metadata for the Python generator; runtime is evaluated without DOM access.
const {runInNewContext}=await import('node:vm');
const catalog=runInNewContext(runtime+'\nNP.templates.map(t=>NP.defaults(t.id))');
writeFileSync(resolve(root,'dist/templates.json'),JSON.stringify(catalog,null,2)+'\n');
