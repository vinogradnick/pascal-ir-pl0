import { CodeGenVisitor } from "./codegen/codegen";
import { compareIR } from "./compareIR";
import { Lexer } from "./lexer/lexer";
import { Logger } from "./logger/Logger";
import { Parser } from "./parser/parser";
import { semanticAnalyzer } from "./sast/semanticAnalyzer";
import { throwError } from "./throwError";

export function compile(
  source: string,
  expected: string[] = [],
  { compare, printIR } = { compare: false, printIR: true }
) {
  const lexer = new Lexer(source);

  const tokens = lexer.process();

  const parser = new Parser(tokens);
  const result = parser.toAst()!;

  semanticAnalyzer(result, tokens);

  const codegenResult = new CodeGenVisitor();

  Logger.on();

  codegenResult.visit(result);

  if (compare) compareIR(codegenResult.getResult(), expected);

  // printIRTable();
  // compareIR(codegenResult.getResult());
  const actual = codegenResult.getCleanResult();

  if (printIR) console.log(actual.join("\n"));

  return codegenResult;
}
