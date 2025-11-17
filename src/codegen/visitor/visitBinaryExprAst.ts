import { Token } from "../../lexer/token";
import { BinaryExprAst } from "../../parser/expr";
import { CodeGenVisitor } from "../codegen";
import { IRFactory } from "../Instruction";

export function visitBinaryExprAst(this: CodeGenVisitor, node: BinaryExprAst) {
  const ctx = this.ctx;

  node.lhs.accept(this);
  node.rhs.accept(this);

  switch (node.operation) {
    // Сравнения
    case Token.tok_eq:
      ctx.irState.push(IRFactory.oprEq().withComment("OP: EQUAL"));
      break;
    case Token.tok_nq:
      ctx.irState.push(IRFactory.oprNeq().withComment("OP: NOT_EQUAL"));
      break;
    case Token.tok_lt:
      ctx.irState.push(IRFactory.oprLt().withComment("OP: LESS_THAN"));
      break;
    case Token.tok_lte:
      ctx.irState.push(IRFactory.oprLe().withComment("OP: LESS_OR_EQUAL"));
      break;
    case Token.tok_gt:
      ctx.irState.push(IRFactory.oprGt().withComment("OP: GREATER_THAN"));
      break;
    case Token.tok_gte:
      ctx.irState.push(IRFactory.oprGe().withComment("OP: GREATER_OR_EQUAL"));
      break;

    // Арифметика
    case Token.tok_plus:
      ctx.irState.push(IRFactory.oprAdd().withComment("OP: ADD"));
      break;
    case Token.tok_minus:
      ctx.irState.push(IRFactory.oprSub().withComment("OP: SUBTRACT"));
      break;
    case Token.tok_mul:
      ctx.irState.push(IRFactory.oprMul().withComment("OP: MULTIPLY"));
      break;
    case Token.tok_div:
      ctx.irState.push(IRFactory.oprDiv().withComment("OP: DIVIDE"));
      break;
    // Логика / другие операции
    case Token.tok_odd:
      ctx.irState.push(IRFactory.oprOdd().withComment("OP: ODD"));
      break;

    default:
      throw new Error(`Unknown binary operation: ${node.operation}`);
  }
}
