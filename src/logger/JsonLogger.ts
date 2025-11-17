export type LogNode = {
  ctx: string;
  logs: string[];
  children: LogNode[];
};

export class JsonLogger {
  static root: LogNode = { ctx: 'root', logs: [], children: [] };
  static stack: LogNode[] = [JsonLogger.root];

  static enter(ctx: string) {
    const node: LogNode = { ctx, logs: [], children: [] };

    const parent = this.stack[this.stack.length - 1];
    parent.children.push(node);

    this.stack.push(node);
  }

  static exit() {
    if (this.stack.length > 1) {
      this.stack.pop();
    }
  }

  static debug(...msg: string[]) {
    const node = this.stack[this.stack.length - 1];
    node.logs.push(msg.join(' '));
  }

  static getJSON() {
    return this.root.children; // без "root"
  }

  static reset() {
    this.root = { ctx: 'root', logs: [], children: [] };
    this.stack = [this.root];
  }
}
