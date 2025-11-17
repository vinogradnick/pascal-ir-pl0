let id = 0;

const filename = process.argv.slice(2)[0];
const data = await Bun.file(filename || 'in.txt')
  .text()
  .then((d) => d.split('\n'));

export default function readline() {
  return data[id++]!;
}
