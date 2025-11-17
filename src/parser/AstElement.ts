/* eslint-disable @typescript-eslint/no-explicit-any */
import type { AstVisitor } from "../codegen/types";

export class AstElement {
  displayName = this.constructor.name;
  meta: Record<string, any>;

  constructor() {}
  toString() {
    return `${this.constructor.name}(${JSON.stringify(this)})`;
  }

  accept(visitor: AstVisitor) {
    return (visitor as unknown as any)[`visit${this.displayName}`]?.(this);
  }
  as<T extends AstElement = AstElement>(): T {
    return this as unknown as T;
  }
  equal(name: string) {
    return this.displayName === name;
  }

  withMeta(meta: Record<string, any>) {
    this.meta = meta;
    return this;
  }
}
