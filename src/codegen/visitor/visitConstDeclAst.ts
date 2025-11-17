import type { AstElement } from "../../parser/AstElement";
import { ConstDeclAst } from "../../parser/decl";
import { CodeGenVisitor } from "../codegen";
import { SymbolTableElement } from "../SymbolTableElement";

export function visitConstDeclAst(this: CodeGenVisitor, node: ConstDeclAst) {
  this.ctx.scope.insertSymbol(
    SymbolTableElement.builder<AstElement>()
      .withNode(node)
      .withScope(this.ctx.scope.get().name)
      .withAddress(node.value)
      .withLabel(node.name)
      .withMeta({ mutable: false })
      .build()
  );
}
