# Contributing to Transcrib.ia

Thank you for your interest in contributing to **Transcrib.ia**! We welcome Pull Requests, Bug Reports, and Feature Suggestions from developers willing to improve our local, privacy-first transcription tool.

## Code of Conduct

By participating in to this project, you agree to treat everyone with respect and empathy. Harassment or abusive behavior will not be tolerated.

## Tech Stack Rules

If you are planning to contribute code, please adhere to the following standards:

### 1. Frontend Standards
- **TypeScript First**: We have strictly migrated to `.ts` and `.tsx`. Please do not use `any` types. If you handle a caught error, type it as `unknown` and use type-guards (e.g., `if (err instanceof Error)`).
- **Styling**: Make use of the existing CSS Grid variables in `index.css`. Try to avoid inline styles unless strictly necessary for dynamic React states.
- **Text & Language**: Any developer-facing comments (`// TODO`, `JSDoc`) MUST be in **English**. Any user-facing strings (Alerts, Buttons, Placeholders) MUST be in **Spanish**.

### 2. Backend Standards
- **Python Conventions**: Use standard `PEP 8` formatting. Variables must use `snake_case`.
- **Typing**: Make full use of FastAPI's type hinting and Pydantic schemas. 
- **Docstrings**: Every new endpoint or service class method must have an English docstring outlining its behavior.
- **Error Handling & Logs**: Do not use `print()`. Use the built-in `logging` module (`logger.info`, `logger.error`). Raise custom HTTPExceptions accurately instead of crashing the server.

## Making a Pull Request (PR)

1. **Fork the repository** and create your feature branch:
   ```bash
   git checkout -b feature/my-new-feature
   ```
2. **Ensure tests pass**: 
   - Backend: run `pytest` in the `/backend` directory before pushing. Keep the tests independent from real LLM APIs (Mocks).
3. **Commit your changes**: 
   Write descriptive commit messages in English. E.g., `feat(frontend): Added dark mode toggle switch`.
4. **Push to the branch**:
   ```bash
   git push origin feature/my-new-feature
   ```
5. **Open a Pull Request** describing what your code changes, and link it to any relevant existing Issues.

Thank you for helping us keep Transcrib.ia powerful and open!

