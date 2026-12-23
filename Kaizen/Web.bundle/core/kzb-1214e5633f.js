/* ==== kzwater-settings ==== Every number for water, the bucket, tree drops and medals. Change them here and nowhere else. */
(function (root) {
  root.KZWATER = {
    water: { todo: 5, todosPerDay: 6, habit: 10, quit: 10, goal: 20, focus: 40, dayMax: 100 },
    bucket: 100,
    unit: 'ml',   // what water is measured in, everywhere it shows
    drop: { chance: 0.2, sureAfterMisses: 9, surprise: 0.03 },   // Dec 22 · the founder: 1 in 5 (was 35%, sure after 3)
    // each level: its share of drops (they add up to 100) and its trees. The key is the art folder.
    levels: [
      { id: 'common', name: 'Common', odds: 55, trees: ['oak', 'birch', 'frost', 'maple', 'obsidian'] },
      { id: 'uncommon', name: 'Uncommon', odds: 25, trees: ['emerald', 'golden', 'aurora', 'inferno'] },
      { id: 'rare', name: 'Rare', odds: 13, trees: ['cherry', 'midnight', 'phoenix'] },
      { id: 'epic', name: 'Epic', odds: 5, trees: ['celestial', 'jade'] },
      { id: 'legendary', name: 'Legendary', odds: 2, trees: ['voidbloom'] }
    ],
    trees: {
      oak: 'English Oak', birch: 'Silver Birch', frost: 'Norway Spruce', maple: 'Sugar Maple', obsidian: 'Copper Beech',
      emerald: 'Weeping Willow', golden: 'Ginkgo', aurora: 'Blue Atlas Cedar', inferno: 'Japanese Maple',
      cherry: 'Japanese Cherry', midnight: 'Jacaranda', phoenix: 'Flame Tree', celestial: 'Rainbow Eucalyptus', jade: 'Bodhi Tree', voidbloom: 'Bristlecone Pine'
    },
    firstTree: 'oak', focusDays: 66,
    fire: { lostAfterMisses: 2, repairEvery: 7, goalShowsAt: 2 },
    medals: [100, 500, 1000, 2500, 5000, 10000, 25000, 50000]
  };
})(typeof window !== 'undefined' ? window : globalThis);
