import type { AstElement } from "../parser/AstElement";
import { StatementAst } from "../parser/statement";
import { PlGlobalContext } from "./context";
import { Indexer } from "./Indexer";
import { SymbolStatement } from "./SymbolStatement";
import type { SymbolTableElement } from "./SymbolTableElement";

export class Scope {
  label: number;
  name: string;
  parent: Scope;
  id: number;
  level: number;

  constructor(params) {
    Object.assign(this, params);
  }
}

export class SymbolTable {
  private elements: SymbolTableElement[] = [];

  set(value: SymbolTableElement) {
    const idx = this.elements.findIndex((x) => x.equals(value));
    if (idx >= 0) this.elements[idx] = value;
    else this.elements.push(value);
    return value;
  }

  has(value: SymbolTableElement) {
    return this.elements.some((x) => x.equals(value));
  }

  get(value: SymbolTableElement) {
    return this.elements.find((x) => x.equals(value));
  }

  getByLabel(label: string) {
    return this.elements.find((x) => x.label === label);
  }

  findManyByLabel(label: string) {
    return this.elements.filter((x) => x.label === label);
  }
  findManyByScopeLabel({ label, scope }: { label: string; scope: string }) {
    return this.elements.filter((x) => x.label === label && x.scope === scope);
  }
}

export class ScopeManager {
  ctx: PlGlobalContext;
  constructor(context: PlGlobalContext) {
    this.ctx = context;
  }

  table: SymbolTable = new SymbolTable();
  // Стек областей: каждая область хранит имя и необязательный родитель
  private scopeStack: Scope[] = [
    new Scope({ name: "global", label: 0, id: Indexer.getID(), level: 0 }),
  ];

  // Общая таблица символов: name → SymbolStatement
  scopeTable: Map<string, SymbolStatement> = new Map();

  /** Получить текущую область */
  get() {
    return this.scopeStack[this.scopeStack.length - 1];
  }

  getCurrentScope() {
    return this.scopeStack[this.scopeStack.length - 1].name;
  }

  /** Вход в новую область */
  enter(scope: string, label = 0) {
    const parent = this.get();
    this.scopeStack.push(
      new Scope({
        name: scope,
        parent,
        label,
        id: Indexer.getID(),
        level: parent.level + 1,
      })
    );
  }

  /** Выход из текущей области */
  exit() {
    if (this.scopeStack.length > 1) {
      this.scopeStack.pop();
    } else {
      console.warn("Невозможно выйти из глобальной области");
    }
  }

  /** Сброс к глобальной области */
  reset() {
    this.scopeStack = [
      new Scope({ name: "global", label: 0, id: Indexer.getID(), level: 0 }),
    ];
    this.scopeTable.clear();
  }

  /** Создаёт и регистрирует символ/метку для AST узла */
  mark(node: StatementAst): SymbolStatement {
    const id = Indexer.getID();
    const name = `${id}_${node.displayName}_${this.getCurrentScope()}`; // уникальное имя с учетом области

    const statement = new SymbolStatement(id, name, this.ctx.irState.size);
    this.scopeTable.set(name, statement);

    return statement;
  }

  hasSymbol(value: SymbolTableElement) {
    return this.table.has(value);
  }
  insertSymbol(value: SymbolTableElement) {
    this.table.set(value);
  }

  getByScopeLabel(label: string, scope: string) {
    return this.table.findManyByScopeLabel({ label, scope });
  }

  findSymbolSeq(node: { name: string } | AstElement | SymbolTableElement) {
    if ("name" in node) {
      let [item] = this.getByScopeLabel(node.name, this.ctx.scope.get().name);

      if (!item) {
        item = this.getSymbol(node);
      }
      return item;
    }
  }

  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  getSymbol(node: { name: string } | AstElement | SymbolTableElement) {
    if ("name" in node) {
      return this.table.getByLabel(node.name);
    }
    if ("label" in node) {
      return this.table.get(node);
    }
  }
  getUpper(variable: SymbolTableElement) {
    return this.getUpperFromCurrent(this.get().name, variable.scope);
  }

  /** Возвращает "l" — сколько уровней поднять от текущей области до target */
  getUpperFromCurrent(
    currentScopeName: string,
    expectedScopeName: string
  ): number {
    const current = this.scopeStack.find((s) => s.name === currentScopeName);
    if (!current)
      throw new Error(`Current scope ${currentScopeName} not found`);

    const target = this.scopeStack.find((s) => s.name === expectedScopeName);
    if (!target)
      throw new Error(`Expected scope ${expectedScopeName} not found`);

    return current.level - target.level;
  }

  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  has(node: { name: string } | AstElement | SymbolTableElement) {
    return !!this.getSymbol(node);
  }
}
