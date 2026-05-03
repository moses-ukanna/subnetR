/**
 * SubnetR — Question Generators v2
 *
 * EASY:   Single-step, one concept at a time. /24–/28 comfort zone.
 * MEDIUM: Multi-step calculations, cross-octet prefixes, requires combining concepts.
 * HARD:   Scenario-based, VLSM, supernetting, troubleshooting, tricky edge cases.
 *
 * Each generator function is tagged with its difficulty tier(s).
 */

var Generators = {

  easy: [],
  medium: [],
  hard: [],

  generate: function(diff) {
    diff = diff || "medium";
    var pool = this[diff];
    var q, attempts = 0;
    do {
      var fn = Helpers.pick(pool);
      q = fn();
      attempts++;
    } while ((!q || q.answer === -1 || q.options.length < 4) && attempts < 20);
    return q;
  },
};

var M = SubnetMath;
var H = Helpers;
var ip = function(o) { return M.ipToString(o); };


/* ═══════════════════════════════════════════════════
   EASY — Single concept, one step, /24–/28
   ═══════════════════════════════════════════════════ */

// Mask from CIDR
Generators.easy.push(function() {
  var p = H.pick([24,25,26,27,28]);
  var correct = M.maskToString(p);
  var pool = [24,25,26,27,28,29,30].filter(function(x){return x!==p;}).map(function(x){return M.maskToString(x);});
  var res = H.buildOptionsFromPool(correct, [correct].concat(pool));
  return { q: "What is the subnet mask for /" + p + "?", options: res.options, answer: res.answer,
    explain: "/" + p + " = " + p + " bits set to 1 → " + correct + ".",
    category: "Subnet Masks" };
});

// CIDR from mask
Generators.easy.push(function() {
  var p = H.pick([24,25,26,27,28]);
  var mask = M.maskToString(p);
  var near = [p-1,p+1,p-2,p+2].filter(function(x){return x>=24&&x<=30;});
  var res = H.buildOptionsFromPool("/"+p, ["/"+p].concat(near.map(function(x){return "/"+x;})));
  return { q: "What CIDR prefix equals " + mask + "?", options: res.options, answer: res.answer,
    explain: mask + " → count the 1-bits → /" + p + ".",
    category: "CIDR Notation" };
});

// Usable hosts (easy range)
Generators.easy.push(function() {
  var p = H.pick([24,25,26,27,28,29]);
  var c = M.usableHosts(p);
  var distractors = [M.totalHosts(p), c+2, c-2, c*2].filter(function(v){return v!==c&&v>0;});
  var opts = H.shuffle([String(c)].concat(H.shuffle(distractors).slice(0,3).map(String)));
  return { q: "How many usable hosts in a /" + p + "?", options: opts.slice(0,4), answer: opts.indexOf(String(c)),
    explain: "/" + p + " → " + (32-p) + " host bits → 2^" + (32-p) + " = " + M.totalHosts(p) + " − 2 = " + c + " usable.",
    category: "Host Counting" };
});

// Network address (4th octet only)
Generators.easy.push(function() {
  var p = H.pick([25,26,27,28]);
  var ipAddr = [192, 168, H.rand(0,255), H.rand(1,254)];
  var mask = M.prefixToMask(p);
  var net = M.getNetworkAddress(ipAddr, mask);
  var correct = ip(net);
  var bs = M.totalHosts(p);
  var dist = function() {
    var d = net.slice();
    d[3] = Math.max(0, Math.min(255, d[3] + H.pick([-bs, bs, Math.floor(bs/2), -Math.floor(bs/2)].filter(Boolean))));
    return ip(d);
  };
  var res = H.buildOptions(correct, dist);
  return { q: "What is the network address for " + ip(ipAddr) + "/" + p + "?", options: res.options, answer: res.answer,
    explain: "AND " + ip(ipAddr) + " with " + ip(mask) + " → " + correct + ". Block size = " + bs + ", so networks start at multiples of " + bs + " in the last octet.",
    category: "Network Address" };
});

