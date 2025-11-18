export class Instruction {
  static index = 0;

  static getID() {
    return ++this.index;
  }

  id: number;
  kind: string;
  address: number;
  label!: string;
  comment!: string;
  resolved: boolean = true;
  debug: boolean;
  level: number;
  constructor(address: number, kind: string, level: number = 0) {
    this.address = address;

    this.id = Instruction.getID();
    this.kind = kind;
    this.level = level;
  }
  withOnlyDebug() {
    this.debug = true;
    return this;
  }

  withComment(info: string) {
    this.comment = info;
    return this;
  }
  withAddress(addr: number) {
    this.address = addr;
    return this;
  }
  withLabel(label: string | number) {
    this.label = label.toString();
    return this;
  }
  withUnresolved() {
    this.resolved = false;

    return this;
  }

  public toString() {
    if (this.debug) {
      return `<${this.comment}>`;
    }
    return `${this.kind.toLowerCase()} ${this.level}, ${this.address}`;
  }

  public infoString() {
    if (this.debug) {
      return `<${this.comment}>`;
    }

    return `${this.kind.toLowerCase()} ${this.level}, ${this.address}\t\t\t;${
      this.comment || ""
    }`;
  }
}

export class IRFactory {
  static comment(value: string) {
    return new Instruction(0, "").withComment(value).withOnlyDebug();
  }
  // --- LIT ---
  // lit 0, a: pushes constant a onto the stack
  static lit(value: number) {
    return new Instruction(value, "lit");
  }

  // --- OPR ---
  // opr 0..14: executes operation
  static opr(operation: number) {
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

  // --- JMP ---
  static jmp(address: number) {
    return new Instruction(address, "jmp");
  }

  // --- JPC ---
  static jpc(address: number) {
    return new Instruction(address, "jpc");
  }

  // --- CAL ---
  static cal(levelsUp: number, address: number) {
    return new Instruction(address, "cal", levelsUp);
  }

  // --- INT ---
  static int(space: number) {
    // space includes base offset 3
    return new Instruction(space + 3, "int");
  }

  // --- LOD ---
  static lod(levelsUp: number, address: number) {
    return new Instruction(address, "lod", levelsUp);
  }

  // --- STO ---
  static sto(levelsUp: number, address: number) {
    return new Instruction(address, "sto", levelsUp);
  }
  static popStack = this.sto;

  static copyInStack = this.lod;
}
