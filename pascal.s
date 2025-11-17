1: jmp 0, 1                              ; DECLARE PROGRAM
2: int 0, 5                              ; DECLARE_VARIABLES
3: lit 0, 2                              ; PUSH STACK VALUE <Literal>[2]
4: sto 0, 4                              ; OP:ASSIGN
<3_WhileStatementAst_global > Label:4>
5: lod 0, 4                              ; LOD VAR[COUNT]
6: lit 0, 0                              ; PUSH STACK VALUE <Literal>[0]
7: opr 0, 8                              ; OP: NOT_EQUAL
8: jpc 0, 33
9: lod 0, 4                              ; LOD VAR[COUNT]
10: lit 0, 1                             ; PUSH STACK VALUE <Literal>[1]
11: opr 0, 3                             ; OP: SUBTRACT
12: sto 0, 4                             ; OP:ASSIGN
13: opr 0, 14                            ; OP:READ
14: sto 0, 3
<4_IfStatementAst_global > Label:14>
15: lod 0, 3                             ; LOD VAR[INPUT]
16: lit 0, 10                            ; PUSH STACK VALUE <Literal>[10]
17: opr 0, 9                             ; OP: LESS_THAN
18: jpc 0, 25
<5_WhileStatementAst_global > Label:18>
19: lod 0, 3                             ; LOD VAR[INPUT]
20: lit 0, 10                            ; PUSH STACK VALUE <Literal>[10]
21: opr 0, 9                             ; OP: LESS_THAN
22: jpc 0, 25
<print>
23: lod 0, 3                             ; LOD VAR[INPUT]
24: opr 0, 13
<@Exit Label:25>
25: jmp 0, 18
<@IF_Exit> Label:26>
<6_IfStatementAst_global > Label:25>
26: lod 0, 3                             ; LOD VAR[INPUT]
27: lit 0, 10                            ; PUSH STACK VALUE <Literal>[10]
28: opr 0, 10                            ; OP: GREATER_OR_EQUAL
29: jpc 0, 32
<print>
30: lit 0, 1                             ; PUSH STACK VALUE <Literal>[1]
31: opr 0, 1
32: opr 0, 13
<@IF_Exit> Label:33>
<@Exit Label:33>
33: jmp 0, 4
34: opr 0, 0