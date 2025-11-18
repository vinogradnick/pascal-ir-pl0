var __defProp = Object.defineProperty;
var __export = (target, all) => {
  for (var name in all)
    __defProp(target, name, {
      get: all[name],
      enumerable: true,
      configurable: true,
      set: (newValue) => all[name] = () => newValue
    });
};

// src/logger/SimpleLogger.ts
class SimpleLogger {
  offset = 0;
  stack = [];
  enabled;
  indent() {
    return "  ".repeat(this.offset);
  }
  off() {
    this.enabled = false;
  }
  on() {
    this.enabled = true;
  }
  enter(ctx) {
    if (!this.enabled) {
      return;
    }
    this.stack.push(ctx);
    console.error(`${this.indent()}→ enter: ${ctx}`);
  }
  exit() {
    if (!this.enabled) {
      return;
    }
    this.offset = Math.max(0, this.offset - 1);
    const ctx = this.stack.pop() ?? "unknown";
    console.error(`${this.indent()}← exit: ${ctx}`);
  }
  debug(...msg) {
    if (!this.enabled) {
      return;
    }
    console.error(`${this.indent()}•`, ...msg);
  }
}

// src/logger/Logger.ts
class LoggerFactory {
  static current = new SimpleLogger;
  static setLogger(logger) {
    this.current = logger;
  }
  static getLogger() {
    return this.current;
  }
}
var Logger = {
  off() {
    LoggerFactory.getLogger().off();
  },
  on() {
    LoggerFactory.getLogger().on();
  },
  enter(ctx) {
    LoggerFactory.getLogger().enter(ctx);
  },
  exit() {
    LoggerFactory.getLogger().exit();
  },
  debug(...msg) {
    LoggerFactory.getLogger().debug(...msg);
  }
};

// src/codegen/CommandManager.ts
class CommandManager extends Array {
  insertAt(index, item) {
    this.splice(index, 0, item);
  }
  get size() {
    return this.filter((x) => !x.debug).length;
  }
  pushCmd(cmd) {
    this.push(cmd);
    return this;
  }
  update(id, data) {
    const inst = this.find((cmd) => cmd.id === id);
    if (!inst) {
      throw new Error(`Instruction with id ${id} not found`);
    }
    Object.assign(inst, data);
  }
}

// src/codegen/Indexer.ts
class Indexer {
  static index = 0;
  static getID() {
    this.index++;
    return this.index;
  }
}

// src/codegen/SymbolStatement.ts
class SymbolStatement {
  id;
  name;
  labelEnter;
  labelExit;
  constructor(id, name, labelEnter = 0, labelExit = 0) {
    this.id = id;
    this.name = name;
    this.labelEnter = labelEnter;
    this.labelExit = labelExit;
  }
  create() {}
}

// src/codegen/ScopeManager.ts
class Scope {
  label;
  name;
  parent;
  id;
  level;
  constructor(params) {
    Object.assign(this, params);
  }
}

class SymbolTable {
  elements = [];
  set(value) {
    const idx = this.elements.findIndex((x) => x.equals(value));
    if (idx >= 0)
      this.elements[idx] = value;
    else
      this.elements.push(value);
    return value;
  }
  has(value) {
    return this.elements.some((x) => x.equals(value));
  }
  get(value) {
    return this.elements.find((x) => x.equals(value));
  }
  getByLabel(label) {
    return this.elements.find((x) => x.label === label);
  }
  findManyByLabel(label) {
    return this.elements.filter((x) => x.label === label);
  }
  findManyByScopeLabel({ label, scope }) {
    return this.elements.filter((x) => x.label === label && x.scope === scope);
  }
}

class ScopeManager {
  ctx;
  constructor(context) {
    this.ctx = context;
  }
  table = new SymbolTable;
  scopeStack = [
    new Scope({ name: "global", label: 0, id: Indexer.getID(), level: 0 })
  ];
  scopeTable = new Map;
  get() {
    return this.scopeStack[this.scopeStack.length - 1];
  }
  getCurrentScope() {
    return this.scopeStack[this.scopeStack.length - 1].name;
  }
  enter(scope, label = 0) {
    const parent = this.get();
    this.scopeStack.push(new Scope({
      name: scope,
      parent,
      label,
      id: Indexer.getID(),
      level: parent.level + 1
    }));
  }
  exit() {
    if (this.scopeStack.length > 1) {
      this.scopeStack.pop();
    } else {
      console.warn("Невозможно выйти из глобальной области");
    }
  }
  reset() {
    this.scopeStack = [
      new Scope({ name: "global", label: 0, id: Indexer.getID(), level: 0 })
    ];
    this.scopeTable.clear();
  }
  mark(node) {
    const id = Indexer.getID();
    const name = `${id}_${node.displayName}_${this.getCurrentScope()}`;
    const statement = new SymbolStatement(id, name, this.ctx.irState.size);
    this.scopeTable.set(name, statement);
    return statement;
  }
  hasSymbol(value) {
    return this.table.has(value);
  }
  insertSymbol(value) {
    this.table.set(value);
  }
  getByScopeLabel(label, scope) {
    return this.table.findManyByScopeLabel({ label, scope });
  }
  findSymbolSeq(node) {
    if ("name" in node) {
      let [item] = this.getByScopeLabel(node.name, this.ctx.scope.get().name);
      if (!item) {
        item = this.getSymbol(node);
      }
      return item;
    }
  }
  getSymbol(node) {
    if ("name" in node) {
      return this.table.getByLabel(node.name);
    }
    if ("label" in node) {
      return this.table.get(node);
    }
  }
  getUpper(variable) {
    return this.getUpperFromCurrent(this.get().name, variable.scope);
  }
  getUpperFromCurrent(currentScopeName, expectedScopeName) {
    const current = this.scopeStack.find((s) => s.name === currentScopeName);
    if (!current)
      throw new Error(`Current scope ${currentScopeName} not found`);
    const target = this.scopeStack.find((s) => s.name === expectedScopeName);
    if (!target)
      throw new Error(`Expected scope ${expectedScopeName} not found`);
    return current.level - target.level;
  }
  has(node) {
    return !!this.getSymbol(node);
  }
}

