import type { AstElement } from '../parser/AstElement';
import * as decl from '../parser/decl';
import * as expr from '../parser/expr';
import * as stm from '../parser/statement';

type VisitorMethods<T> = {
  [K in keyof T as `visit${K & string}`]: (node: AstElement) => any;
};

export type AstVisitor = VisitorMethods<typeof decl> &
  VisitorMethods<typeof expr> &
  VisitorMethods<typeof stm>;
