# Contributing to CoursePulse AI

Thank you for your interest in contributing to **CoursePulse AI – AI Powered Course Recommendation Agent**! We welcome contributions from developers, researchers, and learning design enthusiasts.

---

## Code of Conduct

Please maintain a respectful, inclusive, and collaborative environment. Be courteous in issue discussions, pull requests, and review comments.

---

## How to Contribute

### 1. Reporting Bugs
- Open an Issue on GitHub using the **Bug Report** template.
- Include details about your environment (OS, Python version, Browser).
- Provide step-by-step instructions to reproduce the bug.

### 2. Proposing Features
- Open an Issue with the **Feature Request** tag.
- Clearly describe the problem your feature solves and why it would benefit users.

### 3. Submitting Pull Requests (PR)

1. **Fork the Repository**:
   Click the "Fork" button at the top right of the repository.

2. **Clone your Fork**:
   ```bash
   git clone https://github.com/your-username/CoursePulse-AI.git
   cd CoursePulse-AI
   ```

3. **Create a Feature Branch**:
   ```bash
   git checkout -b feature/amazing-new-feature
   ```

4. **Make & Test your Changes**:
   Verify that python files compile cleanly:
   ```bash
   python -m py_compile app.py services/*.py data/*.py
   ```

5. **Commit your Changes**:
   Follow semantic commit messages:
   ```bash
   git commit -m "feat: add YouTube video filter pill to course explorer"
   ```

6. **Push to GitHub**:
   ```bash
   git push origin feature/amazing-new-feature
   ```

7. **Open a Pull Request**:
   Target the `main` branch of the upstream repository with a clear explanation of your changes.

---

## Style Guidelines

- **Python**: Follow PEP 8 style guidelines.
- **JavaScript**: Use ES6+ syntax (`const`/`let`, arrow functions, async/await).
- **CSS**: Follow standard BEM or utility-class naming conventions without introducing heavy framework overhead.
