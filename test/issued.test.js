import test from 'node:test';
import assert from 'node:assert/strict';
import { giveUpOwner, takeBackOwner, isIssued } from '../lib/issued.js';

test('repro: giving up the owner keeps the paper and marks the piece as issued', () => {
  const piece = { id: 'a', ownerId: 'o1', ownerName: 'Owner One', paper: 'D-1', price: 50 };
  giveUpOwner(piece);
  assert.deepEqual(piece, {
    id: 'a',
    paper: 'D-1',
    issuedPaper: 'D-1',
    issuedToId: 'o1',
    issuedToName: 'Owner One',
    asked: true,
    price: 50,
  });
  assert.equal(isIssued(piece), true);
});

test('giveUpOwner: table rows from the contract', () => {
  const cases = [
    [
      { id: 'a', ownerId: 'o1', ownerName: 'Owner One', paper: 'D-1', price: 50 },
      { id: 'a', paper: 'D-1', issuedPaper: 'D-1', issuedToId: 'o1', issuedToName: 'Owner One', asked: true, price: 50 },
    ],
    [
      { id: 'a', ownerId: 'o1', paper: 7 },
      { id: 'a', paper: 7, issuedPaper: 7, issuedToId: 'o1', asked: true },
    ],
    [
      { id: 'a', paper: 'D-1' },
      { id: 'a', paper: 'D-1', issuedPaper: 'D-1', asked: true },
    ],
    [
      { id: 'a', paper: 'D-1', issuedPaper: 'D-1', issuedToId: 'o1', asked: true },
      { id: 'a', paper: 'D-1', issuedPaper: 'D-1', issuedToId: 'o1', asked: true },
    ],
    [
      { id: 'a', paper: 'D-2', issuedPaper: 'D-1', issuedToId: 'o1' },
      { id: 'a', paper: 'D-2', issuedPaper: 'D-2', asked: true },
    ],
    [
      { id: 'a', ownerId: 'o1', paper: ' ' },
      { id: 'a', paper: ' ', asked: true },
    ],
  ];
  for (const [before, after] of cases) {
    const piece = structuredClone(before);
    assert.equal(giveUpOwner(piece), undefined);
    assert.deepEqual(piece, after);
  }
});

test('giveUpOwner: owner field that is not filled deletes its issuedTo field', () => {
  const piece = { id: 'a', ownerId: 'o1', paper: 7, issuedToName: 'Old', issuedToId: 'x' };
  giveUpOwner(piece);
  assert.deepEqual(piece, { id: 'a', paper: 7, issuedPaper: 7, issuedToId: 'o1', asked: true });

  const other = { id: 'a', ownerName: 'Owner Two', paper: 7, issuedToId: 'x' };
  giveUpOwner(other);
  assert.deepEqual(other, { id: 'a', paper: 7, issuedPaper: 7, issuedToName: 'Owner Two', asked: true });
});

test('giveUpOwner: giving up twice keeps the issued-to fields', () => {
  const piece = { id: 'a', ownerId: 'o1', ownerName: 'Owner One', paper: 'D-1' };
  giveUpOwner(piece);
  const once = structuredClone(piece);
  giveUpOwner(piece);
  assert.deepEqual(piece, once);
});

test('giveUpOwner: same paper as text keeps the issued-to fields', () => {
  const piece = { id: 'a', paper: 5, issuedPaper: '5', issuedToId: 'o1', issuedToName: 'Owner One' };
  giveUpOwner(piece);
  assert.deepEqual(piece, { id: 'a', paper: 5, issuedPaper: 5, issuedToId: 'o1', issuedToName: 'Owner One', asked: true });
});

test('giveUpOwner: another paper deletes both issued-to fields', () => {
  const piece = { id: 'a', paper: 'D-2', issuedPaper: 'D-1', issuedToId: 'o1', issuedToName: 'Owner One' };
  giveUpOwner(piece);
  assert.deepEqual(piece, { id: 'a', paper: 'D-2', issuedPaper: 'D-2', asked: true });
});

test('giveUpOwner: paper not filled deletes the issued fields', () => {
  for (const paper of ['', '   ', undefined, null, NaN, true, {}, []]) {
    const piece = {
      id: 'a',
      ...(paper === undefined ? {} : { paper }),
      issuedPaper: 'D-1',
      issuedToId: 'o1',
      issuedToName: 'Owner One',
      ownerId: 'o2',
      ownerName: 'Owner Two',
      asked: false,
    };
    giveUpOwner(piece);
    assert.equal('issuedPaper' in piece, false);
    assert.equal('issuedToId' in piece, false);
    assert.equal('issuedToName' in piece, false);
    assert.equal('ownerId' in piece, false);
    assert.equal('ownerName' in piece, false);
    assert.equal(piece.asked, true);
  }
});

