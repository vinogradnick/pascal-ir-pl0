import type { ParserError } from "./parser/ParserError";

export function throwError(err: unknown) {
  const localErr = err as ParserError;
  if (typeof localErr.pretty === "function") {
    console.log(localErr.pretty());
  } else {
    console.log(err);
  }
}