// src/codegen/context.ts
class PlGlobalContext {
  scope;
  irState = new CommandManager;
  addrOffset = 0;
  constructor() {
    this.scope = new ScopeManager(this);
  }
}

// src/codegen/visitor/index.ts
var exports_visitor = {};
__export(exports_visitor, {
  visitWhileStatementAst: () => visitWhileStatementAst,
  visitVariableList: () => visitVariableList,
  visitVariableDeclAst: () => visitVariableDeclAst,
  visitUnaryExprAst: () => visitUnaryExprAst,
  visitStatementAst: () => visitStatementAst,
  visitRefExprAst: () => visitRefExprAst,
  visitReadStatementAst: () => visitReadStatementAst,
  visitProgramDeclAst: () => visitProgramDeclAst,
  visitProcedureDeclAst: () => visitProcedureDeclAst,
  visitPrintStatementAst: () => visitPrintStatementAst,
  visitNumberExprAst: () => visitNumberExprAst,
  visitIfStatementAst: () => visitIfStatementAst,
  visitExprAst: () => visitExprAst,
  visitDeclRefExpr: () => visitDeclRefExpr,
  visitDeclAst: () => visitDeclAst,
  visitConstDeclAst: () => visitConstDeclAst,
  visitCallStatementAst: () => visitCallStatementAst,
  visitBinaryExprAst: () => visitBinaryExprAst,
  visitBeginStatementAst: () => visitBeginStatementAst,
  visitAssignStatementAst: () => visitAssignStatementAst
});

// src/parser/ParserError.ts
class ParserError extends Error {
  pretty() {
    return this.message;
  }
}

// src/codegen/Instruction.ts
class Instruction {
  static index = 0;
  static getID() {
    return ++this.index;
  }
  id;
  kind;
  address;
  label;
  comment;
  resolved = true;
  debug;
  level;
  constructor(address, kind, level = 0) {
    this.address = address;
    this.id = Instruction.getID();
    this.kind = kind;
    this.level = level;
  }
  withOnlyDebug() {
    this.debug = true;
    return this;
  }
  withComment(info) {
    this.comment = info;
    return this;
  }
  withAddress(addr) {
    this.address = addr;
    return this;
  }
  withLabel(label) {
    this.label = label.toString();
    return this;
  }
  withUnresolved() {
    this.resolved = false;
    return this;
  }
  toString() {
    if (this.debug) {
      return `<${this.comment}>`;
    }
    return `${this.kind.toLowerCase()} ${this.level}, ${this.address}`;
  }
  infoString() {
    if (this.debug) {
      return `<${this.comment}>`;
    }
    return `${this.kind.toLowerCase()} ${this.level}, ${this.address}			;${this.comment || ""}`;
  }
}

class IRFactory {
  static comment(value) {
    return new Instruction(0, "").withComment(value).withOnlyDebug();
  }
  static lit(value) {
    return new Instruction(value, "lit");
  }
  static opr(operation) {
    return new Instruction(operation, "opr");
  }
  static oprReturn() {
    return IRFactory.opr(0);
  }
  static oprNeg() {
    return IRFactory.opr(1);
  }
  static oprAdd() {
    return IRFactory.opr(2);
  }
  static oprSub() {
    return IRFactory.opr(3);
  }
  static oprMul() {
    return IRFactory.opr(4);
  }
  static oprDiv() {
    return IRFactory.opr(5);
  }
  static oprOdd() {
    return IRFactory.opr(6);
  }
  static oprEq() {
    return IRFactory.opr(7);
  }
  static oprNeq() {
    return IRFactory.opr(8);
  }
  static oprLt() {
    return IRFactory.opr(9);
  }
  static oprGe() {
    return IRFactory.opr(10);
  }
  static oprGt() {
    return IRFactory.opr(11);
  }
  static oprLe() {
    return IRFactory.opr(12);
  }
  static oprPrint() {
    return IRFactory.opr(13);
  }
  static oprRead() {
    return IRFactory.opr(14);
  }
  static jmp(address) {
    return new Instruction(address, "jmp");
  }
  static jpc(address) {
    return new Instruction(address, "jpc");
  }
  static cal(levelsUp, address) {
    return new Instruction(address, "cal", levelsUp);
  }
  static int(space) {
    return new Instruction(space + 3, "int");
  }
  static lod(levelsUp, address) {
    return new Instruction(address, "lod", levelsUp);
  }
  static sto(levelsUp, address) {
    return new Instruction(address, "sto", levelsUp);
  }
  static popStack = this.sto;
  static copyInStack = this.lod;
}

// src/codegen/visitor/visitAssignStatementAst.ts
function visitAssignStatementAst(node) {
  const ctx = this.ctx;
  node.rvalue.accept(this);
  const smb = ctx.scope.findSymbolSeq(node.lvalue);
  if (!smb) {
    const token = node?.lvalue?.meta?.token;
    if (token)
      throw new ParserError(`Line ${token.line}: Unknown var`);
  }
  const upper = ctx.scope.getUpper(smb);
  ctx.irState.pushCmd(IRFactory.sto(upper, smb.address).withComment("OP:ASSIGN"));
}
// src/codegen/visitor/visitBeginStatementAst.ts
function visitBeginStatementAst(node) {
  node.statements.forEach((st) => st.accept(this));
}
// src/lexer/token.ts
var TOKEN_MAPPING = {
  [0 /* tok_eof */]: "eof",
  [1 /* tok_literal */]: "literal",
  [2 /* tok_ident */]: "ident",
  [3 /* tok_const */]: "const",
  [4 /* tok_var */]: "var",
  [5 /* tok_eq */]: "=",
  [6 /* tok_assign */]: ":=",
  [8 /* tok_semicolon */]: ";",
  [9 /* tok_procedure */]: "procedure",
  [10 /* tok_call */]: "call",
  [11 /* tok_read */]: "?",
  [12 /* tok_print */]: "!",
  [13 /* tok_nq */]: "#",
  [14 /* tok_begin */]: "begin",
  [15 /* tok_end */]: "end",
  [16 /* tok_if */]: "if",
  [17 /* tok_while */]: "while",
  [18 /* tok_then */]: "then",
  [19 /* tok_do */]: "do",
  [20 /* tok_odd */]: "odd",
  [21 /* tok_lt */]: "<",
  [22 /* tok_gt */]: ">",
  [23 /* tok_gte */]: ">=",
  [24 /* tok_lte */]: "<=",
  [27 /* tok_plus */]: "+",
  [25 /* tok_mul */]: "*",
  [26 /* tok_div */]: "/",
  [28 /* tok_minus */]: "-",
  [29 /* tok_dot */]: ".",
  [7 /* tok_comma */]: ",",
  [30 /* tok_lparen */]: "(",
  [31 /* tok_rparen */]: ")"
};

