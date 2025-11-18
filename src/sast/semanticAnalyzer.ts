/* eslint-disable @typescript-eslint/no-empty-object-type */
import { PlGlobalContext } from "../codegen/context";
import { SymbolTableElement } from "../codegen/SymbolTableElement";
import { TOKEN_MAPPING, type Tok } from "../lexer/token";
import type { AstElement } from "../parser/AstElement";
import type {
  ConstDeclAst,
  ProcedureDeclAst,
  ProgramDeclAst,
  VariableDeclAst,
} from "../parser/decl";
import type {
  ExprAst,
  NumberExprAst,
  DeclProcExpr,
  DeclRefExpr,
  UnaryExprAst,
  BinaryExprAst,
  RefExprAst,
} from "../parser/expr";
import { ParserError } from "../parser/ParserError";
import type {
  AssignStatementAst,
  BeginStatementAst,
  CallStatementAst,
  IfStatementAst,
  PrintStatementAst,
  ReadStatementAst,
  StatementAst,
  WhileStatementAst,
} from "../parser/statement";

export class SemanticVisitor {
  tokens: Tok[];
  root: ProgramDeclAst;
  ctx: PlGlobalContext;
  constructor(tokens: Tok[], astRoot: ProgramDeclAst) {
    this.tokens = tokens;
    this.root = astRoot;
    this.ctx = new PlGlobalContext();
  }
  visitDeclAst = (node: AstElement) => {};
  visitVariableDeclAst = (node: VariableDeclAst) => {
    const variable = SymbolTableElement.builder<AstElement>()
      .withNode(node)
      .withScope(this.ctx.scope.get().name)
      .withAddress(this.ctx.addrOffset)
      .withLabel(node.name)
      .withLevel(this.ctx.scope.get().level)
      .withMeta({ mutable: true })
      .build();

    if (this.ctx.scope.hasSymbol(variable)) {
      const token = this.tokens.find((token) => token.ident === node.name);
      if (token) {
        throw new ParserError(`Line ${token.line}: var already defined`);
      }
    }

    this.ctx.scope.insertSymbol(variable);
  };
  visitConstDeclAst = (node: ConstDeclAst) => {
    const constant = SymbolTableElement.builder<AstElement>()
      .withNode(node)
      .withScope(this.ctx.scope.get().name)
      .withAddress(this.ctx.addrOffset)
      .withLabel(node.name)
      .withLevel(this.ctx.scope.get().level)
      .withMeta({ mutable: true })
      .build();

    if (this.ctx.scope.hasSymbol(constant)) {
      const token = this.tokens
        .filter((token) => token.ident === node.name)
        .at(-1);

      if (token) {
        throw new ParserError(`Line ${token.line}: const already defined`);
      }
    }
    this.ctx.scope.insertSymbol(constant);
  };
  visitProgramDeclAst = (node: ProgramDeclAst) => {
    node.consts.forEach((cst) => cst.accept(this));
    node.variables.forEach((vars) => vars.accept(this));

    node.procedures.forEach((item) => {
      this.visitProcedureDeclAst(item, false);
    });

    node.statement.accept(this);
  };
  visitProcedureDeclAst = (node: ProcedureDeclAst, withOther = true) => {
    const procedure = SymbolTableElement.builder<AstElement>()
      .withScope(this.ctx.scope.get().name)
      .withLabel(node.name)
      .withNode(node)
      .withMeta({ type: "procedure" })
      .build();

    if (this.ctx.scope.hasSymbol(procedure)) {
      const token = this.tokens.find((x) => x.ident === procedure.label);

      if (token) {
        throw new ParserError(
          `Line ${token.line}: ${TOKEN_MAPPING[token.variant]} already defined`
        );
      }
    }

    this.ctx.scope.insertSymbol(procedure);

    this.ctx.scope.enter(node.name);
    // if (this.table.has(`${node.displayName}_${node.name}`)) {
    //   const token = this.tokens.find((tok) => tok.ident === node.name);
    //   if (token) {
    //     throw new ParserError(
    //       `Line ${token.line}: ${TOKEN_MAPPING[token.variant]} already defined`
    //     );
    //   }
    // }

    // if (withOther) {
    node.consts.forEach((cst) => cst.accept(this));
    node.variables.forEach((vars) => vars.accept(this));
    node.statement.accept(this);
    // }

    this.ctx.scope.exit();
  };
  visitExprAst = (node: ExprAst) => {};
  visitNumberExprAst = (node: NumberExprAst) => {};
  visitDeclProcExpr = (node: DeclProcExpr) => {};
  visitDeclRefExpr = (node: DeclRefExpr) => {
    // if (!this.table.has(`common_${node.name}`)) {
    //   const token = this.tokens.find((x) => x.ident === node.name);
    //   throw new ParserError(`Line ${token.line}: Unknown var`);
    // }
  };
  visitUnaryExprAst = (node: UnaryExprAst) => {
    node.expression.accept(this);
  };
  visitBinaryExprAst = (node: BinaryExprAst) => {
    node.lhs.accept(this);
    node.rhs.accept(this);
  };
  visitRefExprAst = (node: RefExprAst) => {};
  visitStatementAst = (node: StatementAst) => {};
  visitBeginStatementAst = (node: BeginStatementAst) => {
    node.statements.forEach((stmt) => stmt.accept(this));
  };
  visitPrintStatementAst = (node: PrintStatementAst) => {
    node.ref.accept(this);
  };
  visitReadStatementAst = (node: ReadStatementAst) => {
    node.ref.accept(this);
  };
  visitCallStatementAst = (node: CallStatementAst) => {
    node.ref.accept(this);
  };
  visitAssignStatementAst = (node: AssignStatementAst) => {
    const lvalue = node.lvalue as DeclRefExpr;

    const variants = this.ctx.scope.table
      .findManyByLabel(lvalue.name)
      .filter((x) => x.scope === this.ctx.scope.getCurrentScope());

    if (variants.length) {
      const item = variants.at(0);

      if (item && item.node.displayName.startsWith("Const")) {
        throw new ParserError(
          `Line ${node.lvalue.meta.token.line}: Invalid statement`
        );
      }
    }

    // console.log(Object.fromEntries(this.ctx.scope.scopeTable.entries()));

    node.lvalue.accept(this);
    node.rvalue.accept(this);
  };
  visitIfStatementAst = (node: IfStatementAst) => {
    node.condition.accept(this);
    node.statement.accept(this);
  };
  visitWhileStatementAst = (node: WhileStatementAst) => {
    node.condition.accept(this);
    node.statement.accept(this);
  };
}

export function semanticAnalyzer(_ast: ProgramDeclAst, tokens: Tok[]) {
  const visitor = new SemanticVisitor(tokens, _ast);
  _ast.accept(visitor);
}
