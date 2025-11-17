import { IfStatementAst } from "../../parser/statement";
import { CodeGenVisitor } from "../codegen";
import { IRFactory } from "../Instruction";

export function visitIfStatementAst(
  this: CodeGenVisitor,
  node: IfStatementAst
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
    insturction.withLabel(ctx.irState.size).withAddress(ctx.irState.size)
  );

  ctx.irState.push(
    IRFactory.comment(`@IF_Exit> Label:${ctx.irState.size + 1}`)
  );

  // ctx.scope.exit();
}

// export function visitIfStatementAst(
//   this: CodeGenVisitor,
//   node: IfStatementAst
// ) {
//   const ctx = PlGlobalContext.get();

//   node.condition.accept(this);

//   const insturction = IRFactory.jpc(0).withUnresolved();
//   ctx.irState.pushCmd(insturction);

//   node.statement.accept(this);

//   ctx.irState.update(
//     insturction.id,
//     insturction.withLabel(ctx.irState.size + 1)
//   );

//   ctx.scope.exit();
// }
