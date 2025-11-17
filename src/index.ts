/**
 * Auto-generated code below aims at helping you parse
 * the standard input according to the problem statement.
 **/

import readline from "./reader";
import { Logger } from "./logger/Logger";
import { compile } from "./compile";

function main() {
  Logger.off();
  const N = parseInt(readline());
  const source = [];
  for (let i = 0; i < N; i++) {
    const LINES = readline();
    source.push(LINES);
  }

  const sourceCode = source.join("\n");

  compile(
    sourceCode,
    `jmp 0, 16
jmp 0, 9
jmp 0, 3
int 0, 4
lit 0, 4
sto 0, 3
lod 0, 3
opr 0, 13
opr 0, 0
int 0, 4
cal 0, 2
lit 0, 5
sto 0, 3
lod 0, 3
opr 0, 13
opr 0, 0
int 0, 4
lit 0, 10
sto 0, 3
cal 0, 1
lod 0, 3
opr 0, 13
opr 0, 0`.split("\n"),
    { printIR: true, compare: true }
  );
}

main();
