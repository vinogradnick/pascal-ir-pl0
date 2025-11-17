import { CommandManager } from "./CommandManager";
import { ScopeManager } from "./ScopeManager";

export class PlGlobalContext {
  public scope: ScopeManager;
  public irState: CommandManager = new CommandManager();

  addrOffset: number = 0;

  constructor() {
    this.scope = new ScopeManager(this);
  }
}
