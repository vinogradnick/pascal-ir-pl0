import type { CommandManager } from "./codegen/CommandManager";

export function validateIR(instructions: CommandManager, expected: string[]) {
  const actual = instructions
    .filter((x) => !x.debug)
    .map((i) => i.toString().split(";")[0])
    .map((s) => s.trim());

  const max = Math.max(actual.length, expected.length);

  for (let i = 0; i < max; i++) {
    const lineNumber = i + 1;
    const a = actual[i];
    const e = expected[i];

    if (e == null) {
      console.error(`${lineNumber}: unexpected extra actual: ${a}`);
      throw new Error(`${lineNumber}: unexpected extra actual: ${a}`);
    }
    if (a == null) {
      console.error(`${lineNumber}: missing actual, expected: ${e}`);
      throw new Error(`${lineNumber}: missing actual, expected: ${e}`);
    }

    if (a !== e) {
      console.error(`${lineNumber}: expected: ${e} received: ${a}`);
      throw new Error(`${lineNumber}: expected: ${e} received: ${a}`);
    }
  }
}

export function compareIR(instructions: CommandManager, expected: string[]) {
  const actual = instructions
    .filter((x) => !x.debug)
    .map((i) => i.toString().split(";")[0])
    .map((s) => s.trim());

  const max = Math.max(actual.length, expected.length);

  for (let i = 0; i < max; i++) {
    const lineNumber = i + 1;
    const a = actual[i];
    const e = expected[i];

    if (e == null) {
      console.error(`${lineNumber}: unexpected extra actual: ${a}`);
      continue;
    }
    if (a == null) {
      console.error(`${lineNumber}: missing actual, expected: ${e}`);
      continue;
    }

    if (a !== e) {
      console.error(`${lineNumber}: expected: ${e} received: ${a}`);
    } else {
      console.log(`${lineNumber}: ${a}`);
    }
  }
}
