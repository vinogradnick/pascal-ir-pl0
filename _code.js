import fs from 'fs/promises'


const data = await fs.readdir('./src/codegen/visitor', {});


await fs.writeFile('./src/codegen/visitor/index.ts', data.map(item => {
  return `export * from './${item.replace('.ts', '')}' `;
}).join('\n'))