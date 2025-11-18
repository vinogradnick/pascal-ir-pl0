/**
 * Auto-generated code below aims at helping you parse
 * the standard input according to the problem statement.
 **/

// import readline from "./reader";
import { Logger } from "./logger/Logger";
import { compile } from "./compile";
import { throwError } from "./throwError";

function main() {
  Logger.off();
  const N = parseInt(readline());
  const source = [];
  for (let i = 0; i < N; i++) {
    const LINES = readline();
    source.push(LINES);
  }

  const sourceCode = source.join("\n");

  try {
    compile(sourceCode);
  } catch (err) {
    throwError(err);
  }
}

main();
