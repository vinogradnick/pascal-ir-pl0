import { AstElement } from "../../parser/AstElement";
import { VariableDeclAst } from "../../parser/decl";
import { CodeGenVisitor } from "../codegen";
import { SymbolTableElement } from "../SymbolTableElement";

export function visitVariableDeclAst(
  this: CodeGenVisitor,
  node: VariableDeclAst
) {
  this.ctx.scope.insertSymbol(
    SymbolTableElement.builder<AstElement>()
      .withNode(node)
      .withScope(this.ctx.scope.get().name)
      .withAddress(this.ctx.addrOffset)
      .withLabel(node.name)
      .withLevel(this.ctx.scope.get().level)
      .withMeta({ mutable: true })
      .build()
  );
}
