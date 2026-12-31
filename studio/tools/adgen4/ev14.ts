const third = (i: number, k: number, extra = 0) => LS(i) + ((LE(i) + extra - LS(i)) / 3) * k;
const EV: number[][] = [
  [LS(0) + 0.1, T.frustrating], [LS(1), B.person, B.almost], [T.started], [T.application], [T.conversation],
  [LS(5), third(5, 1), third(5, 2)], [LS(6) + 0.2, T.pattern], [LS(7), B.life], [LS(8), B.motivational, B.change8],
  [LS(9), T.one, B.figure, B.real], [B.speech, B.no2, B.advice], [LS(11), B.thinking, B.find, T.three], [T.ten],
  [LS(13), B.theres, B.help], [LS(14), B.none, LE(14)], [LS(15) + 0.1],
];
