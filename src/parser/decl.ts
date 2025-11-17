import { AstElement } from "./AstElement";
import type { StatementAst } from "./statement";

export class DeclAst extends AstElement {}
export class VariableDeclAst extends DeclAst {
  name: string;
  constructor(name: string) {
    super();
    this.name = name;
  }
}

export class ConstDeclAst extends DeclAst {
  name: string;
  value: number;
  constructor(name: string, value: number) {
    super();
    this.name = name;
    this.value = value;
  }
}

export class ProgramDeclAst extends DeclAst {
  consts: ConstDeclAst[];
  variables: VariableDeclAst[];
  procedures: ProcedureDeclAst[];
  statement: StatementAst;
  constructor(
    consts: ConstDeclAst[],
    variables: VariableDeclAst[],
    procedures: ProcedureDeclAst[],
    statement: StatementAst
  ) {
    super();
    this.consts = consts;
    this.variables = variables;
    this.procedures = procedures;
    this.statement = statement;
  }
}

export class ProcedureDeclAst extends ProgramDeclAst {
  name: string;
  constructor(
    name: string,
    consts: ConstDeclAst[],
    variables: VariableDeclAst[],
    procedures: ProcedureDeclAst[],
    statement: StatementAst
  ) {
    super(consts, variables, procedures, statement);
    this.name = name;
  }
}