class Tok {
  variant;
  ident;
  value;
  line;
  constructor(variant, line = 0) {
    this.variant = variant;
    this.line = line;
  }
  includes(...tokens) {
    return tokens.includes(this.variant);
  }
  is(token) {
    return this.variant === token;
  }
  get tokString() {
    if (this.variant === 2 /* tok_ident */)
      return `ident(${this.ident})`;
    if (this.variant === 1 /* tok_literal */)
      return `number(${this.value})`;
    return TOKEN_MAPPING[this.variant];
  }
  toString() {
    const lines = [`token=[${this.tokString}]`];
    Object.entries(this).forEach(([_, value]) => {
      if (typeof value === "undefined" || typeof value === "function") {
        return;
      }
    });
    return `Tok(${lines.join(",")})`;
  }
}

// src/codegen/visitor/visitBinaryExprAst.ts
function visitBinaryExprAst(node) {
  const ctx = this.ctx;
  node.lhs.accept(this);
  node.rhs.accept(this);
  switch (node.operation) {
    case 5 /* tok_eq */:
      ctx.irState.push(IRFactory.oprEq().withComment("OP: EQUAL"));
      break;
    case 13 /* tok_nq */:
      ctx.irState.push(IRFactory.oprNeq().withComment("OP: NOT_EQUAL"));
      break;
    case 21 /* tok_lt */:
      ctx.irState.push(IRFactory.oprLt().withComment("OP: LESS_THAN"));
      break;
    case 24 /* tok_lte */:
      ctx.irState.push(IRFactory.oprLe().withComment("OP: LESS_OR_EQUAL"));
      break;
    case 22 /* tok_gt */:
      ctx.irState.push(IRFactory.oprGt().withComment("OP: GREATER_THAN"));
      break;
    case 23 /* tok_gte */:
      ctx.irState.push(IRFactory.oprGe().withComment("OP: GREATER_OR_EQUAL"));
      break;
    case 27 /* tok_plus */:
      ctx.irState.push(IRFactory.oprAdd().withComment("OP: ADD"));
      break;
    case 28 /* tok_minus */:
      ctx.irState.push(IRFactory.oprSub().withComment("OP: SUBTRACT"));
      break;
    case 25 /* tok_mul */:
      ctx.irState.push(IRFactory.oprMul().withComment("OP: MULTIPLY"));
      break;
    case 26 /* tok_div */:
      ctx.irState.push(IRFactory.oprDiv().withComment("OP: DIVIDE"));
      break;
    case 20 /* tok_odd */:
      ctx.irState.push(IRFactory.oprOdd().withComment("OP: ODD"));
      break;
    default:
      throw new Error(`Unknown binary operation: ${node.operation}`);
  }
}
// src/codegen/visitor/visitCallStatementAst.ts
function visitCallStatementAst(node) {
  const ctx = this.ctx;
  const name = ctx.scope.findSymbolSeq(node.ref);
  const upper = ctx.scope.getUpper(name);
  ctx.irState.push(IRFactory.cal(upper, name.address));
}
// src/codegen/SymbolTableElement.ts
class SymbolTableElement {
  scope;
  scopeRef;
  node;
  address;
  label;
  _meta;
  level;
  constructor() {
    this.scope = "";
    this.node = null;
    this.address = 0;
    this.label = "";
    this._meta = {};
  }
  static builder() {
    return new SymbolTableElement;
  }
  withScope(scope) {
    this.scope = scope;
    return this;
  }
  withNode(node) {
    this.node = node;
    return this;
  }
  withLevel(lvl) {
    this.level = lvl;
    return this;
  }
  withAddress(addr) {
    this.address = addr;
    return this;
  }
  withLabel(label) {
    this.label = label;
    return this;
  }
  withMeta(meta) {
    this._meta = meta;
    return this;
  }
  withRef(meta) {
    this.scopeRef = meta;
    return this;
  }
  build() {
    return this;
  }
  getHashKey() {
    return `${this.scope}::${this.label}`;
  }
  getHashCode() {
    const s = `${this.scope}::${this.label}`;
    let h = 0;
    for (let i = 0;i < s.length; i++) {
      h = h * 31 + s.charCodeAt(i) | 0;
    }
    return h;
  }
  equals(other) {
    return this.scope === other.scope && this.label === other.label;
  }
}

