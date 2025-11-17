/* eslint-disable @typescript-eslint/no-explicit-any */
import type { AstElement } from "../parser/AstElement";
import type { Scope } from "./ScopeManager";

export class SymbolTableElement<T = AstElement> {
  scope: string;
  scopeRef: Scope;
  node: T;
  address: number;
  label: string;
  _meta: Record<string, any>;
  level: number;

  private constructor() {
    this.scope = "";
    this.node = null as any;
    this.address = 0;
    this.label = "";
    this._meta = {};
  }

  static builder<T>() {
    return new SymbolTableElement<T>();
  }

  withScope(scope: string) {
    this.scope = scope;
    return this;
  }

  withNode(node: T) {
    this.node = node;
    return this;
  }
  withLevel(lvl: number) {
    this.level = lvl;
    return this;
  }

  withAddress(addr: number) {
    this.address = addr;
    return this;
  }

  withLabel(label: string) {
    this.label = label;
    return this;
  }

  withMeta(meta: Record<string, any>) {
    this._meta = meta;
    return this;
  }

  withRef(meta: Scope) {
    this.scopeRef = meta;
    return this;
  }

  build() {
    return this;
  }

  getHashKey(): string {
    return `${this.scope}::${this.label}`;
  }

  getHashCode(): number {
    const s = `${this.scope}::${this.label}`;
    let h = 0;
    for (let i = 0; i < s.length; i++) {
      h = (h * 31 + s.charCodeAt(i)) | 0;
    }
    return h;
  }

  equals(other: SymbolTableElement): boolean {
    return this.scope === other.scope && this.label === other.label;
  }
}
