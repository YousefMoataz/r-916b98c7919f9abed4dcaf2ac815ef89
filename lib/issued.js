// A paper given out on a piece whose owner is given up: the piece keeps its paper, but it belongs to nobody.

const isPiece = (piece) =>
  piece !== null && typeof piece === 'object' && !Array.isArray(piece);

const isFilled = (value) =>
  (typeof value === 'number' && Number.isFinite(value)) ||
  (typeof value === 'string' && value.trim() !== '');

const samePaper = (a, b) => isFilled(a) && isFilled(b) && String(a) === String(b);

export const giveUpOwner = (piece) => {
  if (!isPiece(piece)) return;
  if (!isFilled(piece.paper)) {
    delete piece.issuedPaper;
    delete piece.issuedToId;
    delete piece.issuedToName;
  } else {
    const paper = piece.paper;
    const hasId = isFilled(piece.ownerId);
    const hasName = isFilled(piece.ownerName);
    if (hasId || hasName) {
      piece.issuedPaper = paper;
      if (hasId) piece.issuedToId = piece.ownerId;
      else delete piece.issuedToId;
      if (hasName) piece.issuedToName = piece.ownerName;
      else delete piece.issuedToName;
    } else {
      if (!samePaper(piece.issuedPaper, paper)) {
        delete piece.issuedToId;
        delete piece.issuedToName;
      }
      piece.issuedPaper = paper;
    }
  }
  delete piece.ownerId;
  delete piece.ownerName;
  piece.asked = true;
};

export const takeBackOwner = (piece) => {
  if (!isPiece(piece)) return;
  if (!isFilled(piece.ownerId) && !isFilled(piece.ownerName) && isFilled(piece.issuedPaper)) {
    if (isFilled(piece.issuedToId)) piece.ownerId = piece.issuedToId;
    if (isFilled(piece.issuedToName)) piece.ownerName = piece.issuedToName;
  }
  delete piece.issuedPaper;
  delete piece.issuedToId;
  delete piece.issuedToName;
};

export const isIssued = (piece) => {
  if (!isPiece(piece)) return false;
  return (
    samePaper(piece.paper, piece.issuedPaper) &&
    !isFilled(piece.ownerId) &&
    !isFilled(piece.ownerName)
  );
};
