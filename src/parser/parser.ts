import {
  ConstDeclAst,
  ProcedureDeclAst,
  ProgramDeclAst,
  VariableDeclAst,
} from "./decl";
import {
  BinaryExprAst,
  DeclProcExpr,
  DeclRefExpr,
  ExprAst,
  NumberExprAst,
  UnaryExprAst,
} from "./expr";
import { Logger } from "../logger/Logger";
import { ParserError } from "./ParserError";
import {
  AssignStatementAst,
  BeginStatementAst,
  CallStatementAst,
  IfStatementAst,
  PrintStatementAst,
  ReadStatementAst,
  WhileStatementAst,
} from "./statement";
import { Token, Tok } from "../lexer/token";
import { TokenError } from "../lexer/TokenError";
import { AstElement } from "./AstElement";

export class Parser {
  tokens: Tok[];
  cursor: number;
  length: number;

  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  symbolTable: Record<string, any> = {};

  constructor(tokens: Tok[]) {
    this.tokens = tokens;
    this.cursor = 0;
    this.length = tokens.length;
  }

  get current() {
    const item = this.tokens[this.cursor];
    return item;
  }

  private get iterable() {
    return !(this.cursor >= this.length);
  }

  advance() {
    if (!this.iterable) {
      throw new Error("tokens are ended");
    }
    this.cursor++;
  }

  toAst() {
    return this.readProgram();
  }
  advanceIf(token: Token) {
    if (this.tokens[this.cursor].variant === token) {
      this.cursor++;
    }
  }
  viewNext() {
    return this.tokens[this.cursor + 1];
  }

  consume(token: Token, line: number = 0) {
    const _tock = this.tokens[this.cursor];

    if (_tock.variant === token) {
      this.cursor++;
      return _tock;
    }

    throw new TokenError(this.tokens[this.cursor - 1], token, line);
  }

  _readConst() {
    Logger.enter("_readConst");
    const ident = this.consume(Token.tok_ident).ident!;

    this.consume(Token.tok_eq);
    const value = this.consume(Token.tok_literal).value!;
    Logger.exit();
    return new ConstDeclAst(ident, value);
  }
  readConstants() {
    Logger.enter("readConstants");
    Logger.debug(this.current.toString());
    if (!this.current.is(Token.tok_const)) {
      Logger.debug("<empty>");
      Logger.exit();
      return [];
    }

    const constants = [];
    this.consume(Token.tok_const);

    while (this.current.variant !== Token.tok_semicolon) {
      const constant = this._readConst();
      constants.push(constant);
      this.advanceIf(Token.tok_comma);
    }
    this.consume(Token.tok_semicolon);

    Logger.exit();
    return constants;
  }

  readVariables() {
    Logger.enter("readVariables");

    Logger.debug(this.current.toString());

    if (!this.current.is(Token.tok_var)) {
      Logger.debug("<empty>");
      Logger.exit();
      return [];
    }
    const constants = [];

    this.consume(Token.tok_var);

    while (this.current.variant !== Token.tok_semicolon) {
      const constant = this._readVariable();
      constants.push(constant);
      this.advanceIf(Token.tok_comma);
    }
    this.consume(Token.tok_semicolon);

    return constants;
  }

  _readVariable() {
    const ident = this.consume(Token.tok_ident);
    return new VariableDeclAst(ident.ident).withMeta({
      token: ident,
      line: ident.line,
    });
  }
  readProcedures(): ProcedureDeclAst[] {
    const procedures = [];
    while (this.current.is(Token.tok_procedure)) {
      procedures.push(this._readProcedure());
    }
    return procedures;
  }

  _readProcedure() {
    this.consume(Token.tok_procedure);

    const name = this.consume(Token.tok_ident);

    if (this.symbolTable[`procedure_${name.ident}`]) {
      throw new ParserError(`Line ${name.line}: procedure already defined`);
    }
    this.symbolTable[`procedure_${name.ident}`] = true;

    this.consume(Token.tok_semicolon, name.line);

    const constants = this.readConstants();
    const variables = this.readVariables();
    const procedures = this.readProcedures();

    const body = this._readStatement();
    this.advanceIf(Token.tok_semicolon);

    return new ProcedureDeclAst(
      name.ident,
      constants,
      variables,
      procedures,
      body
    ).withMeta({ token: name, line: name.line });
  }

  _readExpr(): ExprAst {
    Logger.enter("_readExpr");
    Logger.debug(this.current.toString());

    let unary: AstElement | null = null;

    // унарный оператор
    if (this.current.is(Token.tok_plus) || this.current.is(Token.tok_minus)) {
      const op = this.current.variant;
      this.advance();
      const expr = this._readTerm();
      unary = new UnaryExprAst(op, expr);
    }

    // если унарного нет — просто читаем терм
    let lhs: AstElement = unary ?? this._readTerm();

    // читаем цепочку бинарных операций "+"
    while (
      this.current.is(Token.tok_plus) ||
      this.current.is(Token.tok_minus)
    ) {
      const op = this.current.variant;
      this.advance();
      const rhs = this._readTerm();

      lhs = new BinaryExprAst(op, lhs, rhs);
    }

    Logger.exit();
    return lhs;
  }

