function formatAligned(irLines: string[]): string {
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
