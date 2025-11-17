export class ParserError extends Error {
  pretty() {
    return this.message;
  }
}
