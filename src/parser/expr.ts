import { Token } from "../lexer/token";
import { AstElement } from "./AstElement";

export class ExprAst extends AstElement {}

export class NumberExprAst extends ExprAst {
  val: number;
  constructor(val: number) {
    super();
    this.val = val;
  }
}

export class DeclProcExpr extends ExprAst {
  name: string;
  constructor(name: string) {
    super();
    this.name = name;
  }
}

export class DeclRefExpr extends ExprAst {
  name: string;
  constructor(name: string) {
    super();
    this.name = name;
  }
}

export class UnaryExprAst extends ExprAst {
  operation: Token;
  expression: ExprAst;
  constructor(operation: Token, value: ExprAst) {
    super();
    this.operation = operation;
    this.expression = value;
  }
}

export class BinaryExprAst extends ExprAst {
  operation: Token;
  lhs: ExprAst;
  rhs: ExprAst;
  constructor(operation: Token, lhs: ExprAst, rhs: ExprAst) {
    super();
    this.operation = operation;
    this.lhs = lhs;
    this.rhs = rhs;
  }
}

export class RefExprAst {}
