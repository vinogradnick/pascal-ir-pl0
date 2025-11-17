/* eslint-disable @typescript-eslint/no-explicit-any */
import type { AstElement } from "../parser/AstElement";
import { PlGlobalContext } from "./context";
import type { AstVisitor } from "./types";
import * as visitors from "./visitor";

type Visitor = { accept(visitor: AstVisitor): void };

export class CodeGenVisitor implements AstVisitor {
  ctx: PlGlobalContext;
  constructor() {
    this.ctx = new PlGlobalContext();
    Object.keys(visitors).forEach((fn) => (this[fn] = visitors[fn].bind(this)));
  }
  visitDeclProcExpr: (node: AstElement) => any;
  visitIfStatementAst!: (node: AstElement) => any;
  visitWhileStatementAst!: (node: AstElement) => any;
  visitDeclAst!: (node: AstElement) => any;
  visitVariableDeclAst!: (node: AstElement) => any;
  visitConstDeclAst!: (node: AstElement) => any;
  visitProgramDeclAst!: (node: AstElement) => any;
  visitProcedureDeclAst!: (node: AstElement) => any;
  visitExprAst!: (node: AstElement) => any;
  visitNumberExprAst!: (node: AstElement) => any;
  visitDeclRefExpr!: (node: AstElement) => any;
  visitUnaryExprAst!: (node: AstElement) => any;
  visitBinaryExprAst!: (node: AstElement) => any;
  visitRefExprAst!: (node: AstElement) => any;
  visitStatementAst!: (node: AstElement) => any;
  visitBeginStatementAst!: (node: AstElement) => any;
  visitPrintStatementAst!: (node: AstElement) => any;
  visitCallStatementAst!: (node: AstElement) => any;
  visitAssignStatementAst!: (node: AstElement) => any;
  visitReadStatementAst!: (node: AstElement) => any;

  visit(root: Visitor) {
    root.accept(this);
  }

  getResult() {
    return this.ctx.irState;
  }
  getCleanResult(): string[] {
    return this.ctx.irState
      .filter((x) => !x.debug)
      .map((i) => i.toString().split(";")[0])
      .map((s) => s.trim());
  }
}