// Broadcast address (4th octet only)
Generators.easy.push(function() {
  var p = H.pick([25,26,27,28]);
  var ipAddr = [192, 168, H.rand(0,255), H.rand(1,254)];
  var mask = M.prefixToMask(p);
  var net = M.getNetworkAddress(ipAddr, mask);
  var bc = M.getBroadcastAddress(net, mask);
  var correct = ip(bc);
  var dist = function() {
    var d = bc.slice();
    d[3] = Math.max(0, Math.min(255, d[3] + H.pick([-1,1,2,-2])));
    return ip(d);
  };
  var res = H.buildOptions(correct, dist);
  return { q: "What is the broadcast address for " + ip(ipAddr) + "/" + p + "?", options: res.options, answer: res.answer,
    explain: "Network: " + ip(net) + ". Broadcast = next network − 1 = " + correct + ".",
    category: "Broadcast Address" };
});

// First usable host
Generators.easy.push(function() {
  var p = H.pick([24,25,26,27,28]);
  var ipAddr = [10, H.rand(0,255), H.rand(0,255), H.rand(1,254)];
  var mask = M.prefixToMask(p);
  var net = M.getNetworkAddress(ipAddr, mask);
  var f = net.slice(); f[3] += 1;
  var correct = ip(f);
  var dist = function() { var d = net.slice(); d[3] += H.pick([0,2,3]); return ip(d); };
  var res = H.buildOptions(correct, dist);
  return { q: "First usable host in " + ip(ipAddr) + "/" + p + "?", options: res.options, answer: res.answer,
    explain: "Network = " + ip(net) + " (not usable). First host = network + 1 = " + correct + ".",
    category: "Host Range" };
});

// Last usable host
Generators.easy.push(function() {
  var p = H.pick([24,25,26,27,28]);
  var ipAddr = [172, H.rand(16,31), H.rand(0,255), H.rand(1,254)];
  var mask = M.prefixToMask(p);
  var net = M.getNetworkAddress(ipAddr, mask);
  var bc = M.getBroadcastAddress(net, mask);
  var l = bc.slice(); l[3] -= 1;
  var correct = ip(l);
  var dist = function() { var d = bc.slice(); d[3] += H.pick([0,1,-2,-3]); d[3]=Math.max(0,Math.min(255,d[3])); return ip(d); };
  var res = H.buildOptions(correct, dist);
  return { q: "Last usable host in " + ip(ipAddr) + "/" + p + "?", options: res.options, answer: res.answer,
    explain: "Broadcast = " + ip(bc) + ". Last host = broadcast − 1 = " + correct + ".",
    category: "Host Range" };
});

// Binary to decimal
Generators.easy.push(function() {
  var v = H.pick([128,192,224,240,248,252,H.rand(1,254)]);
  var bin = M.toBinary8(v);
  var dist = function() { return String(Math.max(0,Math.min(255,v+H.pick([-32,-16,-8,8,16,32])))); };
  var res = H.buildOptions(String(v), dist);
  return { q: "What is " + bin + " in decimal?", options: res.options, answer: res.answer,
    explain: "Add bit positions with 1: " + M.bitPositionValues(bin).join(" + ") + " = " + v + ".",
    category: "Binary Math" };
});

// Host bits count
Generators.easy.push(function() {
  var p = H.pick([24,25,26,27,28,29]);
  var hb = 32 - p;
  var near = [hb-1,hb+1,hb+2,p].filter(function(v){return v>0&&v<32&&v!==hb;});
  var opts = H.shuffle([String(hb)].concat(H.shuffle(near).slice(0,3).map(String)));
  return { q: "How many host bits in /" + p + "?", options: opts.slice(0,4), answer: opts.indexOf(String(hb)),
    explain: "32 − " + p + " = " + hb + " host bits.",
    category: "Fundamentals" };
});


/* ═══════════════════════════════════════════════════
   MEDIUM — Multi-step, cross-octet, combining concepts
   ═══════════════════════════════════════════════════ */

