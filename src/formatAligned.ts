import type { CodeGenVisitor } from "./codegen/codegen";

export function formatAligned(irLines: string[]): string {
  const parsed = irLines.map((line) => {
    const [code, comment] = line.split(";");
    return {
      code: code.trim(),
      comment: comment?.trim() ?? "",
    };
  });

  const max = Math.max(...parsed.map((p) => p.code.length));

  return parsed
    .map((p) => (p.comment ? p.code.padEnd(max) + "  ; " + p.comment : p.code))
    .join("\n");
}

export function printIr(codegenResult: CodeGenVisitor) {
  const res = codegenResult
    .getResult()
    .map((i, index) => `${index}:\t${i.infoString()}`);

  console.log("PRINT --IR STATEMENT--\n");
  console.log(res.join("\n"));
  console.log("END --IR STATEMENT--\n");
}
