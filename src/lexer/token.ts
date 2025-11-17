export enum Token {
  tok_eof,
  tok_literal,
  tok_ident,
  tok_const,
  tok_var,

  tok_eq, // =
  tok_assign, // :=
  tok_comma,
  tok_semicolon, // ;
  tok_procedure,
  tok_call, // call
  tok_read, //  ?
  tok_print, // !
  tok_nq, // #

  tok_begin,
  tok_end,
  tok_if,
  tok_while,
  tok_then,
  tok_do,
  tok_odd,
  tok_lt,
  tok_gt,
  tok_gte,
  tok_lte,
  tok_mul,
  tok_div,
  tok_plus,
  tok_minus,
  tok_dot,

  tok_lparen,
  tok_rparen,
}

export const TOKEN_MAPPING: Record<Token, string> = {
  [Token.tok_eof]: "eof",
  [Token.tok_literal]: "literal",
  [Token.tok_ident]: "ident",
  [Token.tok_const]: "const",
  [Token.tok_var]: "var",

  [Token.tok_eq]: "=",
  [Token.tok_assign]: ":=",
  [Token.tok_semicolon]: ";",

  [Token.tok_procedure]: "procedure",
  [Token.tok_call]: "call",
  [Token.tok_read]: "?",
  [Token.tok_print]: "!",
  [Token.tok_nq]: "#",

  [Token.tok_begin]: "begin",
  [Token.tok_end]: "end",
  [Token.tok_if]: "if",
  [Token.tok_while]: "while",
  [Token.tok_then]: "then",
  [Token.tok_do]: "do",
  [Token.tok_odd]: "odd",

  [Token.tok_lt]: "<",
  [Token.tok_gt]: ">",
  [Token.tok_gte]: ">=",
  [Token.tok_lte]: "<=",
  [Token.tok_plus]: "+",
  [Token.tok_mul]: "*",
  [Token.tok_div]: "/",
  [Token.tok_minus]: "-",
  [Token.tok_dot]: ".",
  [Token.tok_comma]: ",",
  [Token.tok_lparen]: "(",
  [Token.tok_rparen]: ")",
};

export class Tok {
  variant: Token;
  ident?: string;
  value?: number;
  line: number;

  constructor(variant: Token, line = 0) {
    this.variant = variant;
    this.line = line;
  }

  includes(...tokens: Token[]) {
    return tokens.includes(this.variant);
  }

  is(token: Token) {
    return this.variant === token;
  }

  get tokString(): string {
    if (this.variant === Token.tok_ident) return `ident(${this.ident})`;
    if (this.variant === Token.tok_literal) return `number(${this.value})`;
    return TOKEN_MAPPING[this.variant];
  }

  toString() {
    const lines: string[] = [`token=[${this.tokString}]`];
    Object.entries(this).forEach(([_, value]) => {
      if (typeof value === "undefined" || typeof value === "function") {
        return;
      }
    });

    return `Tok(${lines.join(",")})`;
  }
}
