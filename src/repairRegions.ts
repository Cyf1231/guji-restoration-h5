/** Source-image coordinates in the unchanged 1445 × 1089 damaged photograph.
 * Each source registration is a translation only: no independent X/Y stretching.
 * Mask seams follow blank gutters and holes, never split individual characters.
 */
export const repairRegions = [
  {
    id: 'dust', dx: 20, dy: 9,
    path: 'M 108 87 Q 114 68 140 64 L 191 58 L 285 53 L 326 81 L 320 161 L 169 161 L 163 285 L 160 409 Q 135 448 89 429 L 97 247 Z',
    holes: [],
  },
  {
    id: 'wormholes', dx: 8, dy: 11,
    path: 'M 93 382 Q 125 357 157 371 L 170 488 L 164 637 L 183 721 L 158 758 L 149 912 L 145 1065 L 65 1063 Q 78 731 93 382 Z',
    holes: [
      [313,130,12,11], [295,499,13,12], [262,614,19,19],
      [283,678,8,8], [313,700,7,7], [287,796,13,13],
      [224,984,14,14], [254,1009,8,8], [268,1035,8,9],
      [289,1072,10,9], [653,699,10,10],
    ],
  },
  {
    id: 'fold', dx: -9, dy: 3,
    path: 'M 728 71 L 745 68 L 750 294 L 748 398 L 777 432 L 783 601 L 781 787 L 782 946 L 785 1086 L 731 1086 L 725 896 L 723 738 L 726 516 L 721 326 Z',
    holes: [[767,750,10,12], [767,838,8,9], [768,931,8,10], [800,993,9,10]],
  },
  {
    id: 'binding', dx: -5, dy: 0,
    path: 'M 1320 54 L 1350 50 L 1390 83 L 1402 306 L 1391 482 L 1410 663 L 1395 843 L 1414 1085 L 1318 1085 L 1314 931 L 1317 744 L 1306 553 L 1310 353 Z',
    holes: [],
  },
] as const;