// Network address crossing 3rd octet
Generators.medium.push(function() {
  var p = H.pick([17,18,19,20,21,22,23]);
  var ipAddr = H.randomPrivateIP();
  var mask = M.prefixToMask(p);
  var net = M.getNetworkAddress(ipAddr, mask);
  var correct = ip(net);
  var bs = M.totalHosts(p);
  var dist = function() {
    var d = net.slice();
    var shift = H.pick([1,-1,16,-16,Math.floor(bs/256),-Math.floor(bs/256)].filter(Boolean));
    d[2] = Math.max(0, Math.min(255, d[2] + shift));
    return ip(d);
  };
  var res = H.buildOptions(correct, dist);
  return { q: "Network address for " + ip(ipAddr) + "/" + p + "?", options: res.options, answer: res.answer,
    explain: "Mask = " + ip(mask) + ". AND with " + ip(ipAddr) + " → the 3rd octet: " + ipAddr[2] + " AND " + mask[2] + " = " + net[2] + ". Network = " + correct + ".",
    category: "Network Address" };
});

// Broadcast crossing 3rd octet
Generators.medium.push(function() {
  var p = H.pick([17,18,19,20,21,22,23]);
  var ipAddr = H.randomPrivateIP();
  var mask = M.prefixToMask(p);
  var net = M.getNetworkAddress(ipAddr, mask);
  var bc = M.getBroadcastAddress(net, mask);
  var correct = ip(bc);
  var dist = function() {
    var d = bc.slice();
    d[2] = Math.max(0, Math.min(255, d[2] + H.pick([-1,1,2,-2])));
    return ip(d);
  };
  var res = H.buildOptions(correct, dist);
  return { q: "Broadcast address for " + ip(ipAddr) + "/" + p + "?", options: res.options, answer: res.answer,
    explain: "Network = " + ip(net) + "/" + p + ". Flip all host bits → broadcast = " + correct + ". The 3rd octet flips to " + bc[2] + " and 4th goes to 255.",
    category: "Broadcast Address" };
});

// Same subnet with tricky boundaries
Generators.medium.push(function() {
  var p = H.pick([20,21,22,23,25,26,27]);
  var mask = M.prefixToMask(p);
  var base = H.randomPrivateIP();
  var net = M.getNetworkAddress(base, mask);
  var bc = M.getBroadcastAddress(net, mask);

  // Make host A near the boundary
  var hA = net.slice();
  if (p < 24) {
    hA[2] = bc[2]; hA[3] = bc[3] - H.rand(0,2);
  } else {
    hA[3] = bc[3] - H.rand(0,1);
  }
  hA[3] = Math.max(net[3]+1, Math.min(254, hA[3]));

  var wantSame = H.pick([true, false]);
  var hB = net.slice();
  if (wantSame) {
    hB[3] = net[3] + H.rand(1, 5);
    if (p < 24) hB[2] = net[2] + H.rand(0, bc[2]-net[2]);
    hB[3] = Math.max(1, Math.min(254, hB[3]));
  } else {
    if (p < 24) { hB[2] = bc[2] + 1; hB[3] = H.rand(1,254); }
    else { hB[3] = bc[3] + H.rand(1, Math.min(10, 255-bc[3])); }
    hB[3] = Math.max(1, Math.min(254, hB[3]));
    hB[2] = Math.max(0, Math.min(255, hB[2]));
  }

  var netB = M.getNetworkAddress(hB, mask);
  var actual = ip(net) === ip(netB);
  var correct = actual ? "Yes, same subnet" : "No, different subnets";
  var all = H.shuffle([correct, actual ? "No, different subnets" : "Yes, same subnet", "Only with a router", "Cannot be determined"]);
  return { q: "Are " + ip(hA) + " and " + ip(hB) + " on the same /" + p + " subnet?", options: all, answer: all.indexOf(correct),
    explain: ip(hA) + " → network " + ip(net) + ". " + ip(hB) + " → network " + ip(netB) + ". " + (actual ? "Same subnet." : "Different subnets — they need a router to communicate."),
    category: "Subnet Membership" };
});

// Wildcard mask
Generators.medium.push(function() {
  var p = H.pick([16,17,18,19,20,21,22,23,24,25,26,27,28]);
  var mask = M.prefixToMask(p);
  var correct = ip(M.wildcardMask(mask));
  var pool = [p-2,p-1,p+1,p+2].filter(function(x){return x>=8&&x<=30&&x!==p;}).map(function(x){return ip(M.wildcardMask(M.prefixToMask(x)));});
  var res = H.buildOptionsFromPool(correct, [correct].concat(pool));
  return { q: "What wildcard mask would you use in an ACL for /" + p + "?", options: res.options, answer: res.answer,
    explain: "Mask = " + ip(mask) + ". Wildcard = 255.255.255.255 − mask = " + correct + ".",
    category: "Wildcard Masks" };
});

