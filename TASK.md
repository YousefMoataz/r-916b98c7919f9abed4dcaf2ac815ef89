# Task: a paper that belongs to no owner

Read `CONTRACT.md`. Write the three functions of `lib/issued.js` (as delivered they do nothing) and add tests in `test/issued.test.js`.

## The fault (reproduce it first)
A piece can have a paper and give up its owner. Its paper must stay on it, unchanged, and the piece must be known as one that belongs to nobody. Today nothing says so.
Write this first as a test: the first row of the table of `giveUpOwner`, then `isIssued` on the result is `true`. It must fail on the code as delivered.

## What it must do
"Filled" is a finite number, or a text that is not blank.
1. **`giveUpOwner(piece)`** changes the piece in place and returns nothing.
   - `paper` is never changed or deleted.
   - `paper` is filled and `ownerId` or `ownerName` is filled: `issuedPaper` becomes the value of `paper`, `issuedToId` that of `ownerId`, `issuedToName` that of `ownerName`. An owner field that is not filled: its `issuedTo` field is deleted.
   - `paper` is filled and neither owner field is: when `issuedPaper` is the same paper already, `issuedToId` and `issuedToName` stay as they are (giving up twice loses nothing); else both are deleted. Then `issuedPaper` becomes the value of `paper`.
   - `paper` is not filled: `issuedPaper`, `issuedToId` and `issuedToName` are deleted.
   - In every case `ownerId` and `ownerName` are then deleted and `asked` becomes `true`. No other field changes.
2. **`takeBackOwner(piece)`** changes the piece in place and returns nothing.
   - Neither `ownerId` nor `ownerName` is filled, and the piece is of a paper that was given up (`issuedPaper` is filled): a filled `issuedToId` becomes `ownerId`, a filled `issuedToName` becomes `ownerName`.
   - In every case `issuedPaper`, `issuedToId` and `issuedToName` are then deleted. No other field changes (`paper` and `asked` stay).
3. **`isIssued(piece)`** is `true` when all of this holds, else `false`; it changes nothing:
   - `paper` and `issuedPaper` are filled and the same paper: equal as text, exactly (`5` and `'5'` are the same, `'D'` and `'D '` are not);
   - neither `ownerId` nor `ownerName` is filled.
   So a copy of the piece that gets another paper, or an owner, is not an issued one, whatever is left in the `issued` fields.
4. **Odd data**: a piece that is `null`, missing, a text, a number or a list causes no error: the first two functions do nothing, `isIssued` is `false`. A field that holds an object, a list, `NaN` or `true` is not filled.

## Must stay as it is
- `test/current.test.js`, the names and place of the three exports. No imports in `lib/issued.js`; it runs in a browser too.
- The field names, exactly as in `CONTRACT.md` (they are replaced when the module is put in place). Do not name `TASK.md` or `CONTRACT.md` in the code.

## Success
- `npm test` passes, with your tests for each point above and every row of the tables in `CONTRACT.md`.
- Hidden tests check the same rules.

## Report
REPRODUCED or NOT-REPRODUCED, the test output before and after, the number of tests.
