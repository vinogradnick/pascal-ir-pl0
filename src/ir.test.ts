/* eslint-disable @typescript-eslint/no-explicit-any */
const cases: Record<string, any> = {};

cases.case_1 = `3
const k=5;
var i;
begin i := k; !i end.`;

cases.result_1 = `jmp 0, 1
int 0, 4
lit 0, 5
sto 0, 3
lod 0, 3
opr 0, 13
opr 0, 0`;

cases.case_2 = `15
VAR
    INPUT, COUNT;
BEGIN
 COUNT := +2;
 WHILE COUNT # 0 DO
 BEGIN
   COUNT := COUNT - 1;
   ? INPUT;
   IF INPUT < 10 THEN 
      WHILE INPUT < 10 DO
        ! INPUT;
   IF INPUT >= 10 THEN
     ! -1
  END
END.`;
cases.result_2 = `jmp 0, 1
int 0, 5
lit 0, 2
sto 0, 4
lod 0, 4
lit 0, 0
opr 0, 8
jpc 0, 33
lod 0, 4
lit 0, 1
opr 0, 3
sto 0, 4
opr 0, 14
sto 0, 3
lod 0, 3
lit 0, 10
opr 0, 9
jpc 0, 25
lod 0, 3
lit 0, 10
opr 0, 9
jpc 0, 25
lod 0, 3
opr 0, 13
jmp 0, 18
lod 0, 3
lit 0, 10
opr 0, 10
jpc 0, 32
lit 0, 1
opr 0, 1
opr 0, 13
jmp 0, 4
opr 0, 0`;

cases.case_3 = `33
const max = 100;
var arg, ret;

procedure isprime;
var i;
begin
	ret := 1;
	i := 2;
	while i < arg do
	begin
		if arg / i * i = arg then
		begin
			ret := 0;
			i := arg
		end;
		i := i + 1
	end
end;

procedure primes;
begin
	? arg;
	while arg < max do
	begin
		call isprime;
		if ret = 1 then !arg;
		arg := arg + 1
	end
end;

begin
	call primes
end.`;
cases.result_3 = `jmp 0, 50
jmp 0, 2
int 0, 4
lit 0, 1
sto 1, 4
lit 0, 2
sto 0, 3
lod 0, 3
lod 1, 3
opr 0, 9
jpc 0, 28
lod 1, 3
lod 0, 3
opr 0, 5
lod 0, 3
opr 0, 4
lod 1, 3
opr 0, 7
jpc 0, 23
lit 0, 0
sto 1, 4
lod 1, 3
sto 0, 3
lod 0, 3
lit 0, 1
opr 0, 2
sto 0, 3
jmp 0, 7
opr 0, 0
jmp 0, 30
int 0, 3
opr 0, 14
sto 1, 3
lod 1, 3
lit 0, 100
opr 0, 9
jpc 0, 49
cal 1, 1
lod 1, 4
lit 0, 1
opr 0, 7
jpc 0, 44
lod 1, 3
opr 0, 13
lod 1, 3
lit 0, 1
opr 0, 2
sto 1, 3
jmp 0, 33
opr 0, 0
int 0, 5
cal 0, 29
opr 0, 0
`;
cases.case_4 = `3
begin
    i := 0
end.`;
cases.result_4 = `Line 2: Unknown var`;
cases.case_5 = `10
var i;

procedure sub
begin
    i := 0
end;

begin
    call sub
end.`;
cases.result_5 = `Line 3: ; missing
`;
cases.case_6 = `5
const k = 10;
var i;
begin
    i := ( 2 * k * -5 ) / 3
end.`;
cases.result_6 = `Line 4: Invalid expr`;

