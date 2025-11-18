import { CallStatementAst } from "../../parser/statement";
import { CodeGenVisitor } from "../codegen";
import { IRFactory } from "../Instruction";

export function visitCallStatementAst(
  this: CodeGenVisitor,
  node: CallStatementAst
) {
  const ctx = this.ctx;

  const name = ctx.scope.findSymbolSeq(node.ref);

  const upper = ctx.scope.getUpper(name);

  ctx.irState.push(IRFactory.cal(upper, name.address));
}