// Subnets fitting
Generators.medium.push(function() {
  var big = H.pick([16,17,18,19,20,21,22,23,24]);
  var small = H.rand(big+2, Math.min(big+6, 30));
  var c = Math.pow(2, small - big);
  var distractors = [c*2, c/2, c-1, c+1, Math.pow(2, small-big+1), Math.pow(2, small-big-1)]
    .filter(function(v){return v!==c && v>0 && Number.isInteger(v);});
  var opts = H.shuffle([String(c)].concat(H.shuffle(distractors).slice(0,3).map(String)));
  while(opts.length<4) opts.push(String(c+opts.length*2));
  return { q: "A company has a /" + big + " allocation. How many /" + small + " subnets can they create?", options: opts.slice(0,4), answer: opts.indexOf(String(c)),
    explain: "2^(" + small + "−" + big + ") = 2^" + (small-big) + " = " + c + " subnets.",
    category: "Subnetting" };
});

// Min prefix for host count
Generators.medium.push(function() {
  var target = H.pick([30,50,60,100,120,200,250,500,1000]);
  var p = 32;
  while (M.usableHosts(p) < target && p > 0) p--;
  var wasted = M.usableHosts(p) - target;
  var correct = "/" + p;
  var opts = H.shuffle(["/" + p, "/" + (p+1), "/" + (p-1), "/" + (p+2)].filter(function(o) {
    var v = parseInt(o.slice(1)); return v >= 8 && v <= 30;
  }));
  while(opts.length<4) opts.push("/"+(p-opts.length));
  return { q: "Your office has " + target + " devices. What's the most efficient subnet prefix?", options: opts.slice(0,4), answer: opts.indexOf(correct),
    explain: "/" + p + " gives " + M.usableHosts(p) + " usable hosts (wastes " + wasted + " IPs). /" + (p+1) + " only gives " + M.usableHosts(p+1) + " — not enough.",
    category: "Design" };
});

// Next subnet
Generators.medium.push(function() {
  var p = H.pick([18,19,20,21,22,23,24,25,26]);
  var ipAddr = H.randomPrivateIP();
  var mask = M.prefixToMask(p);
  var net = M.getNetworkAddress(ipAddr, mask);
  var bs = M.totalHosts(p);
  var nx = M.nextSubnet(net, bs);
  var correct = ip(nx);
  var dist = function() {
    var d = nx.slice();
    var oi = p < 24 ? 2 : 3;
    d[oi] = Math.max(0, Math.min(255, d[oi] + H.pick([-1,1,2,-2])));
    return ip(d);
  };
  var res = H.buildOptions(correct, dist);
  return { q: "What's the next subnet after " + ip(net) + "/" + p + "?", options: res.options, answer: res.answer,
    explain: "Block size = " + bs.toLocaleString() + " addresses. " + ip(net) + " + " + bs + " = " + correct + ".",
    category: "Subnetting" };
});

// Wasted addresses calculation
Generators.medium.push(function() {
  var need = H.pick([20,40,80,100,150,200,400]);
  var p = 32;
  while (M.usableHosts(p) < need && p > 0) p--;
  var wasted = M.usableHosts(p) - need;
  var correct = String(wasted);
  var distractors = [wasted+2, wasted-2, M.usableHosts(p), need, M.totalHosts(p)-need]
    .filter(function(v){return v!==wasted && v>=0;}).map(String);
  var opts = H.shuffle([correct].concat(H.shuffle(distractors).slice(0,3)));
  while(opts.length<4) opts.push(String(wasted+opts.length*5));
  return { q: "You assign a /" + p + " to a department with " + need + " devices. How many IP addresses go to waste?", options: opts.slice(0,4), answer: opts.indexOf(correct),
    explain: "/" + p + " provides " + M.usableHosts(p) + " usable hosts. " + M.usableHosts(p) + " − " + need + " = " + wasted + " wasted addresses.",
    category: "Design" };
});

