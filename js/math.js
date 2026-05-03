/**
 * SubnetR — Subnet Math Utilities
 * Pure functions for all IPv4 subnet calculations.
 */

const SubnetMath = {

  /** CIDR prefix (0–32) → 4-element mask array e.g. [255,255,255,0] */
  prefixToMask(prefix) {
    const mask = [];
    for (let i = 0; i < 4; i++) {
      const bits = Math.min(8, Math.max(0, prefix - i * 8));
      mask.push(256 - Math.pow(2, 8 - bits));
    }
    return mask;
  },

  /** [a,b,c,d] → "a.b.c.d" */
  ipToString(octets) {
    return octets.join(".");
  },

  /** Prefix → dotted-decimal mask string */
  maskToString(prefix) {
    return this.ipToString(this.prefixToMask(prefix));
  },

  /** Bitwise AND — network address */
  getNetworkAddress(ip, mask) {
    return ip.map((o, i) => o & mask[i]);
  },

  /** Flip host bits to 1 — broadcast address */
  getBroadcastAddress(network, mask) {
    return network.map((o, i) => o | (255 - mask[i]));
  },

  /** 2^(32 - prefix) */
  totalHosts(prefix) {
    return Math.pow(2, 32 - prefix);
  },

  /** Usable hosts (total − 2, handles /31 & /32) */
  usableHosts(prefix) {
    if (prefix === 32) return 1;
    if (prefix === 31) return 2;
    return this.totalHosts(prefix) - 2;
  },

  /** Inverse mask */
  wildcardMask(mask) {
    return mask.map((o) => 255 - o);
  },

  /** Add block size to a network address, handling octet carry */
  nextSubnet(network, blockSize) {
    const next = [...network];
    let carry = blockSize;
    for (let i = 3; i >= 0; i--) {
      next[i] += carry;
      carry = Math.floor(next[i] / 256);
      next[i] %= 256;
    }
    return next;
  },

  /** Decimal (0–255) → 8-bit binary string */
  toBinary8(val) {
    return val.toString(2).padStart(8, "0");
  },

  /** Returns array of place-values where bits are 1 */
  bitPositionValues(binary) {
    return binary
      .split("")
      .map((b, i) => (b === "1" ? Math.pow(2, 7 - i) : null))
      .filter(Boolean);
  },
};