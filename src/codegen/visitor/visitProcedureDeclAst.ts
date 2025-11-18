import { AstElement } from "../../parser/AstElement";
import { ProcedureDeclAst } from "../../parser/decl";
import { CodeGenVisitor } from "../codegen";
import { IRFactory } from "../Instruction";
import { SymbolTableElement } from "../SymbolTableElement";
import { visitVariableList } from "../visitor";

export function visitProcedureDeclAst(
  this: CodeGenVisitor,
  node: ProcedureDeclAst
) {
  const ctx = this.ctx;

  const inst = IRFactory.jmp(ctx.irState.size + 1).withComment(
    `DECLARE PROCEDURE ${node.name}()`
  );

  ctx.scope.insertSymbol(
    SymbolTableElement.builder<AstElement>()
      .withScope(ctx.scope.get().name)
      .withLabel(node.name)
      .withAddress(ctx.irState.size)
      .withNode(node)
      .withMeta({ type: "procedure" })
      .build()
  );

  ctx.irState.pushCmd(inst);

  ctx.scope.enter(node.name);

  ctx.irState.push(
    IRFactory.comment(`Procedure::${node.name} Level:${ctx.scope.get().level}`)
  );

  node.consts.forEach((element) => element.accept(this));
  visitVariableList.call(this, node.variables, false);

  node.procedures.forEach((element) => element.accept(this));

  ctx.irState.update(inst.id, { address: ctx.irState.size });

  visitVariableList.call(this, node.variables, true);

  node.statement.accept(this);

  ctx.scope.exit();

  ctx.irState.pushCmd(IRFactory.oprReturn());
}