// Bits borrowed
Generators.medium.push(function() {
  var defP = H.pick([8,16,24]);
  var newP = H.rand(defP+1, Math.min(defP+8, 30));
  var borrowed = newP - defP;
  var subnets = Math.pow(2, borrowed);
  var cls = defP === 8 ? "A" : defP === 16 ? "B" : "C";
  var correct = String(borrowed);
  var dist = function() { return String(Math.max(1, borrowed + H.pick([-2,-1,1,2,3]))); };
  var res = H.buildOptions(correct, dist);
  return { q: "A Class " + cls + " network is subnetted to /" + newP + ". How many bits were borrowed?", options: res.options, answer: res.answer,
    explain: "Class " + cls + " default = /" + defP + ". Borrowed = /" + newP + " − /" + defP + " = " + borrowed + " bits, creating " + subnets + " subnets.",
    category: "Subnetting" };
});

// Mask from /17–/23 (trickier octets)
Generators.medium.push(function() {
  var p = H.pick([17,18,19,20,21,22,23]);
  var correct = M.maskToString(p);
  var pool = [16,17,18,19,20,21,22,23,24].filter(function(x){return x!==p;}).map(function(x){return M.maskToString(x);});
  var res = H.buildOptionsFromPool(correct, [correct].concat(pool));
  return { q: "What is the subnet mask for /" + p + "?", options: res.options, answer: res.answer,
    explain: "/" + p + " = 16 full bits + " + (p-16) + " bits into the 3rd octet. 3rd octet = " + M.prefixToMask(p)[2] + ". Mask = " + correct + ".",
    category: "Subnet Masks" };
});


/* ═══════════════════════════════════════════════════
   HARD — Scenarios, VLSM, supernetting, troubleshooting
   ═══════════════════════════════════════════════════ */

// Route summarization
Generators.hard.push(function() {
  var baseThird = H.pick([0,4,8,16,32,64,128]) ;
  var count = H.pick([2,4]);
  var summaryBits = count === 2 ? 1 : 2;
  var summaryPrefix = 24 - summaryBits;
  var nets = [];
  for (var i = 0; i < count; i++) nets.push("10.1." + (baseThird + i) + ".0/24");
  var correct = "10.1." + baseThird + ".0/" + summaryPrefix;
  var distractors = [
    "10.1." + baseThird + ".0/24",
    "10.1." + baseThird + ".0/" + (summaryPrefix + 1),
    "10.1." + baseThird + ".0/" + (summaryPrefix - 1),
    "10.1.0.0/16",
  ].filter(function(v){return v !== correct;});
  var opts = H.shuffle([correct].concat(H.shuffle(distractors).slice(0,3)));
  return { q: "What single CIDR block summarizes: " + nets.join(", ") + "?", options: opts.slice(0,4), answer: opts.indexOf(correct),
    explain: count + " contiguous /24 networks need " + summaryBits + " extra bit(s) → /" + summaryPrefix + ". Summary: " + correct + ".",
    category: "Supernetting" };
});

// VLSM allocation — which prefix for which dept
Generators.hard.push(function() {
  var depts = [
    { name: "Engineering", hosts: H.pick([100,120,110]) },
    { name: "Sales", hosts: H.pick([50,55,60]) },
    { name: "Management", hosts: H.pick([10,12,14]) },
  ];
  // Pick one to ask about
  var target = H.pick(depts);
  var p = 32;
  while (M.usableHosts(p) < target.hosts && p > 0) p--;
  var correct = "/" + p;
  var opts = H.shuffle(["/" + p, "/" + (p+1), "/" + (p-1), "/" + (p+2)].filter(function(o) {
    var v = parseInt(o.slice(1)); return v >= 8 && v <= 30;
  }));
  while(opts.length<4) opts.push("/"+(p-opts.length));
  var scenario = depts.map(function(d){return d.name + " (" + d.hosts + " hosts)";}).join(", ");
  return { q: "VLSM scenario: You have departments — " + scenario + ". What prefix should " + target.name + " get?", options: opts.slice(0,4), answer: opts.indexOf(correct),
    explain: target.name + " needs " + target.hosts + " hosts. /" + p + " gives " + M.usableHosts(p) + " usable (smallest fit). /" + (p+1) + " only gives " + M.usableHosts(p+1) + ".",
    category: "VLSM" };
});