// src/codegen/visitor/visitConstDeclAst.ts
function visitConstDeclAst(node) {
  this.ctx.scope.insertSymbol(SymbolTableElement.builder().withNode(node).withScope(this.ctx.scope.get().name).withAddress(node.value).withLabel(node.name).withMeta({ mutable: false }).build());
}
// src/codegen/visitor/visitDeclAst.ts
function visitDeclAst(node) {}
// src/codegen/visitor/visitDeclRefExpr.ts
function visitDeclRefExpr(node) {
  const ctx = this.ctx;
  const item = ctx.scope.findSymbolSeq(node);
  const upper = ctx.scope.getUpper(item);
  if (!item._meta["mutable"]) {
    ctx.irState.push(IRFactory.lit(item.address).withComment(`LOD ${!item.node?.value ? "VAR" : "CONST"}[${item.label}]`));
    return;
  }
  ctx.irState.push(IRFactory.lod(upper, item.address).withComment(`LOD ${!item.node?.value ? "VAR" : "CONST"}[${item.label}]`));
}
// src/codegen/visitor/visitExprAst.ts
function visitExprAst(node) {}
// src/codegen/visitor/visitIfStatementAst.ts
function visitIfStatementAst(node) {
  const ctx = this.ctx;
  const itemScoped = ctx.scope.mark(node);
  ctx.irState.push(IRFactory.comment(`${itemScoped.name} > Label:${itemScoped.labelEnter}`));
  node.condition.accept(this);
  const insturction = IRFactory.jpc(0).withUnresolved();
  ctx.irState.pushCmd(insturction);
  node.statement.accept(this);
  ctx.irState.update(insturction.id, insturction.withLabel(ctx.irState.size).withAddress(ctx.irState.size));
  ctx.irState.push(IRFactory.comment(`@IF_Exit> Label:${ctx.irState.size + 1}`));
}
// src/codegen/visitor/visitNumberExprAst.ts
function visitNumberExprAst(node) {
  this.ctx.irState.pushCmd(IRFactory.lit(node.val).withComment(`PUSH STACK VALUE <Literal>[${node.val}]`));
}
// src/codegen/visitor/visitPrintStatementAst.ts
function visitPrintStatementAst(node) {
  this.ctx.irState.push(IRFactory.comment("print"));
  node.ref.accept(this);
  this.ctx.irState.push(IRFactory.oprPrint());
}
// src/codegen/visitor/visitProcedureDeclAst.ts
function visitProcedureDeclAst(node) {
  const ctx = this.ctx;
  const inst = IRFactory.jmp(ctx.irState.size + 1).withComment(`DECLARE PROCEDURE ${node.name}()`);
  ctx.scope.insertSymbol(SymbolTableElement.builder().withScope(ctx.scope.get().name).withLabel(node.name).withAddress(ctx.irState.size).withNode(node).withMeta({ type: "procedure" }).build());
  ctx.irState.pushCmd(inst);
  ctx.scope.enter(node.name);
  ctx.irState.push(IRFactory.comment(`Procedure::${node.name} Level:${ctx.scope.get().level}`));
  node.consts.forEach((element) => element.accept(this));
  visitVariableList.call(this, node.variables, false);
  node.procedures.forEach((element) => element.accept(this));
  ctx.irState.update(inst.id, { address: ctx.irState.size });
  visitVariableList.call(this, node.variables, true);
  node.statement.accept(this);
  ctx.scope.exit();
  ctx.irState.pushCmd(IRFactory.oprReturn());
}
// src/codegen/visitor/visitProgramDeclAst.ts
function visitProgramDeclAst(node) {
  const ctx = this.ctx;
  const inst = IRFactory.jmp(1).withComment("DECLARE PROGRAM");
  ctx.irState.pushCmd(inst);
  node.consts.forEach((element) => element.accept(this));
  visitVariableList.call(this, node.variables, false);
  node.procedures.forEach((element) => element.accept(this));
  ctx.irState.update(inst.id, { address: ctx.irState.size });
  visitVariableList.call(this, node.variables, true);
  node.statement.accept(this);
  ctx.irState.pushCmd(IRFactory.oprReturn());
}
// src/codegen/visitor/visitRefExprAst.ts
function visitRefExprAst(_node) {}
// src/codegen/visitor/visitStatementAst.ts
function visitStatementAst(_node) {}
// src/codegen/visitor/visitUnaryExprAst.ts
function visitUnaryExprAst(node) {
  const ctx = this.ctx;
  node.expression.accept(this);
  if (node.operation === 28 /* tok_minus */) {
    ctx.irState.pushCmd(IRFactory.oprNeg());
  }
  if (node.operation === 20 /* tok_odd */) {
    ctx.irState.pushCmd(IRFactory.oprOdd());
  }
}
// src/codegen/visitor/visitVariableDeclAst.ts
function visitVariableDeclAst(node) {
  this.ctx.scope.insertSymbol(SymbolTableElement.builder().withNode(node).withScope(this.ctx.scope.get().name).withAddress(this.ctx.addrOffset).withLabel(node.name).withLevel(this.ctx.scope.get().level).withMeta({ mutable: true }).build());
}
// src/codegen/visitor/visitVariableList.ts
function visitVariableList(node, withCommand = true) {
  const ctx = this.ctx;
  ctx.addrOffset = 3;
  node.forEach((node2) => {
    node2.accept(this);
    ctx.addrOffset++;
  });
  ctx.addrOffset = 0;
  if (!withCommand) {
    return;
  }
  ctx.irState.pushCmd(IRFactory.int(node.length).withComment(`DECLARE_VARIABLES`));
}
// src/codegen/visitor/visitWhileStatementAst.ts
function visitWhileStatementAst(node) {
  const ctx = this.ctx;
  const itemScoped = ctx.scope.mark(node);
  ctx.irState.push(IRFactory.comment(`${itemScoped.name} > Label:${itemScoped.labelEnter}`));
  node.condition.accept(this);
  const insturction = IRFactory.jpc(0).withUnresolved();
  ctx.irState.pushCmd(insturction);
  node.statement.accept(this);
  ctx.irState.update(insturction.id, insturction.withLabel(ctx.irState.size + 1).withAddress(ctx.irState.size + 1));
  ctx.irState.push(IRFactory.comment(`@ WHILE_EXIT Label:${ctx.irState.size + 1}`));
  ctx.irState.push(IRFactory.jmp(itemScoped.labelEnter));
}
// src/codegen/visitor/visitReadStatementAst.ts
function visitReadStatementAst(node) {
  const ctx = this.ctx;
  const item = ctx.scope.findSymbolSeq(node.ref);
  const upper = ctx.scope.getUpper(item);
  ctx.irState.pushCmd(IRFactory.oprRead().withComment("OP:READ"));
  ctx.irState.pushCmd(IRFactory.sto(upper, item.address));
}
// src/codegen/codegen.ts
class CodeGenVisitor {
  ctx;
  constructor() {
    this.ctx = new PlGlobalContext;
    Object.keys(exports_visitor).forEach((fn) => this[fn] = exports_visitor[fn].bind(this));
  }
  visitDeclProcExpr;
  visitIfStatementAst;
  visitWhileStatementAst;
  visitDeclAst;
  visitVariableDeclAst;
  visitConstDeclAst;
  visitProgramDeclAst;
  visitProcedureDeclAst;
  visitExprAst;
  visitNumberExprAst;
  visitDeclRefExpr;
  visitUnaryExprAst;
  visitBinaryExprAst;
  visitRefExprAst;
  visitStatementAst;
  visitBeginStatementAst;
  visitPrintStatementAst;
  visitCallStatementAst;
  visitAssignStatementAst;
  visitReadStatementAst;
  visit(root) {
    root.accept(this);
  }
  getResult() {
    return this.ctx.irState;
  }
  getCleanResult() {
    return this.ctx.irState.filter((x) => !x.debug).map((i) => i.toString().split(";")[0]).map((s) => s.trim());
  }
}

