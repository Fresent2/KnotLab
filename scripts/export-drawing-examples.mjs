import { createServer } from 'vite';
import { mkdirSync, writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
const root=fileURLToPath(new URL('../',import.meta.url));
const server=await createServer({root,configFile:false,server:{middlewareMode:true},appType:'custom'});
try{
  const {DRAWING_EXAMPLES,makeDrawingExample}=await server.ssrLoadModule('/packages/geometry-engine/drawing-examples.ts');
  const {drawingFile}=await server.ssrLoadModule('/packages/geometry-engine/drawing.ts');
  mkdirSync(new URL('../data/drawings/',import.meta.url),{recursive:true});
  for(const example of DRAWING_EXAMPLES){
    const file=drawingFile(makeDrawingExample(example.id));
    writeFileSync(new URL(`../data/drawings/${example.id}.json`,import.meta.url),JSON.stringify(file,null,2)+'\n');
  }
  console.log(`Exported ${DRAWING_EXAMPLES.length} validated drawing files.`);
}finally{await server.close();}
