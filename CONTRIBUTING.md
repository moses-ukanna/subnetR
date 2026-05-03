# Contributing to SubnetR

Thanks for your interest in improving SubnetR! Here's how you can help.

## Ways to Contribute

- **Add new question types** — this is the easiest and most impactful contribution. See [docs/ADDING_QUESTIONS.md](docs/ADDING_QUESTIONS.md) for a walkthrough.
- **Fix bugs** — found a wrong answer or broken UI? Open an issue or submit a PR.
- **Improve explanations** — clearer explanations help everyone learn faster.
- **UI/UX improvements** — better animations, accessibility, mobile experience.
- **Documentation** — typos, clarifications, new guides.

## How to Submit Changes

1. Fork the repository
2. Create a feature branch: `git checkout -b add-new-question-type`
3. Make your changes
4. Test by opening `index.html` in your browser — make sure nothing breaks
5. Commit with a clear message: `git commit -m "Add supernetting question type"`
6. Push and open a Pull Request

## Guidelines

- **No build tools required.** This project is intentionally vanilla HTML/CSS/JS. Don't add npm, webpack, React, or any framework.
- **Keep it simple.** Every file should be readable by someone learning web development.
- **Test your questions.** Play through at least 20 generated questions from your new type to make sure the answers and explanations are always correct.
- **Match the style.** Follow the existing code patterns — look at how other generators work before writing yours.

## Reporting Issues

Open an issue with:
- What you expected to happen
- What actually happened
- A screenshot if it's a UI bug
- The question text if it's a wrong answer

## Code of Conduct

Be kind, be helpful, be patient. We're all here to learn networking.