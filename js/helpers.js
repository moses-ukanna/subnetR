/**
 * SubnetR — Random & Option Helpers
 */

const Helpers = {

  /** Random int in [min, max] inclusive */
  rand(min, max) {
    return Math.floor(Math.random() * (max - min + 1)) + min;
  },

  /** Pick random element from array */
  pick(arr) {
    return arr[Math.floor(Math.random() * arr.length)];
  },

  /** Fisher-Yates shuffle (new array) */
  shuffle(arr) {
    const a = [...arr];
    for (let i = a.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [a[i], a[j]] = [a[j], a[i]];
    }
    return a;
  },

  /** Random RFC 1918 private IP */
  randomPrivateIP() {
    const cls = this.pick(["A", "B", "C"]);
    if (cls === "A") return [10, this.rand(0, 255), this.rand(0, 255), this.rand(1, 254)];
    if (cls === "B") return [172, this.rand(16, 31), this.rand(0, 255), this.rand(1, 254)];
    return [192, 168, this.rand(0, 255), this.rand(1, 254)];
  },

  /**
   * Build 4 options from a correct answer + distractor generator.
   * Returns { options: string[], answer: number }
   */
  buildOptions(correct, genDistractor, count) {
    count = count || 4;
    const set = new Set([correct]);
    let attempts = 0;
    while (set.size < count && attempts < 60) {
      set.add(genDistractor());
      attempts++;
    }
    while (set.size < count) set.add(correct + "~" + set.size);
    const arr = this.shuffle([...set]);
    return { options: arr, answer: arr.indexOf(correct) };
  },

  /**
   * Build options from correct answer + pool of candidates.
   * Picks 3 distractors from pool.
   */
  buildOptionsFromPool(correct, pool) {
    const distractors = this.shuffle(pool.filter((p) => p !== correct)).slice(0, 3);
    const all = this.shuffle([correct, ...distractors]);
    return { options: all, answer: all.indexOf(correct) };
  },
};