// Troubleshooting — why can't they communicate?
Generators.hard.push(function() {
  var p = H.pick([24,25,26,27]);
  var mask = M.prefixToMask(p);
  var base = [192, 168, 1, 0];
  var net1 = M.getNetworkAddress(base, mask);
  var bc1 = M.getBroadcastAddress(net1, mask);

  var hostA = net1.slice(); hostA[3] += H.rand(1, 5);
  // Put hostB in the NEXT subnet
  var net2 = M.nextSubnet(net1, M.totalHosts(p));
  var hostB = net2.slice(); hostB[3] += H.rand(1, 5);

  var correct = "They are on different subnets";
  var all = H.shuffle([
    correct,
    "The subnet mask is invalid",
    "The IPs are in the same subnet",
    "The broadcast address is misconfigured"
  ]);
  return { q: "Host A (" + ip(hostA) + "/" + p + ") can't ping Host B (" + ip(hostB) + "/" + p + "). Why?", options: all, answer: all.indexOf(correct),
    explain: ip(hostA) + " is in subnet " + ip(net1) + ". " + ip(hostB) + " is in subnet " + ip(net2) + ". Different subnets — they need a router to communicate.",
    category: "Troubleshooting" };
});

// Troubleshooting — wrong mask assigned
Generators.hard.push(function() {
  var intendedP = H.pick([24,25,26]);
  var wrongP = intendedP + H.pick([1,2]);
  var ipAddr = [192, 168, 10, H.rand(1,100)];
  var intendedMask = M.prefixToMask(intendedP);
  var wrongMask = M.prefixToMask(wrongP);
  var intendedNet = M.getNetworkAddress(ipAddr, intendedMask);
  var intendedUsable = M.usableHosts(intendedP);
  var wrongUsable = M.usableHosts(wrongP);

  var correct = String(wrongUsable);
  var distractors = [intendedUsable, M.totalHosts(wrongP), M.usableHosts(wrongP+1), M.usableHosts(wrongP-1)]
    .filter(function(v){return v!==wrongUsable;}).map(String);
  var opts = H.shuffle([correct].concat(H.shuffle(distractors).slice(0,3)));
  while(opts.length<4) opts.push(String(wrongUsable+opts.length*5));
  return { q: "An admin accidentally configured " + ip(wrongMask) + " instead of " + ip(intendedMask) + " on a /" + intendedP + " network. How many usable hosts can devices actually see?",
    options: opts.slice(0,4), answer: opts.indexOf(correct),
    explain: "The wrong mask /" + wrongP + " creates smaller subnets with only " + wrongUsable + " usable hosts per subnet, instead of " + intendedUsable + ". Some devices will be in different subnets and unable to communicate.",
    category: "Troubleshooting" };
});

// Overlap detection
Generators.hard.push(function() {
  var p1 = H.pick([24,25,26]);
  var base = [10, 0, H.rand(0,250), 0];
  var net1 = base.slice();
  var mask1 = M.prefixToMask(p1);
  net1 = M.getNetworkAddress(net1, mask1);
  var bc1 = M.getBroadcastAddress(net1, mask1);

  var overlap = H.pick([true, false]);
  var p2, net2;
  if (overlap) {
    // Larger subnet that contains net1
    p2 = p1 - H.pick([1,2]);
    net2 = M.getNetworkAddress(net1, M.prefixToMask(p2));
  } else {
    // Non-overlapping adjacent subnet
    p2 = p1;
    net2 = M.nextSubnet(net1, M.totalHosts(p1));
  }

  var correct = overlap ? "Yes, they overlap" : "No, they don't overlap";
  var all = H.shuffle([correct, overlap ? "No, they don't overlap" : "Yes, they overlap", "Only partially", "Cannot be determined"]);
  return { q: "Do " + ip(net1) + "/" + p1 + " and " + ip(net2) + "/" + p2 + " overlap?", options: all, answer: all.indexOf(correct),
    explain: overlap ?
      ip(net1) + "/" + p1 + " is entirely within " + ip(net2) + "/" + p2 + " (the /" + p2 + " is a larger supernet). They overlap." :
      ip(net1) + "/" + p1 + " ends at " + ip(bc1) + ". " + ip(net2) + "/" + p2 + " starts after that. No overlap.",
    category: "Supernetting" };
});

