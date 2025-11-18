import { Tok, TOKEN_MAPPING, Token } from "./token";

export class TokenError extends Error {
  received: string;
  expected: string;
  line: number;

  constructor(received: Tok, expected: Token, line: number = 0) {
    super(
      `Token mismatch: expected "${
        TOKEN_MAPPING[expected]
      }", got "${received.toString()}"`
    );
    this.name = "TokenError";
    this.received = received.toString();
    this.expected = TOKEN_MAPPING[expected];

    this.line = line || received.line;

    if (Error.captureStackTrace) {
      Error.captureStackTrace(this, TokenError);
    }
  }
  pretty() {
    return `Line ${this.line}: ${this.expected} missing`;
  }
}
