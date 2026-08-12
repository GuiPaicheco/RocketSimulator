# 🤝 Contributing to RocketSimulator

Thank you for your interest in contributing to RocketSimulator! We welcome bug fixes, performance improvements, new subsystem simulations, and documentation enhancements.

---

## 📜 Code of Conduct & Principles

1. **Clean Architecture First**: Maintain explicit boundaries between domain logic (`src/simulation`), input controls (`src/controls`), rendering (`src/renderer`), and UI (`src/ui`).
2. **SOLID Design**: Use interfaces for subsystem extensibility. Ensure single responsibility for each class.
3. **No Graphic Dependencies in Core**: Never import `three` or `DOM` elements directly into domain or subsystem classes.
4. **Comprehensive Documentation**: Update docstrings and corresponding `.md` files whenever changing architecture or public interfaces.

---

## 🌿 Git Branch & Commit Strategy

We follow **Conventional Commits**:

Format: `<type>(<scope>): <short description>`

Types:
- `feat`: A new feature or subsystem operation
- `fix`: A bug fix
- `docs`: Documentation changes
- `style`: Formatting, missing semi colons, CSS styling
- `refactor`: Code restructuring without changing functionality
- `test`: Adding or updating unit tests
- `chore`: Updating dependencies, build scripts, or Vite config

Example Commit Messages:
- `feat(gimbal): add 2-axis actuator speed limits and smoothing`
- `fix(telemetry): correct pitch calculation angle relative to local horizon`
- `docs(architecture): update 3D component hierarchy diagram`

---

## 🧪 Pull Request Workflow

1. Fork or branch from `main`: `git checkout -b feat/your-feature-name`
2. Make your changes adhering to TypeScript strict mode.
3. Run unit test suite: `npm test`
4. Build production bundle to verify compilation: `npm run build`
5. Open a Pull Request with a clear description of changes.