// src/compareIR.ts
function compareIR(instructions, expected) {
  const actual = instructions.filter((x) => !x.debug).map((i) => i.toString().split(";")[0]).map((s) => s.trim());
  const max = Math.max(actual.length, expected.length);
  for (let i = 0;i < max; i++) {
    const lineNumber = i + 1;
    const a = actual[i];
    const e = expected[i];
    if (e == null) {
      console.error(`${lineNumber}: unexpected extra actual: ${a}`);
      continue;
    }
    if (a == null) {
      console.error(`${lineNumber}: missing actual, expected: ${e}`);
      continue;
    }
    if (a !== e) {
      console.error(`${lineNumber}: expected: ${e} received: ${a}`);
    } else {
      console.log(`${lineNumber}: ${a}`);
    }
  }
}

// src/lexer/lexer.ts
function isspace(x) {
  return x === " " || x === "\t" || x === "\r";
}
function isnl(x) {
  return x === `
`;
}
function isdigit(x) {
  return /^[0-9]$/.test(x);
}
function isalnum(x) {
  return /^[A-Za-z0-9]$/.test(x);
}
function isalpha(ch) {
  return /[A-Za-z]/.test(ch);
}

class Lexer {
  _source;
  cursor = 0;
  meta = { line: 1 };
  constructor(source) {
    this._source = [...source];
  }
  peekChar() {
    return this._source[this.cursor];
  }
  get isEof() {
    return this.cursor >= this._source.length;
  }
  nextChar() {
    const ch = this._source[this.cursor++];
    if (isnl(ch)) {
      this.meta.line++;
    }
    return ch;
  }
  skipWhiteSpace() {
    while (true) {
      const ch = this.peekChar();
      if (isspace(ch)) {
        this.nextChar();
        continue;
      }
      if (isnl(ch)) {
        this.nextChar();
        continue;
      }
      break;
    }
  }
  keyword(ident) {
    switch (ident.toLowerCase()) {
      case "const":
        return 3 /* tok_const */;
      case "var":
        return 4 /* tok_var */;
      case "procedure":
        return 9 /* tok_procedure */;
      case "call":
        return 10 /* tok_call */;
      case "begin":
        return 14 /* tok_begin */;
      case "end":
        return 15 /* tok_end */;
      case "if":
        return 16 /* tok_if */;
      case "then":
        return 18 /* tok_then */;
      case "while":
        return 17 /* tok_while */;
      case "do":
        return 19 /* tok_do */;
      case "odd":
        return 20 /* tok_odd */;
    }
    return 2 /* tok_ident */;
  }
  nextTok() {
    this.skipWhiteSpace();
    const ch = this.peekChar();
    if (this.isEof || typeof ch === "undefined") {
      return new Tok(0 /* tok_eof */, this.meta.line);
    }
    if (isalpha(ch)) {
      let ident = this.nextChar();
      while (isalnum(this.peekChar())) {
        ident += this.nextChar();
      }
      const t = new Tok(this.keyword(ident), this.meta.line);
      if (t.variant === 2 /* tok_ident */) {
        t.ident = ident;
      }
      return t;
    }
    if (isdigit(ch)) {
      let num = this.nextChar();
      while (isdigit(this.peekChar())) {
        num += this.nextChar();
      }
      const t = new Tok(1 /* tok_literal */, this.meta.line);
      t.value = Number(num);
      return t;
    }
    switch (ch) {
      case "+":
        this.nextChar();
        return new Tok(27 /* tok_plus */, this.meta.line);
      case "-":
        this.nextChar();
        return new Tok(28 /* tok_minus */, this.meta.line);
      case "(":
        this.nextChar();
        return new Tok(30 /* tok_lparen */, this.meta.line);
      case ")":
        this.nextChar();
        return new Tok(31 /* tok_rparen */, this.meta.line);
      case ";":
        this.nextChar();
        return new Tok(8 /* tok_semicolon */, this.meta.line);
      case "!":
        this.nextChar();
        return new Tok(12 /* tok_print */, this.meta.line);
      case "?":
        this.nextChar();
        return new Tok(11 /* tok_read */, this.meta.line);
      case "#":
        this.nextChar();
        return new Tok(13 /* tok_nq */, this.meta.line);
      case ".":
        this.nextChar();
        return new Tok(29 /* tok_dot */, this.meta.line);
      case ",":
        this.nextChar();
        return new Tok(7 /* tok_comma */, this.meta.line);
      case "*":
        this.nextChar();
        return new Tok(25 /* tok_mul */, this.meta.line);
      case "/":
        this.nextChar();
        return new Tok(26 /* tok_div */, this.meta.line);
    }
    if (ch === ":") {
      this.nextChar();
      if (this.peekChar() === "=") {
        this.nextChar();
        return new Tok(6 /* tok_assign */, this.meta.line);
      }
      throw new Error(`Unexpected ':' at line ${this.meta.line}`);
    }
    if (ch === "=") {
      this.nextChar();
      return new Tok(5 /* tok_eq */, this.meta.line);
    }
    if (ch === "<") {
      this.nextChar();
      if (this.peekChar() === "=") {
        this.nextChar();
        return new Tok(24 /* tok_lte */, this.meta.line);
      }
      return new Tok(21 /* tok_lt */, this.meta.line);
    }
    if (ch === ">") {
      this.nextChar();
      if (this.peekChar() === "=") {
        this.nextChar();
        return new Tok(23 /* tok_gte */, this.meta.line);
      }
      return new Tok(22 /* tok_gt */, this.meta.line);
    }
    throw new Error(`Unknown token '${ch}' at line ${this.meta.line}`);
  }
  process() {
    const container = [];
    let token = this.nextTok();
    while (token.variant != 0 /* tok_eof */) {
      container.push(token);
      token = this.nextTok();
    }
    return container;
  }
}

