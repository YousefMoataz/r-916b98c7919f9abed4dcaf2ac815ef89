import test from 'node:test';
import assert from 'node:assert/strict';
import { giveUpOwner, takeBackOwner, isIssued } from '../lib/issued.js';

test('a piece with an owner and a paper of its own is not an issued one', () => {
  assert.equal(isIssued({ id: 'a', paper: 'D-1', ownerId: 'o1', ownerName: 'Owner One' }), false);
});

test('taking back what was never given up changes nothing', () => {
  const piece = { id: 'a', paper: 'D-1', ownerId: 'o1', price: 5 };
  assert.equal(takeBackOwner(piece), undefined);
  assert.deepEqual(piece, { id: 'a', paper: 'D-1', ownerId: 'o1', price: 5 });
});

test('odd data causes no error', () => {
  for (const v of [undefined, null, 'x', 5, []]) assert.deepEqual([giveUpOwner(v), takeBackOwner(v), isIssued(v)], [undefined, undefined, false]);
});
