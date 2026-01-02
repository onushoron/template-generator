# Template Maker v2

A comprehensive, cross-platform desktop application template generator.

## Features

- **Multiple Languages**: TypeScript, JavaScript, Rust.
- **UI Frameworks**: React, Vue, Vanilla HTML.
- **Desktop Frameworks**: Electron, Tauri.
- **Backend Runtimes**: Node.js, Bun.
- **Design Systems**: Tailwind CSS (with shadcn/ui), Bootstrap, MUI, Chakra UI, Ant Design, Sass, Fluent UI.
- **Cross-Platform Builds**: Windows, macOS, Linux, BSD (x64, ARM64, IA32).
- **Universal Installers**: Multi-architecture installers with JRE detection for Windows, macOS, and BSD.
- **CI/CD**: Fully functional GitHub Actions workflow for automated building and releases.
- **Secure IPC**: Optional context isolation and secure IPC handlers.
- **Auto Hot Reload**: Integrated development server with hot-reloading support.

## Prerequisites

- **Node.js** (v18 or later)
- **Rust** (if using Tauri/Rust)
- **npm** or **bun** (depending on your choice)

## Usage

1. **Install dependencies**:
   ```bash
   npm install
   ```

2. **Run the generator**:
   ```bash
   npx ts-node template-maker.ts
   ```

3. **Follow the interactive prompts** to configure your project.

4. **Navigate to the generated project**:
   ```bash
   cd your-project-name
   npm install
   npm run dev
   ```

## Generated Project Structure

The generator creates a standardized structure:
- `src/main`: Main process logic (Electron/Tauri).
- `src/renderer`: UI components and styles.
- `scripts/`: Platform-specific build and installer scripts.
- `.github/workflows/`: GitHub Actions for CI/CD.
- `docs/`: Comprehensive README and API documentation.

## Universal Installers & JRE Detection

For Windows universal installers, the generator sets up an NSIS script that automatically detects the target user's architecture and installs the appropriate JRE from a `jre/` dependency folder.

---
Built with Antigravity