// src/parser/AstElement.ts
class AstElement {
  displayName = this.constructor.name;
  meta;
  constructor() {}
  toString() {
    return `${this.constructor.name}(${JSON.stringify(this)})`;
  }
  accept(visitor) {
    return visitor[`visit${this.displayName}`]?.(this);
  }
  as() {
    return this;
  }
  equal(name) {
    return this.displayName === name;
  }
  withMeta(meta) {
    this.meta = meta;
    return this;
  }
}

// src/parser/decl.ts
class DeclAst extends AstElement {
}

class VariableDeclAst extends DeclAst {
  name;
  constructor(name) {
    super();
    this.name = name;
  }
}

class ConstDeclAst extends DeclAst {
  name;
  value;
  constructor(name, value) {
    super();
    this.name = name;
    this.value = value;
  }
}

class ProgramDeclAst extends DeclAst {
  consts;
  variables;
  procedures;
  statement;
  constructor(consts, variables, procedures, statement) {
    super();
    this.consts = consts;
    this.variables = variables;
    this.procedures = procedures;
    this.statement = statement;
  }
}

class ProcedureDeclAst extends ProgramDeclAst {
  name;
  constructor(name, consts, variables, procedures, statement) {
    super(consts, variables, procedures, statement);
    this.name = name;
  }
}

// src/parser/expr.ts
class ExprAst extends AstElement {
}

class NumberExprAst extends ExprAst {
  val;
  constructor(val) {
    super();
    this.val = val;
  }
}

class DeclProcExpr extends ExprAst {
  name;
  constructor(name) {
    super();
    this.name = name;
  }
}

class DeclRefExpr extends ExprAst {
  name;
  constructor(name) {
    super();
    this.name = name;
  }
}

class UnaryExprAst extends ExprAst {
  operation;
  expression;
  constructor(operation, value) {
    super();
    this.operation = operation;
    this.expression = value;
  }
}

class BinaryExprAst extends ExprAst {
  operation;
  lhs;
  rhs;
  constructor(operation, lhs, rhs) {
    super();
    this.operation = operation;
    this.lhs = lhs;
    this.rhs = rhs;
  }
}

// src/parser/statement.ts
class StatementAst extends AstElement {
}

class BeginStatementAst extends StatementAst {
  statements;
  constructor(statements) {
    super();
    this.statements = statements;
  }
}

class PrintStatementAst extends StatementAst {
  ref;
  constructor(ref) {
    super();
    this.ref = ref;
  }
}

class ReadStatementAst extends StatementAst {
  ref;
  constructor(ref) {
    super();
    this.ref = ref;
  }
}

class CallStatementAst extends StatementAst {
  ref;
  constructor(ref) {
    super();
    this.ref = ref;
  }
}

class AssignStatementAst extends StatementAst {
  lvalue;
  rvalue;
  constructor(lvalue, rvalue) {
    super();
    this.lvalue = lvalue;
    this.rvalue = rvalue;
  }
}

class IfStatementAst extends StatementAst {
  condition;
  statement;
  constructor(condition, statement) {
    super();
    this.condition = condition;
    this.statement = statement;
  }
}

class WhileStatementAst extends StatementAst {
  condition;
  statement;
  constructor(condition, statement) {
    super();
    this.condition = condition;
    this.statement = statement;
  }
}

// src/lexer/TokenError.ts
class TokenError extends Error {
  received;
  expected;
  line;
  constructor(received, expected, line = 0) {
    super(`Token mismatch: expected "${TOKEN_MAPPING[expected]}", got "${received.toString()}"`);
    this.name = "TokenError";
    this.received = received.toString();
    this.expected = TOKEN_MAPPING[expected];
    this.line = line || received.line;
    if (Error.captureStackTrace) {
      Error.captureStackTrace(this, TokenError);
    }
  }
  pretty() {
    return `Line ${this.line}: ${this.expected} missing`;
  }
}

