import type { Instruction } from "./Instruction";

export class CommandManager extends Array<Instruction> {
  insertAt(index: number, item: Instruction): void {
    this.splice(index, 0, item);
  }

  get size() {
    return this.filter((x) => !x.debug).length;
  }

  pushCmd(cmd: Instruction) {
    this.push(cmd);
    return this;
  }

  /** Обновляет инструкцию по id */
  update(id: number, data: Partial<Instruction>) {
    const inst = this.find((cmd) => cmd.id === id);
    if (!inst) {
      throw new Error(`Instruction with id ${id} not found`);
    }
    Object.assign(inst, data);
  }
}
