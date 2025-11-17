export class SimpleLogger {
  offset = 0;
  stack: string[] = [];
  enabled: boolean;

  indent(): string {
    return "  ".repeat(this.offset);
  }
  off() {
    this.enabled = false;
  }
  on() {
    this.enabled = true;
  }

  enter(ctx: string) {
    if (!this.enabled) {
      return;
    }
    this.stack.push(ctx);

    console.error(`${this.indent()}→ enter: ${ctx}`);
    // this.offset++;
  }

  exit() {
    if (!this.enabled) {
      return;
    }
    this.offset = Math.max(0, this.offset - 1);
    const ctx = this.stack.pop() ?? "unknown";
    console.error(`${this.indent()}← exit: ${ctx}`);
  }

  debug(...msg: string[]) {
    if (!this.enabled) {
      return;
    }
    console.error(`${this.indent()}•`, ...msg);
  }
}
