import type { NumberExprAst } from "../../parser/expr";
import type { CodeGenVisitor } from "../codegen";
import { IRFactory } from "../Instruction";

export function visitNumberExprAst(this: CodeGenVisitor, node: NumberExprAst) {
  this.ctx.irState.pushCmd(
    IRFactory.lit(node.val).withComment(
      `PUSH STACK VALUE <Literal>[${node.val}]`
    )
  );
}
