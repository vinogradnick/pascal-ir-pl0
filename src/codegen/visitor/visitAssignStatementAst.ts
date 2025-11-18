import { TOKEN_MAPPING } from "../../lexer/token";
import { ParserError } from "../../parser/ParserError";
import { AssignStatementAst } from "../../parser/statement";
import { CodeGenVisitor } from "../codegen";
import { IRFactory } from "../Instruction";

export function visitAssignStatementAst(
  this: CodeGenVisitor,
  node: AssignStatementAst
) {
  const ctx = this.ctx;

  node.rvalue.accept(this);

  const smb = ctx.scope.findSymbolSeq(node.lvalue);

  if (!smb) {
    const token = node?.lvalue?.meta?.token;

    if (token) throw new ParserError(`Line ${token.line}: Unknown var`);
  }

  const upper = ctx.scope.getUpper(smb);

  ctx.irState.pushCmd(
    IRFactory.sto(upper, smb.address).withComment("OP:ASSIGN")
  );
}
