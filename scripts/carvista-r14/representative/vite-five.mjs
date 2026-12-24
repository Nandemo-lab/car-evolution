// Isolated review only. This config does not change normal build, release or SEO locks.
import base from '../../../vite.config.js';
import { fileURLToPath } from 'node:url';
const root=fileURLToPath(new URL('../../../',import.meta.url));
const five={main:'index.html',voxy:'cars/voxy.html','n-box':'cars/n-box.html','choose-two-vehicles':'choose-two-vehicles.html','voxy90-serena-c28-family-compare':'voxy90-serena-c28-family-compare.html'};
const original=base.build.rollupOptions.input;
for(const [key,path] of Object.entries(five)) if(original[key]!==root+path) throw Error('unexpected route '+key);
export default {...base,root,build:{...base.build,emptyOutDir:true,outDir:'.representative-preview/raw',rollupOptions:{...base.build.rollupOptions,input:Object.fromEntries(Object.entries(five).map(([k,p])=>[k,root+p]))}}};