cases.case_7 = `5
var i;
begin
    ? i;
    if i < 10 !0
end.`;
cases.result_7 = `Line 4: then missing
`;
cases.case_8 = `17
var i;

procedure p;
var
    i;
begin
    i := 0
end;

procedure p;
begin
    i != 1
end;

begin
    call p
end.`;
cases.result_8 = `Line 10: procedure already defined
`;
cases.case_9 = `10
const 
    k890 = 10,
    k890 = 30;

var i;

begin
    WHILE i < k DO
        !i
end.`;
cases.result_9 = `Line 3: const already defined
`;
cases.case_10 = `11
var 
    i, i;

procedure sub;
begin
    i := 0
end

begin
    call sub
end.`;
cases.result_10 = `Line 2: var already defined
`;
cases.case_11 = `13
var i;

procedure sub;
const i = 2;
begin
  i := 7
end;

begin
    i := 0;
    call sub;
    ! i
end.`;
cases.result_11 = `Line 6: Invalid statement
`;
cases.case_12 = `9
var i, j;

begin
    ? i;
    j := i;
    if odd i then
        j := -i;
    ! j
end.`;
cases.result_12 = `jmp 0, 1
int 0, 5
opr 0, 14
sto 0, 3
lod 0, 3
sto 0, 4
lod 0, 3
opr 0, 6
jpc 0, 12
lod 0, 3
opr 0, 1
sto 0, 4
lod 0, 4
opr 0, 13
opr 0, 0`;
cases.case_13 = `28
const 
    k = 10,
    in = 100;
var 
    i;

    procedure sub;
    const 
        i = 5;
    var k;
        procedure in;
        const sub=4;
        var i;
        begin
            i := sub;
            ! i
        end;
    begin
        call in;
        k := i;
        ! k
    end;

begin
    i := k;
    call sub;
    ! i
end.`;
cases.result_13 = `jmp 0, 16
jmp 0, 9
jmp 0, 3
int 0, 4
lit 0, 4
sto 0, 3
lod 0, 3
opr 0, 13
opr 0, 0
int 0, 4
cal 0, 2
lit 0, 5
sto 0, 3
lod 0, 3
opr 0, 13
opr 0, 0
int 0, 4
lit 0, 10
sto 0, 3
cal 0, 1
lod 0, 3
opr 0, 13
opr 0, 0`;
cases.case_14 = `10
const k=5, l=8;

PROCEDURE run;
VAR I;
WHILE I <= k DO I := I - 1;

procedure print;
! ( k * l );

call print.`;
cases.result_14 = `jmp 0, 20
jmp 0, 2
int 0, 4
lod 0, 3
lit 0, 5
opr 0, 12
jpc 0, 12
lod 0, 3
lit 0, 1
opr 0, 3
sto 0, 3
jmp 0, 3
opr 0, 0
jmp 0, 14
int 0, 3
lit 0, 5
lit 0, 8
opr 0, 4
opr 0, 13
opr 0, 0
int 0, 3
cal 0, 13
opr 0, 0`;
cases.case_15 = `31
const I218=218;var i218;PROcedure other;begin i218:=-218 end; 
procedure subI218; BEGIN
    i218 := 2024;
    Call
    other;
    While 
        -i218 # 
        ( 
            5 
            +
            23
        )
    Do       
    i218 := I218 + i218;
    if i218=0 then
    i218 := 
    i218
    -
    1;
    While i218 = I218 dO
      if i218 > i218 THEN 
         WHILe i218 # 0 DO
           if i218 = I218 tHEn 
              i218 
              :=
              0
END;

begin
    CaLl subI218
end.`;
cases.result_15 = `jmp 0, 53
jmp 0, 2
int 0, 3
lit 0, 218
opr 0, 1
sto 1, 3
opr 0, 0
jmp 0, 8
int 0, 3
lit 0, 2024
sto 1, 3
cal 1, 1
lod 1, 3
opr 0, 1
lit 0, 5
lit 0, 23
opr 0, 2
opr 0, 8
jpc 0, 24
lit 0, 218
lod 1, 3
opr 0, 2
sto 1, 3
jmp 0, 12
lod 1, 3
lit 0, 0
opr 0, 7
jpc 0, 32
lod 1, 3
lit 0, 1
opr 0, 3
sto 1, 3
lod 1, 3
lit 0, 218
opr 0, 7
jpc 0, 52
lod 1, 3
lod 1, 3
opr 0, 11
jpc 0, 51
lod 1, 3
lit 0, 0
opr 0, 8
jpc 0, 51
lod 1, 3
lit 0, 218
opr 0, 7
jpc 0, 50
lit 0, 0
sto 1, 3
jmp 0, 40
jmp 0, 32
opr 0, 0
int 0, 4
cal 0, 7
opr 0, 0`;
cases.case_16 = `41
var i;

procedure f;
begin
    i := i + 1
end;

procedure g;
var j;

    procedure k;
    begin
        j := i;
        i := - 64 - j; 
        call f   
    end;

    procedure m;
    begin
        i := i - 1;
        call k
    end;

begin
    i := i + 2;
    call f;
    call m
end;

procedure h;
begin
    i := i + 3;
    call g
end;

begin
    ? i;
    call h;
    call g;
    ! i*2
end.`;
cases.result_16 = `jmp 0, 44
jmp 0, 2
int 0, 3
lod 1, 3
lit 0, 1
opr 0, 2
sto 1, 3
opr 0, 0
jmp 0, 28
jmp 0, 10
int 0, 3
lod 2, 3
sto 1, 3
lit 0, 64
opr 0, 1
lod 1, 3
opr 0, 3
sto 2, 3
cal 2, 1
opr 0, 0
jmp 0, 21
int 0, 3
lod 2, 3
lit 0, 1
opr 0, 3
sto 2, 3
cal 1, 9
opr 0, 0
int 0, 4
lod 1, 3
lit 0, 2
opr 0, 2
sto 1, 3
cal 1, 1
cal 0, 20
opr 0, 0
jmp 0, 37
int 0, 3
lod 1, 3
lit 0, 3
opr 0, 2
sto 1, 3
cal 1, 8
opr 0, 0
int 0, 4
opr 0, 14
sto 0, 3
cal 0, 36
cal 0, 8
lod 0, 3
lit 0, 2
opr 0, 4
opr 0, 13
opr 0, 0`;