// src/parser/parser.ts
class Parser {
  tokens;
  cursor;
  length;
  symbolTable = {};
  constructor(tokens) {
    this.tokens = tokens;
    this.cursor = 0;
    this.length = tokens.length;
  }
  get current() {
    const item = this.tokens[this.cursor];
    return item;
  }
  get iterable() {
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
  advanceIf(token) {
    if (this.tokens[this.cursor].variant === token) {
      this.cursor++;
    }
  }
  viewNext() {
    return this.tokens[this.cursor + 1];
  }
  consume(token, line = 0) {
    const _tock = this.tokens[this.cursor];
    if (_tock.variant === token) {
      this.cursor++;
      return _tock;
    }
    throw new TokenError(this.tokens[this.cursor], token, line);
  }
  _readConst() {
    Logger.enter("_readConst");
    const ident = this.consume(2 /* tok_ident */).ident;
    this.consume(5 /* tok_eq */);
    const value = this.consume(1 /* tok_literal */).value;
    Logger.exit();
    return new ConstDeclAst(ident, value);
  }
  readConstants() {
    Logger.enter("readConstants");
    Logger.debug(this.current.toString());
    if (!this.current.is(3 /* tok_const */)) {
      Logger.debug("<empty>");
      Logger.exit();
      return [];
    }
    const constants = [];
    this.consume(3 /* tok_const */);
    while (this.current.variant !== 8 /* tok_semicolon */) {
      const constant = this._readConst();
      constants.push(constant);
      this.advanceIf(7 /* tok_comma */);
    }
    this.consume(8 /* tok_semicolon */);
    Logger.exit();
    return constants;
  }
  readVariables() {
    Logger.enter("readVariables");
    Logger.debug(this.current.toString());
    if (!this.current.is(4 /* tok_var */)) {
      Logger.debug("<empty>");
      Logger.exit();
      return [];
    }
    const constants = [];
    this.consume(4 /* tok_var */);
    while (this.current.variant !== 8 /* tok_semicolon */) {
      const constant = this._readVariable();
      constants.push(constant);
      this.advanceIf(7 /* tok_comma */);
    }
    this.consume(8 /* tok_semicolon */);
    return constants;
  }
  _readVariable() {
    const ident = this.consume(2 /* tok_ident */);
    return new VariableDeclAst(ident.ident).withMeta({
      token: ident,
      line: ident.line
    });
  }
  readProcedures() {
    const procedures = [];
    while (this.current.is(9 /* tok_procedure */)) {
      procedures.push(this._readProcedure());
    }
    return procedures;
  }
  _readProcedure() {
    this.consume(9 /* tok_procedure */);
    const name = this.consume(2 /* tok_ident */);
    if (this.symbolTable[`procedure_${name.ident}`]) {
      throw new ParserError(`Line ${name.line}: procedure already defined`);
    }
    this.symbolTable[`procedure_${name.ident}`] = true;
    this.consume(8 /* tok_semicolon */, name.line);
    const constants = this.readConstants();
    const variables = this.readVariables();
    const procedures = this.readProcedures();
    const body = this._readStatement();
    this.advanceIf(8 /* tok_semicolon */);
    return new ProcedureDeclAst(name.ident, constants, variables, procedures, body).withMeta({ token: name, line: name.line });
  }
  _readExpr() {
    Logger.enter("_readExpr");
    Logger.debug(this.current.toString());
    let unary = null;
    if (this.current.is(27 /* tok_plus */) || this.current.is(28 /* tok_minus */)) {
      const op = this.current.variant;
      this.advance();
      const expr = this._readTerm();
      unary = new UnaryExprAst(op, expr);
    }
    let lhs = unary ?? this._readTerm();
    while (this.current.is(27 /* tok_plus */) || this.current.is(28 /* tok_minus */)) {
      const op = this.current.variant;
      this.advance();
      const rhs = this._readTerm();
      lhs = new BinaryExprAst(op, lhs, rhs);
    }
    Logger.exit();
    return lhs;
  }
  _readTerm() {
    Logger.enter("_readTerm");
    Logger.debug(">", this.current.toString());
    let node = this._readFactor();
    while (this.current.is(25 /* tok_mul */) || this.current.is(26 /* tok_div */)) {
      const op = this.current.variant;
      this.advance();
      const rhs = this._readFactor();
      node = new BinaryExprAst(op, node, rhs);
    }
    Logger.exit();
    return node;
  }
  _readFactor() {
    Logger.enter("_readFactor");
    if (this.current.is(2 /* tok_ident */)) {
      const item = this.current;
      Logger.debug(this.current.toString());
      this.advance();
      Logger.exit();
      return new DeclRefExpr(item.ident).withMeta({
        line: item.line,
        token: item
      });
    }
    if (this.current.is(1 /* tok_literal */)) {
      const item = this.current;
      this.advance();
      Logger.exit();
      return new NumberExprAst(item.value).withMeta({
        line: item.line,
        token: item
      });
    }
    if (this.current.is(30 /* tok_lparen */)) {
      this.consume(30 /* tok_lparen */);
      const expr = this._readExpr();
      Logger.debug(expr.toString());
      this.consume(31 /* tok_rparen */);
      Logger.exit();
      return expr;
    }
    Logger.exit();
    throw new ParserError(`Line ${this.current.line}: Invalid expr`);
  }
  _readAssign() {
    Logger.enter("_readAssign");
    Logger.debug(this.current.toString());
    const token = this.consume(2 /* tok_ident */);
    const { ident, line } = token;
    Logger.debug(this.current.toString());
    this.consume(6 /* tok_assign */);
    const expr = this._readExpr();
    const res = new AssignStatementAst(new DeclRefExpr(ident).withMeta({ line, token }), expr);
    Logger.debug(this.current.toString());
    Logger.debug(res.toString());
    Logger.exit();
    return res;
  }
  _readCall() {
    Logger.enter("_readCall");
    this.consume(10 /* tok_call */);
    const res = this.consume(2 /* tok_ident */);
    Logger.exit();
    return new CallStatementAst(new DeclProcExpr(res.ident).withMeta({ token: res, line: res.line }));
  }
  _readRead() {
    Logger.enter("_readRead");
    this.consume(11 /* tok_read */);
    const res = this.consume(2 /* tok_ident */);
    Logger.exit();
    return new ReadStatementAst(new DeclRefExpr(res.ident).withMeta({ token: res, line: res.line }));
  }
  _readPrint() {
    Logger.enter("_readPrint");
    this.consume(12 /* tok_print */);
    const res = this._readExpr();
    const ast = new PrintStatementAst(res).withMeta({
      line: this.current.line
    });
    Logger.debug(ast.toString());
    Logger.exit();
    return ast;
  }
  _readIf() {
    this.consume(16 /* tok_if */);
    const condition = this._readCondition();
    this.consume(18 /* tok_then */);
    const statement = this._readStatement();
    return new IfStatementAst(condition, statement);
  }
  _readWhile() {
    this.consume(17 /* tok_while */);
    const condition = this._readCondition();
    this.consume(19 /* tok_do */);
    const statement = this._readStatement();
    return new WhileStatementAst(condition, statement);
  }
  _readCondition() {
    Logger.enter("_readCondition");
    if (this.current.is(20 /* tok_odd */)) {
      Logger.exit();
      this.advance();
      const expr = this._readExpr();
      return new UnaryExprAst(20 /* tok_odd */, expr);
    }
    const left = this._readExpr();
    if (![
      5 /* tok_eq */,
      13 /* tok_nq */,
      24 /* tok_lte */,
      21 /* tok_lt */,
      22 /* tok_gt */,
      23 /* tok_gte */
    ].includes(this.current.variant)) {
      throw new ParserError(`invalid operator expected ${this.current}`);
    }
    const operator = this.current.variant;
    this.advance();
    const right = this._readExpr();
    return new BinaryExprAst(operator, left, right);
  }
  _readStatement() {
    Logger.enter("_readStatement");
    Logger.debug(this.current.tokString);
    switch (this.current.variant) {
      case 14 /* tok_begin */:
        return this._readStatementBegin();
      case 2 /* tok_ident */:
        return this._readAssign();
      case 10 /* tok_call */:
        return this._readCall();
      case 11 /* tok_read */:
        return this._readRead();
      case 12 /* tok_print */:
        return this._readPrint();
      case 16 /* tok_if */:
        return this._readIf();
      case 17 /* tok_while */:
        return this._readWhile();
      default:
        console.error(`CurrentError: ${this.current.toString()}`);
        return;
    }
  }
  _readStatementBegin() {
    const statement = new BeginStatementAst([]);
    Logger.enter("_readStatementBegin");
    if (this.current.is(14 /* tok_begin */)) {
      this.consume(14 /* tok_begin */);
      while (!this.current.is(15 /* tok_end */)) {
        const content = this._readStatement();
        statement.statements.push(content);
        const next = this.viewNext();
        if (this.current.is(8 /* tok_semicolon */) && !next.is(15 /* tok_end */)) {
          this.consume(8 /* tok_semicolon */);
        }
      }
      this.consume(15 /* tok_end */);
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
    const program = new ProgramDeclAst(constants, variables, procedures, statement);
    return program;
  }
}

// src/sast/semanticAnalyzer.ts
class SemanticVisitor {
  tokens;
  root;
  ctx;
  constructor(tokens, astRoot) {
    this.tokens = tokens;
    this.root = astRoot;
    this.ctx = new PlGlobalContext;
  }
  visitDeclAst = (node) => {};
  visitVariableDeclAst = (node) => {
    const variable = SymbolTableElement.builder().withNode(node).withScope(this.ctx.scope.get().name).withAddress(this.ctx.addrOffset).withLabel(node.name).withLevel(this.ctx.scope.get().level).withMeta({ mutable: true }).build();
    if (this.ctx.scope.hasSymbol(variable)) {
      const token = this.tokens.find((token2) => token2.ident === node.name);
      if (token) {
        throw new ParserError(`Line ${token.line}: var already defined`);
      }
    }
    this.ctx.scope.insertSymbol(variable);
  };
  visitConstDeclAst = (node) => {
    const constant = SymbolTableElement.builder().withNode(node).withScope(this.ctx.scope.get().name).withAddress(this.ctx.addrOffset).withLabel(node.name).withLevel(this.ctx.scope.get().level).withMeta({ mutable: true }).build();
    if (this.ctx.scope.hasSymbol(constant)) {
      const token = this.tokens.filter((token2) => token2.ident === node.name).at(-1);
      if (token) {
        throw new ParserError(`Line ${token.line}: const already defined`);
      }
    }
    this.ctx.scope.insertSymbol(constant);
  };
  visitProgramDeclAst = (node) => {
    node.consts.forEach((cst) => cst.accept(this));
    node.variables.forEach((vars) => vars.accept(this));
    node.procedures.forEach((item) => {
      this.visitProcedureDeclAst(item, false);
    });
    node.statement.accept(this);
  };
  visitProcedureDeclAst = (node, withOther = true) => {
    const procedure = SymbolTableElement.builder().withScope(this.ctx.scope.get().name).withLabel(node.name).withNode(node).withMeta({ type: "procedure" }).build();
    if (this.ctx.scope.hasSymbol(procedure)) {
      const token = this.tokens.find((x) => x.ident === procedure.label);
      if (token) {
        throw new ParserError(`Line ${token.line}: ${TOKEN_MAPPING[token.variant]} already defined`);
      }
    }
    this.ctx.scope.insertSymbol(procedure);
    this.ctx.scope.enter(node.name);
    node.consts.forEach((cst) => cst.accept(this));
    node.variables.forEach((vars) => vars.accept(this));
    node.statement.accept(this);
    this.ctx.scope.exit();
  };
  visitExprAst = (node) => {};
  visitNumberExprAst = (node) => {};
  visitDeclProcExpr = (node) => {};
  visitDeclRefExpr = (node) => {};
  visitUnaryExprAst = (node) => {
    node.expression.accept(this);
  };
  visitBinaryExprAst = (node) => {
    node.lhs.accept(this);
    node.rhs.accept(this);
  };
  visitRefExprAst = (node) => {};
  visitStatementAst = (node) => {};
  visitBeginStatementAst = (node) => {
    node.statements.forEach((stmt) => stmt.accept(this));
  };
  visitPrintStatementAst = (node) => {
    node.ref.accept(this);
  };
  visitReadStatementAst = (node) => {
    node.ref.accept(this);
  };
  visitCallStatementAst = (node) => {
    node.ref.accept(this);
  };
  visitAssignStatementAst = (node) => {
    const lvalue = node.lvalue;
    const variants = this.ctx.scope.table.findManyByLabel(lvalue.name).filter((x) => x.scope === this.ctx.scope.getCurrentScope());
    if (variants.length) {
      const item = variants.at(0);
      if (item && item.node.displayName.startsWith("Const")) {
        throw new ParserError(`Line ${node.lvalue.meta.token.line}: Invalid statement`);
      }
    }
    node.lvalue.accept(this);
    node.rvalue.accept(this);
  };
  visitIfStatementAst = (node) => {
    node.condition.accept(this);
    node.statement.accept(this);
  };
  visitWhileStatementAst = (node) => {
    node.condition.accept(this);
    node.statement.accept(this);
  };
}
function semanticAnalyzer(_ast, tokens) {
  const visitor = new SemanticVisitor(tokens, _ast);
  _ast.accept(visitor);
}

// src/compile.ts
function compile(source, expected = [], { compare, printIR } = { compare: false, printIR: true }) {
  const lexer = new Lexer(source);
  const tokens = lexer.process();
  const parser = new Parser(tokens);
  const result = parser.toAst();
  semanticAnalyzer(result, tokens);
  const codegenResult = new CodeGenVisitor;
  Logger.on();
  codegenResult.visit(result);
  if (compare)
    compareIR(codegenResult.getResult(), expected);
  const actual = codegenResult.getCleanResult();
  console.log(actual.join(`
`));
  return codegenResult;
}

// src/throwError.ts
function throwError(err) {
  const localErr = err;
  if (typeof localErr.pretty === "function") {
    console.log(localErr.pretty());
  } else {
    console.log(err);
  }
}

// src/index.ts
function main() {
  Logger.off();
  const N = parseInt(readline());
  const source = [];
  for (let i = 0;i < N; i++) {
    const LINES = readline();
    source.push(LINES);
  }
  const sourceCode = source.join(`
`);
  try {
    compile(sourceCode);
  } catch (err) {
    throwError(err);
  }
}
main();
