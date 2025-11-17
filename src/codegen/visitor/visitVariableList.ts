import { VariableDeclAst } from "../../parser/decl";
import { CodeGenVisitor } from "../codegen";
import { IRFactory } from "../Instruction";

export function visitVariableList(
  this: CodeGenVisitor,
  node: VariableDeclAst[],
  withCommand = true
) {
  const ctx = this.ctx;
  // const length = node.length;
  ctx.addrOffset = 3;

  node.forEach((node) => {
    node.accept(this);
    ctx.addrOffset++;
  });
  ctx.addrOffset = 0;
  if (!withCommand) {
    return;
  }
  ctx.irState.pushCmd(
    IRFactory.int(node.length).withComment(`DECLARE_VARIABLES`)
  );
}