const testCases = [];

for (let i = 1; i < 17; ++i) {
  testCases.push({
    name: `case_${i}`,
    input: cases[`case_${i}`],
    expected: cases[`result_${i}`],
  });
}

import { test, describe, expect } from "bun:test";
import { compile } from "./compile";
import { Logger } from "./logger/Logger";
import { validateIR } from "./compareIR";
import type { ParserError } from "./parser/ParserError";
import { Lexer } from "./lexer/lexer";
import fs from "fs";
import { TOKEN_MAPPING } from "./lexer/token";
let index = 0;
describe(() => {
  test.each(testCases)(
    "$name", // название теста берём из поля name
    ({ input, expected }: { input: string; expected: string }) => {
      Logger.off();
      const content = expected.split("\n").filter((x) => x.trim());

      const inputStr = input.split("\n").slice(1).join("\n");

      const lexer = new Lexer(inputStr);

      fs.writeFileSync(
        `tokens_${++index}.json`,
        JSON.stringify(
          lexer
            .process()
            .map((i) => ({ ...i, token: TOKEN_MAPPING[i.variant] })),
          null,
          2
        ),
        { encoding: "utf-8" }
      );

      try {
        const codegen = compile(inputStr, content, {
          compare: false,
          printIR: true,
        });
        validateIR(codegen.getResult(), content);
      } catch (err) {
        const localErr = err as ParserError;
        if (typeof localErr.pretty === "function") {
          //   console.log(localErr.pretty());
          expect(localErr.pretty()).toEqual(expected.trim());
        } else {
          expect(err).toBeUndefined();
        }
      }
    }
  );
});
