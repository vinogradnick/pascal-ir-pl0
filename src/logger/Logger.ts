import { SimpleLogger } from "./SimpleLogger";

export class LoggerFactory {
  private static current: SimpleLogger = new SimpleLogger();

  static setLogger(logger: SimpleLogger) {
    this.current = logger;
  }

  static getLogger() {
    return this.current;
  }
}

export const Logger = {
  off() {
    LoggerFactory.getLogger().off();
  },
  on() {
    LoggerFactory.getLogger().on();
  },
  enter(ctx: string) {
    LoggerFactory.getLogger().enter(ctx);
  },
  exit() {
    LoggerFactory.getLogger().exit();
  },
  debug(...msg: string[]) {
    LoggerFactory.getLogger().debug(...msg);
  },
};
