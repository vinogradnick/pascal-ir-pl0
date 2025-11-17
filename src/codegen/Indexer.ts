export class Indexer {
  static index = 0;

  static getID() {
    this.index++;
    return this.index;
  }
}
