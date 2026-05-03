# <img src="assets/logo.svg" width="32" height="32" alt="SubnetR"> SubnetR

**Infinite subnetting practice — right in your browser.**

[![Deploy to GitHub Pages](https://github.com/WiredHash/SubnetR/actions/workflows/deploy.yml/badge.svg)](https://github.com/WiredHash/SubnetR/actions/workflows/deploy.yml)
[![License: MIT](https://img.shields.io/badge/License-MIT-blue.svg)](LICENSE)
[![Vanilla JS](https://img.shields.io/badge/Vanilla-JS-F7DF1E?logo=javascript&logoColor=black)](https://developer.mozilla.org/en-US/docs/Web/JavaScript)
[![Zero Dependencies](https://img.shields.io/badge/Dependencies-Zero-22c997)](https://github.com/nickshanno/SubnetR)

---

SubnetR is a free, open-source subnetting trainer that generates **unlimited randomized questions** so you never run out of practice material. No accounts, no paywalls, no install — just open it and start drilling.

Built for networking students, CCNA/CompTIA preppers, and anyone who wants to get subnetting into muscle memory.

<p align="center">
  <img src="assets/screenshot.png" alt="SubnetR Screenshot" width="520">
</p>

## Features

- **Infinite questions** — procedurally generated, never repeats
- **16 question categories** — subnet masks, CIDR, network/broadcast addresses, binary math, wildcard masks, host ranges, VLSM design, and more
- **Instant explanations** — every question shows a detailed breakdown after you answer, whether you got it right or wrong
- **Live stats** — track your answered count, accuracy, correct, and incorrect in real time
- **Review mode** — browse back through previous questions and their explanations anytime
- **Zero dependencies** — pure HTML, CSS, and JavaScript. No frameworks, no build step, no Node.js
- **Works offline** — download the files and open `index.html`, done
- **Mobile friendly** — fully responsive, works on phones and tablets

## Getting Started

### Option 1 — Use Online
Visit **[wiredhash.github.io/SubnetR](https://wiredhash.github.io/SubnetR)** (deployed automatically via GitHub Actions).

### Option 2 — Run Locally
```
git clone https://github.com/WiredHash/SubnetR.git
cd SubnetR
```
Open `index.html` in your browser. That's it. No terminal commands, no installs.

## Question Categories

| Category | What It Tests |
|---|---|
| Subnet Masks | Converting CIDR prefix to dotted-decimal masks |
| CIDR Notation | Identifying prefix length from a subnet mask |
| Host Counting | Calculating usable and total host addresses |
| Network Address | Finding the network ID for a given IP/prefix |
| Broadcast Address | Determining the broadcast address of a subnet |
| Host Range | Identifying first and last usable host IPs |
| Wildcard Masks | Computing inverse masks for ACLs and OSPF |
| Subnetting | How many smaller subnets fit in a larger one |
| Subnet Membership | Determining if two hosts share a subnet |
| Binary Math | Converting between binary and decimal |
| Fundamentals | Host bits, address classes, core concepts |
| Design | Choosing the right prefix for a required host count |

## Project Structure

```
SubnetR/
├── index.html              ← Open this in your browser
├── css/
│   └── styles.css          ← All styling (CSS custom properties)
├── js/
│   ├── math.js             ← Pure subnet math functions
│   ├── helpers.js           ← Random, shuffle, option builders
│   ├── generators.js        ← 16 question type generators
│   ├── ui.js                ← All DOM rendering
│   └── app.js               ← State management & event wiring
├── assets/
│   ├── logo.svg             ← SubnetR logo
│   └── screenshot.png       ← App screenshot
├── docs/
│   └── ADDING_QUESTIONS.md  ← Guide for adding new question types
└── .github/
    └── workflows/
        └── deploy.yml       ← Auto-deploy to GitHub Pages on push
```

## Contributing

Contributions are welcome! See [CONTRIBUTING.md](CONTRIBUTING.md) for guidelines.

The easiest way to contribute is adding new question types — see [docs/ADDING_QUESTIONS.md](docs/ADDING_QUESTIONS.md) for a step-by-step guide.

## License

MIT — see [LICENSE](LICENSE) for details.

---

<p align="center">
  Built by <strong>WiredHash</strong>
</p>