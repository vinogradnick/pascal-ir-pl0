import { PrintStatementAst } from "../../parser/statement";
import { CodeGenVisitor } from "../codegen";
import { IRFactory } from "../Instruction";

export function visitPrintStatementAst(
  this: CodeGenVisitor,
  node: PrintStatementAst
) {
  this.ctx.irState.push(IRFactory.comment("print"));

  node.ref.accept(this);

  this.ctx.irState.push(IRFactory.oprPrint());
}
