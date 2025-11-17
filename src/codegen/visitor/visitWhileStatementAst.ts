import { WhileStatementAst } from "../../parser/statement";
import { CodeGenVisitor } from "../codegen";
import { IRFactory } from "../Instruction";

export function visitWhileStatementAst(
  this: CodeGenVisitor,
  node: WhileStatementAst
) {
  const ctx = this.ctx;

  const itemScoped = ctx.scope.mark(node);
  ctx.irState.push(
    IRFactory.comment(`${itemScoped.name} > Label:${itemScoped.labelEnter}`)
  );

  // ctx.scope.enter(itemScoped.name);

  node.condition.accept(this);

  const insturction = IRFactory.jpc(0).withUnresolved();

  ctx.irState.pushCmd(insturction);

  node.statement.accept(this);

  ctx.irState.update(
    insturction.id,
    insturction
      .withLabel(ctx.irState.size + 1)
      .withAddress(ctx.irState.size + 1)
  );

  ctx.irState.push(
    IRFactory.comment(`@ WHILE_EXIT Label:${ctx.irState.size + 1}`)
  );
  // ctx.scope.exit();
  ctx.irState.push(IRFactory.jmp(itemScoped.labelEnter));
}
