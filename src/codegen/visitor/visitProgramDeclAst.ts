import { ProgramDeclAst } from "../../parser/decl";
import { CodeGenVisitor } from "../codegen";
import { IRFactory } from "../Instruction";
import { visitVariableList } from "../visitor";

export function visitProgramDeclAst(
  this: CodeGenVisitor,
  node: ProgramDeclAst
) {
  const ctx = this.ctx;

  const inst = IRFactory.jmp(1).withComment("DECLARE PROGRAM");

  ctx.irState.pushCmd(inst);

  node.consts.forEach((element) => element.accept(this));
  visitVariableList.call(this, node.variables, false);

  node.procedures.forEach((element) => element.accept(this));
  ctx.irState.update(inst.id, { address: ctx.irState.size });

  visitVariableList.call(this, node.variables, true);

  node.statement.accept(this);

  ctx.irState.pushCmd(IRFactory.oprReturn());
}
