# Contract

A piece is plain JSON data: `{ id, paper, ownerId, ownerName, asked, issuedPaper, issuedToId, issuedToName, ... }`. Any field may be missing or hold an odd value; fields that are not named here are left alone.

`paper` is the number of a paper that was given out. `issuedPaper` marks the paper as one that belongs to no owner; `issuedToId` and `issuedToName` only record to whom it was handed.

## `giveUpOwner(piece)`

| before | after |
|---|---|
| `{ id: 'a', ownerId: 'o1', ownerName: 'Owner One', paper: 'D-1', price: 50 }` | `{ id: 'a', paper: 'D-1', issuedPaper: 'D-1', issuedToId: 'o1', issuedToName: 'Owner One', asked: true, price: 50 }` |
| `{ id: 'a', ownerId: 'o1', paper: 7 }` | `{ id: 'a', paper: 7, issuedPaper: 7, issuedToId: 'o1', asked: true }` |
| `{ id: 'a', paper: 'D-1' }` | `{ id: 'a', paper: 'D-1', issuedPaper: 'D-1', asked: true }` |
| `{ id: 'a', paper: 'D-1', issuedPaper: 'D-1', issuedToId: 'o1', asked: true }` | unchanged |
| `{ id: 'a', paper: 'D-2', issuedPaper: 'D-1', issuedToId: 'o1' }` | `{ id: 'a', paper: 'D-2', issuedPaper: 'D-2', asked: true }` |
| `{ id: 'a', ownerId: 'o1', paper: ' ' }` | `{ id: 'a', paper: ' ', asked: true }` |

## `takeBackOwner(piece)`

| before | after |
|---|---|
| `{ id: 'a', paper: 'D-1', issuedPaper: 'D-1', issuedToId: 'o1', issuedToName: 'Owner One', asked: true }` | `{ id: 'a', paper: 'D-1', ownerId: 'o1', ownerName: 'Owner One', asked: true }` |
| `{ id: 'a', ownerId: 'o2', issuedPaper: 'D-1', issuedToId: 'o1' }` | `{ id: 'a', ownerId: 'o2' }` |
| `{ id: 'a', issuedToId: 'o1' }` | `{ id: 'a' }` |

## `isIssued(piece)`

| piece | result |
|---|---|
| `{ paper: 'D-1', issuedPaper: 'D-1' }` | `true` |
| `{ paper: 5, issuedPaper: '5', issuedToId: 'o1' }` | `true` |
| `{ paper: 'D-1', issuedPaper: 'D-1', ownerId: 'o1' }`, also with `ownerName` in place of `ownerId` | `false` |
| `{ paper: 'D-2', issuedPaper: 'D-1' }` | `false` |
| `{ issuedPaper: 'D-1' }`, `{ paper: 'D-1' }`, `{ paper: ' ', issuedPaper: ' ' }` | `false` |
