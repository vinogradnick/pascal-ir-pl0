import { Tok, Token } from "../../lexer/token";
import { UnaryExprAst } from "../../parser/expr";
import { CodeGenVisitor } from "../codegen";
import { IRFactory } from "../Instruction";

export function visitUnaryExprAst(this: CodeGenVisitor, node: UnaryExprAst) {
  const ctx = this.ctx;
  node.expression.accept(this);

  if (node.operation === Token.tok_minus) {
    ctx.irState.pushCmd(IRFactory.oprNeg());
  }
  if (node.operation === Token.tok_odd) {
    ctx.irState.pushCmd(IRFactory.oprOdd());
  }
  // if (node.operation === Token.tok_minus) {
  //   ctx.irState.pushCmd(IRFactory.oprAdd());
  // }
}
