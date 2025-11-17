import { Token, Tok } from "./token";

function isspace(x: string): boolean {
  return x === " " || x === "\t" || x === "\r";
}

function isnl(x: string): boolean {
  return x === "\n";
}

function isdigit(x: string): boolean {
  // Только арабские цифры 0–9
  return /^[0-9]$/.test(x);
}

function isalnum(x: string): boolean {
  // Буква или цифра
  return /^[A-Za-z0-9]$/.test(x);
}

function isalpha(ch: string) {
  return /[A-Za-z]/.test(ch);
}

export class Lexer {
  private _source: string[];
  private cursor = 0;
  private meta = { line: 1 };

  constructor(source: string) {
    this._source = [...source];
  }

  peekChar() {
    return this._source[this.cursor];
  }

  get isEof() {
    return this.cursor >= this._source.length;
  }

  nextChar() {
    const ch = this._source[this.cursor++];
    if (isnl(ch)) {
      this.meta.line++;
    }

    return ch;
  }

  skipWhiteSpace() {
    while (true) {
      const ch = this.peekChar();

      // пробелы и табы
      if (isspace(ch)) {
        this.nextChar();
        continue;
      }

      // новая строка
      if (isnl(ch)) {
        this.nextChar();
        continue;
      }

      break;
    }
  }

  // ключевые слова
  private keyword(ident: string): Token {
    switch (ident.toLowerCase()) {
      case "const":
        return Token.tok_const;
      case "var":
        return Token.tok_var;
      case "procedure":
        return Token.tok_procedure;
      case "call":
        return Token.tok_call;
      case "begin":
        return Token.tok_begin;
      case "end":
        return Token.tok_end;
      case "if":
        return Token.tok_if;
      case "then":
        return Token.tok_then;
      case "while":
        return Token.tok_while;
      case "do":
        return Token.tok_do;
      case "odd":
        return Token.tok_odd;
    }
    return Token.tok_ident;
  }

  nextTok(): Tok {
    this.skipWhiteSpace();

    const ch = this.peekChar();

    // EOF
    if (this.isEof || typeof ch === "undefined") {
      return new Tok(Token.tok_eof, this.meta.line);
    }

    // идентификатор или ключевое слово
    if (isalpha(ch)) {
      let ident = this.nextChar();
      while (isalnum(this.peekChar())) {
        ident += this.nextChar();
      }
      const t = new Tok(this.keyword(ident), this.meta.line);
      if (t.variant === Token.tok_ident) {
        t.ident = ident;
      }
      return t;
    }

    // число
    if (isdigit(ch)) {
      let num = this.nextChar();
      while (isdigit(this.peekChar())) {
        num += this.nextChar();
      }
      const t = new Tok(Token.tok_literal, this.meta.line);
      t.value = Number(num);
      return t;
    }

    // одиночные символы
    switch (ch) {
      case "+":
        this.nextChar();
        return new Tok(Token.tok_plus, this.meta.line);
      case "-":
        this.nextChar();
        return new Tok(Token.tok_minus, this.meta.line);
      case "(":
        this.nextChar();
        return new Tok(Token.tok_lparen, this.meta.line);
      case ")":
        this.nextChar();
        return new Tok(Token.tok_rparen, this.meta.line);
      case ";":
        this.nextChar();
        return new Tok(Token.tok_semicolon, this.meta.line);
      case "!": // print
        this.nextChar();
        return new Tok(Token.tok_print, this.meta.line);
      case "?": // read
        this.nextChar();
        return new Tok(Token.tok_read, this.meta.line);
      case "#":
        this.nextChar();
        return new Tok(Token.tok_nq, this.meta.line);
      case ".":
        this.nextChar();
        return new Tok(Token.tok_dot, this.meta.line);
      case ",":
        this.nextChar();
        return new Tok(Token.tok_comma, this.meta.line);

      case "*":
        this.nextChar();
        return new Tok(Token.tok_mul, this.meta.line);
      case "/":
        this.nextChar();
        return new Tok(Token.tok_div, this.meta.line);
    }

    // multi-char tokens
    if (ch === ":") {
      this.nextChar();
      if (this.peekChar() === "=") {
        this.nextChar();
        return new Tok(Token.tok_assign, this.meta.line);
      }
      throw new Error(`Unexpected ':' at line ${this.meta.line}`);
    }

    if (ch === "=") {
      this.nextChar();
      return new Tok(Token.tok_eq, this.meta.line);
    }

    if (ch === "<") {
      this.nextChar();
      if (this.peekChar() === "=") {
        this.nextChar();
        return new Tok(Token.tok_lte, this.meta.line);
      }
      return new Tok(Token.tok_lt, this.meta.line);
    }

    if (ch === ">") {
      this.nextChar();
      if (this.peekChar() === "=") {
        this.nextChar();
        return new Tok(Token.tok_gte, this.meta.line);
      }
      return new Tok(Token.tok_gt, this.meta.line);
    }

    // пришёл символ, который не знаем
    throw new Error(`Unknown token '${ch}' at line ${this.meta.line}`);
  }

  process(): Tok[] {
    const container = [];

    let token = this.nextTok();
    while (token.variant != Token.tok_eof) {
      container.push(token);
      token = this.nextTok();
    }
    return container;
  }
}