  _readTerm(): ExprAst {
    Logger.enter("_readTerm");
    Logger.debug(">", this.current.toString());

    let node = this._readFactor();

    while (this.current.is(Token.tok_mul) || this.current.is(Token.tok_div)) {
      const op = this.current.variant;
      this.advance();

      const rhs = this._readFactor();
      node = new BinaryExprAst(op, node, rhs);
    }

    Logger.exit();
    return node;
  }

  _readFactor(): ExprAst {
    Logger.enter("_readFactor");

    if (this.current.is(Token.tok_ident)) {
      const item = this.current;
      Logger.debug(this.current.toString());
      this.advance();
      Logger.exit();
      return new DeclRefExpr(item.ident).withMeta({
        line: item.line,
        token: item,
      });
    }
    if (this.current.is(Token.tok_literal)) {
      const item = this.current;
      this.advance();
      Logger.exit();
      return new NumberExprAst(item.value).withMeta({
        line: item.line,
        token: item,
      });
    }
    if (this.current.is(Token.tok_lparen)) {
      this.consume(Token.tok_lparen);
      const expr = this._readExpr();
      Logger.debug(expr.toString());
      this.consume(Token.tok_rparen);
      Logger.exit();
      return expr;
    }
    Logger.exit();

    throw new ParserError(`Line ${this.current.line}: Invalid expr`);
  }

  _readAssign() {
    Logger.enter("_readAssign");

    Logger.debug(this.current.toString());

    const token = this.consume(Token.tok_ident);

    const { ident, line } = token;

    Logger.debug(this.current.toString());
    this.consume(Token.tok_assign);

    const expr = this._readExpr();

    const res = new AssignStatementAst(
      new DeclRefExpr(ident!).withMeta({ line, token }),
      expr
    );

    Logger.debug(this.current.toString());

    Logger.debug(res.toString());
    Logger.exit();
    return res;
  }
  _readCall() {
    Logger.enter("_readCall");
    this.consume(Token.tok_call);
    const res = this.consume(Token.tok_ident);

    Logger.exit();
    return new CallStatementAst(
      new DeclProcExpr(res.ident!).withMeta({ token: res, line: res.line })
    );
  }
  _readRead() {
    Logger.enter("_readRead");
    this.consume(Token.tok_read);
    const res = this.consume(Token.tok_ident);

    Logger.exit();
    return new ReadStatementAst(
      new DeclRefExpr(res.ident!).withMeta({ token: res, line: res.line })
    );
  }
  _readPrint() {
    Logger.enter("_readPrint");
    this.consume(Token.tok_print);
    const res = this._readExpr();

    const ast = new PrintStatementAst(res).withMeta({
      line: this.current.line,
    });

    Logger.debug(ast.toString());

    Logger.exit();
    return ast;
  }
  _readIf() {
    this.consume(Token.tok_if);

    const condition = this._readCondition();

    this.consume(Token.tok_then);

    const statement = this._readStatement();

    return new IfStatementAst(condition, statement);
  }
  _readWhile() {
    this.consume(Token.tok_while);

    const condition = this._readCondition();

    this.consume(Token.tok_do);

    const statement = this._readStatement();

    return new WhileStatementAst(condition, statement);
  }

  _readCondition() {
    Logger.enter("_readCondition");
    if (this.current.is(Token.tok_odd)) {
      Logger.exit();
      this.advance();
      const expr = this._readExpr();
      return new UnaryExprAst(Token.tok_odd, expr);
    }
    const left = this._readExpr();
    if (
      ![
        Token.tok_eq,
        Token.tok_nq,

        Token.tok_lte,
        Token.tok_lt,
        Token.tok_gt,
        Token.tok_gte,
      ].includes(this.current.variant)
    ) {
      throw new ParserError(`invalid operator expected ${this.current}`);
    }
    const operator = this.current.variant;
    this.advance();
    const right = this._readExpr();

    return new BinaryExprAst(operator, left, right);
  }

  _readStatement(): AstElement {
    Logger.enter("_readStatement");

    Logger.debug(this.current.tokString);

    switch (this.current.variant) {
      case Token.tok_begin:
        return this._readStatementBegin();
      case Token.tok_ident:
        return this._readAssign();
      case Token.tok_call:
        return this._readCall();
      case Token.tok_read:
        return this._readRead();
      case Token.tok_print:
        return this._readPrint();
      case Token.tok_if:
        return this._readIf();
      case Token.tok_while:
        return this._readWhile();
      default:
        // console.log(`CurrentError:${this.viewNext().toString()}`);
        console.error(`CurrentError: ${this.current.toString()}`);
        return;
    }
  }

  _readStatementBegin() {
    const statement = new BeginStatementAst([]);
    Logger.enter("_readStatementBegin");

    if (this.current.is(Token.tok_begin)) {
      this.consume(Token.tok_begin);
      while (!this.current.is(Token.tok_end)) {
        const content = this._readStatement();
        statement.statements.push(content!);
        const next = this.viewNext();
        if (this.current.is(Token.tok_semicolon) && !next.is(Token.tok_end)) {
          this.consume(Token.tok_semicolon);
        }
      }
      this.consume(Token.tok_end);
    }
    Logger.exit();
    return statement;
  }

  readProgram() {
    Logger.enter("readProgram");
    const constants = this.readConstants();

    const variables = this.readVariables();
    const procedures = this.readProcedures();

    const statement = this._readStatement();

    const program = new ProgramDeclAst(
      constants,
      variables,
      procedures,
      statement
    );

    return program;
  }
}