// Remaining space after VLSM allocation
Generators.hard.push(function() {
  var parentP = H.pick([24,23,22]);
  var parentTotal = M.totalHosts(parentP);
  var allocP = parentP + H.pick([1,2,3]);
  var allocSize = M.totalHosts(allocP);
  var numAllocs = H.rand(1,3);
  while (numAllocs * allocSize >= parentTotal) numAllocs--;
  if (numAllocs < 1) numAllocs = 1;
  var used = numAllocs * allocSize;
  var remaining = parentTotal - used;
  var correct = String(remaining);

  var distractors = [parentTotal, parentTotal - numAllocs, used, remaining + allocSize, remaining - allocSize]
    .filter(function(v){return v !== remaining && v > 0;}).map(String);
  var opts = H.shuffle([correct].concat(H.shuffle(distractors).slice(0,3)));
  while(opts.length<4) opts.push(String(remaining + opts.length*10));

  return { q: "You have a /" + parentP + " (" + parentTotal.toLocaleString() + " addresses). After carving out " + numAllocs + " ×  /" + allocP + " subnets, how many addresses remain?",
    options: opts.slice(0,4), answer: opts.indexOf(correct),
    explain: "Each /" + allocP + " uses " + allocSize + " addresses. " + numAllocs + " × " + allocSize + " = " + used + " used. " + parentTotal + " − " + used + " = " + remaining + " remaining.",
    category: "VLSM" };
});

// Inverse problem — given network and broadcast, find prefix
Generators.hard.push(function() {
  var p = H.pick([20,21,22,23,24,25,26,27,28]);
  var ipAddr = H.randomPrivateIP();
  var mask = M.prefixToMask(p);
  var net = M.getNetworkAddress(ipAddr, mask);
  var bc = M.getBroadcastAddress(net, mask);
  var correct = "/" + p;
  var opts = H.shuffle(["/" + p, "/" + (p+1), "/" + (p-1), "/" + (p+2)].filter(function(o) {
    var v = parseInt(o.slice(1)); return v >= 8 && v <= 30;
  }));
  while(opts.length<4) opts.push("/"+(p-opts.length));
  return { q: "A subnet has network address " + ip(net) + " and broadcast " + ip(bc) + ". What is the prefix length?", options: opts.slice(0,4), answer: opts.indexOf(correct),
    explain: "Range: " + ip(net) + " to " + ip(bc) + " = " + M.totalHosts(p) + " addresses. log₂(" + M.totalHosts(p) + ") = " + (32-p) + " host bits → /" + p + ".",
    category: "Subnetting" };
});

// Maximum subnets from a given host requirement
Generators.hard.push(function() {
  var parentP = H.pick([16,17,18,19,20]);
  var hostNeed = H.pick([10,14,25,30,50,60,100]);
  var subP = 32;
  while (M.usableHosts(subP) < hostNeed && subP > 0) subP--;
  var numSubnets = Math.pow(2, subP - parentP);
  var correct = String(numSubnets);
  var distractors = [numSubnets*2, numSubnets/2, numSubnets-1, numSubnets+1, Math.pow(2, subP-parentP+1)]
    .filter(function(v){return v!==numSubnets && v>0 && Number.isInteger(v);}).map(String);
  var opts = H.shuffle([correct].concat(H.shuffle(distractors).slice(0,3)));
  while(opts.length<4) opts.push(String(numSubnets+opts.length*4));
  return { q: "You have a /" + parentP + " network. Each subnet must support at least " + hostNeed + " hosts. What's the maximum number of subnets you can create?",
    options: opts.slice(0,4), answer: opts.indexOf(correct),
    explain: hostNeed + " hosts requires /" + subP + " minimum. From /" + parentP + " to /" + subP + " = " + (subP-parentP) + " bits borrowed → 2^" + (subP-parentP) + " = " + numSubnets + " subnets.",
    category: "Design" };
});

