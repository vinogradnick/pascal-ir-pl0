import { AstElement } from "./AstElement";
import type { DeclRefExpr, ExprAst } from "./expr";

export class StatementAst extends AstElement {}
export class BeginStatementAst extends StatementAst {
  statements: StatementAst[];
  constructor(statements: StatementAst[]) {
    super();
    this.statements = statements;
  }
}
export class PrintStatementAst extends StatementAst {
  ref: AstElement;
  constructor(ref: AstElement) {
    super();
    this.ref = ref;
  }
}
export class ReadStatementAst extends StatementAst {
  ref: AstElement;
  constructor(ref: AstElement) {
    super();
    this.ref = ref;
  }
}

export class CallStatementAst extends StatementAst {
  ref: DeclRefExpr;
  constructor(ref: DeclRefExpr) {
    super();
    this.ref = ref;
  }
}

export class AssignStatementAst extends StatementAst {
  lvalue: ExprAst;
  rvalue: ExprAst;
  constructor(lvalue: ExprAst, rvalue: ExprAst) {
    super();
    this.lvalue = lvalue;
    this.rvalue = rvalue;
  }
}

export class IfStatementAst extends StatementAst {
  condition: AstElement;
  statement: AstElement;
  constructor(condition: AstElement, statement: AstElement) {
    super();
    this.condition = condition;
    this.statement = statement;
  }
}
export class WhileStatementAst extends StatementAst {
  condition: AstElement;
  statement: AstElement;
  constructor(condition: AstElement, statement: AstElement) {
    super();
    this.condition = condition;
    this.statement = statement;
  }
}
