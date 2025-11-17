import { DeclRefExpr } from "../../parser/expr";
import { CodeGenVisitor } from "../codegen";
import { IRFactory } from "../Instruction";

export function visitDeclRefExpr(this: CodeGenVisitor, node: DeclRefExpr) {
  const ctx = this.ctx;

  if (!ctx.scope.has(node)) {
    throw new Error("error visitDeclRefExpr");
  }

  const item = ctx.scope.getSymbol(node);
  const upper = ctx.scope.getUpper(item);

  if (!item._meta["mutable"]) {
    ctx.irState.push(
      IRFactory.lit(item.address).withComment(
        // eslint-disable-next-line @typescript-eslint/no-explicit-any
        `LOD ${!(item.node as any)?.value ? "VAR" : "CONST"}[${item.label}]`
      )
    );
    return;
  }

  ctx.irState.push(
    IRFactory.lod(upper, item.address).withComment(
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      `LOD ${!(item.node as any)?.value ? "VAR" : "CONST"}[${item.label}]`
    )
  );
}
