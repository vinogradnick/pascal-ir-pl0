import { BeginStatementAst } from "../../parser/statement";
import { CodeGenVisitor } from "../codegen";

export function visitBeginStatementAst(
  this: CodeGenVisitor,
  node: BeginStatementAst
) {
  node.statements.forEach((st) => st.accept(this));
}