test('giveUpOwner: other fields are left alone', () => {
  const piece = { id: 'a', paper: 'D-1', price: 0, tags: ['x'], extra: { y: 1 } };
  giveUpOwner(piece);
  assert.deepEqual(piece, { id: 'a', paper: 'D-1', issuedPaper: 'D-1', asked: true, price: 0, tags: ['x'], extra: { y: 1 } });
});

test('takeBackOwner: table rows from the contract', () => {
  const cases = [
    [
      { id: 'a', paper: 'D-1', issuedPaper: 'D-1', issuedToId: 'o1', issuedToName: 'Owner One', asked: true },
      { id: 'a', paper: 'D-1', ownerId: 'o1', ownerName: 'Owner One', asked: true },
    ],
    [
      { id: 'a', ownerId: 'o2', issuedPaper: 'D-1', issuedToId: 'o1' },
      { id: 'a', ownerId: 'o2' },
    ],
    [
      { id: 'a', issuedToId: 'o1' },
      { id: 'a' },
    ],
  ];
  for (const [before, after] of cases) {
    const piece = structuredClone(before);
    assert.equal(takeBackOwner(piece), undefined);
    assert.deepEqual(piece, after);
  }
});

test('takeBackOwner: needs issuedPaper to be filled for both owner fields', () => {
  const piece = { id: 'a', issuedPaper: 'D-1', issuedToId: 'o1', issuedToName: 'Owner One' };
  takeBackOwner(piece);
  assert.deepEqual(piece, { id: 'a', ownerId: 'o1', ownerName: 'Owner One' });

  const onlyName = { id: 'a', issuedPaper: 'D-1', issuedToName: 'Owner One' };
  takeBackOwner(onlyName);
  assert.deepEqual(onlyName, { id: 'a', ownerName: 'Owner One' });

  const noOwner = { id: 'a', ownerId: null, issuedPaper: 'D-1', issuedToId: 'o1' };
  takeBackOwner(noOwner);
  assert.deepEqual(noOwner, { id: 'a', ownerId: 'o1' });
});

test('takeBackOwner: an owner field that is filled stops the restore', () => {
  for (const owner of [{ ownerId: 'o2' }, { ownerName: 'Owner Two' }]) {
    const piece = { id: 'a', ...owner, paper: 'D-1', issuedPaper: 'D-1', issuedToId: 'o1', issuedToName: 'Owner One', asked: true };
    takeBackOwner(piece);
    assert.deepEqual(piece, { id: 'a', ...owner, paper: 'D-1', asked: true });
  }
});

test('takeBackOwner: unfilled issuedPaper deletes the issued fields only', () => {
  for (const issuedPaper of [undefined, '', ' ', null, NaN, true, {}, []]) {
    const piece = {
      id: 'a',
      ...(issuedPaper === undefined ? {} : { issuedPaper }),
      issuedToId: 'o1',
      issuedToName: 'Owner One',
    };
    takeBackOwner(piece);
    assert.equal('issuedPaper' in piece, false);
    assert.equal('issuedToId' in piece, false);
    assert.equal('issuedToName' in piece, false);
    assert.equal('ownerId' in piece, false);
    assert.equal('ownerName' in piece, false);
  }
});

test('isIssued: table rows from the contract', () => {
  const cases = [
    [{ paper: 'D-1', issuedPaper: 'D-1' }, true],
    [{ paper: 5, issuedPaper: '5', issuedToId: 'o1' }, true],
    [{ paper: 'D-1', issuedPaper: 'D-1', ownerId: 'o1' }, false],
    [{ paper: 'D-1', issuedPaper: 'D-1', ownerName: 'Owner One' }, false],
    [{ paper: 'D-2', issuedPaper: 'D-1' }, false],
    [{ issuedPaper: 'D-1' }, false],
    [{ paper: 'D-1' }, false],
    [{ paper: ' ', issuedPaper: ' ' }, false],
    [{ paper: 'D-1', issuedPaper: 'D-1 ' }, false],
  ];
  for (const [piece, expected] of cases) {
    assert.equal(isIssued(piece), expected, JSON.stringify(piece));
  }
});

test('isIssued: unchanged piece and odd field values', () => {
  const piece = { paper: 'D-1', issuedPaper: 'D-1', ask: 1 };
  const copy = structuredClone(piece);
  assert.equal(isIssued(piece), true);
  assert.deepEqual(piece, copy);

  for (const odd of [{}, [], NaN, true, false, null, ' ', '']) {
    assert.equal(isIssued({ paper: odd, issuedPaper: 'D-1' }), false);
    assert.equal(isIssued({ paper: 'D-1', issuedPaper: odd }), false);
    assert.equal(isIssued({ paper: 'D-1', issuedPaper: 'D-1', ownerId: odd }), true);
  }
});

test('all three functions ignore odd data', () => {
  for (const v of [undefined, null, 'x', 5, [], [1], true, NaN]) {
    assert.equal(giveUpOwner(v), undefined);
    assert.equal(takeBackOwner(v), undefined);
    assert.equal(isIssued(v), false);
  }
});