// What percentage of IPs are wasted?
Generators.hard.push(function() {
  var actualHosts = H.pick([10,20,30,50,75,100,200]);
  var p = 32;
  while (M.usableHosts(p) < actualHosts && p > 0) p--;
  var total = M.usableHosts(p);
  var pct = Math.round(((total - actualHosts) / total) * 100);
  var correct = pct + "%";
  var distractors = [(pct+10)+"%", (pct-10)+"%", (pct+20)+"%", Math.round((actualHosts/total)*100)+"%"]
    .filter(function(v){return v!==correct && parseInt(v)>=0 && parseInt(v)<=100;});
  var opts = H.shuffle([correct].concat(H.shuffle(distractors).slice(0,3)));
  while(opts.length<4) opts.push((pct+opts.length*5)+"%");
  return { q: "A /" + p + " subnet (" + total + " usable) hosts only " + actualHosts + " devices. What percentage of addresses is wasted?",
    options: opts.slice(0,4), answer: opts.indexOf(correct),
    explain: "Wasted = " + total + " − " + actualHosts + " = " + (total-actualHosts) + ". Percentage = " + (total-actualHosts) + "/" + total + " × 100 = " + pct + "%.",
    category: "Design" };
});

// Cross-octet boundary binary AND (hard mask)
Generators.hard.push(function() {
  var p = H.pick([9,10,11,12,13,14,15]);
  var ipAddr = [10, H.rand(0,255), H.rand(0,255), H.rand(1,254)];
  var mask = M.prefixToMask(p);
  var net = M.getNetworkAddress(ipAddr, mask);
  var correct = ip(net);
  var dist = function() {
    var d = net.slice();
    var oi = 1;
    d[oi] = Math.max(0, Math.min(255, d[oi] + H.pick([-1,1,H.rand(-16,16)].filter(Boolean))));
    return ip(d);
  };
  var res = H.buildOptions(correct, dist);
  return { q: "What is the network address of " + ip(ipAddr) + "/" + p + "?", options: res.options, answer: res.answer,
    explain: "Mask = " + ip(mask) + ". The 2nd octet: " + ipAddr[1] + " AND " + mask[1] + " = " + net[1] + ". Network = " + correct + ". With /" + p + " the boundary falls inside the 2nd octet.",
    category: "Network Address" };
});

// How many hosts TOTAL across multiple subnets
Generators.hard.push(function() {
  var numSubnets = H.pick([3,4,5,6]);
  var p = H.pick([26,27,28]);
  var perSubnet = M.usableHosts(p);
  var total = numSubnets * perSubnet;
  var correct = String(total);
  var distractors = [numSubnets * M.totalHosts(p), (numSubnets-1)*perSubnet, (numSubnets+1)*perSubnet, total+2, total-2]
    .filter(function(v){return v!==total && v>0;}).map(String);
  var opts = H.shuffle([correct].concat(H.shuffle(distractors).slice(0,3)));
  while(opts.length<4) opts.push(String(total+opts.length*10));
  return { q: "A network design uses " + numSubnets + " ×  /" + p + " subnets. How many total usable host IPs are available across all subnets combined?",
    options: opts.slice(0,4), answer: opts.indexOf(correct),
    explain: "Each /" + p + " has " + perSubnet + " usable hosts. " + numSubnets + " × " + perSubnet + " = " + total + " total usable IPs.",
    category: "Design" };
});

// Supernet — how many /24s are in a larger block
Generators.hard.push(function() {
  var p = H.pick([16,17,18,19,20,21,22,23]);
  var count = Math.pow(2, 24-p);
  var correct = String(count);
  var distractors = [count*2, count/2, count-1, count+1, Math.pow(2, 24-p+1)]
    .filter(function(v){return v!==count && v>0 && Number.isInteger(v);}).map(String);
  var opts = H.shuffle([correct].concat(H.shuffle(distractors).slice(0,3)));
  while(opts.length<4) opts.push(String(count+opts.length*4));
  return { q: "An ISP assigns you a /" + p + " block. How many /24 networks does that contain?",
    options: opts.slice(0,4), answer: opts.indexOf(correct),
    explain: "From /" + p + " to /24 = " + (24-p) + " bits difference. 2^" + (24-p) + " = " + count + " /24 networks.",
    category: "Supernetting" };
});