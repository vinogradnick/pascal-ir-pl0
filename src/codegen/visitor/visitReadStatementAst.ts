import type { ReadStatementAst } from "../../parser/statement";
import type { CodeGenVisitor } from "../codegen";
import { IRFactory } from "../Instruction";

export function visitReadStatementAst(
  this: CodeGenVisitor,
  node: ReadStatementAst
) {
  const ctx = this.ctx;

  const item = ctx.scope.findSymbolSeq(node.ref);

  const upper = ctx.scope.getUpper(item);

  // ctx.irState.pushCmd(IRFactory.sto(1, item.address));

  ctx.irState.pushCmd(IRFactory.oprRead().withComment("OP:READ"));
  ctx.irState.pushCmd(IRFactory.sto(upper, item.address));
}
