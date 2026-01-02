#!/usr/bin/env node

/**
 * Cross-Platform Desktop Application Template Generator v2
 * 
 * Features:
 * - Interactive CLI with inquirer
 * - Multiple language support (TypeScript/JavaScript/Rust)
 * - Backend options (Node.js/Bun)
 * - UI frameworks (React/Vue/Vanilla)
 * - Design systems (Tailwind/Bootstrap/Sass/etc)
 * - Desktop frameworks (Electron/Tauri)
 * - Multi-architecture builds
 * - GitHub Actions CI/CD
 * - Auto hot reload
 * - Secure IPC
 * - Complete documentation
 */

import inquirer from 'inquirer';
import fs from 'fs-extra';
import path from 'path';
import { execSync } from 'child_process';
import chalk from 'chalk';

interface ProjectConfig {
  projectName: string;
  language: 'typescript' | 'javascript' | 'rust';
  backend: 'nodejs' | 'bun';
  hasUI: boolean;
  uiFramework?: 'vanilla' | 'react' | 'vue';
  designSystem?: string;
  desktopFramework?: 'electron' | 'tauri';
  secureIPC: boolean;
  autoHotReload: boolean;
  targetPlatforms: string[];
  buildUniversalMacOS: boolean;
  buildUniversalWindows: boolean;
  buildUniversalBSD: boolean;
  dependencyFolders: Array<{ name: string; platforms: string[] }>;
  moduleVersions: Record<string, string>;
}

const PLATFORMS = [
  'macos_x64',
  'macos_arm64',
  'windows_x64',
  'windows_arm64',
  'windows_x32',
  'linux_x64',
  'linux_arm64',
  'bsd_x64',
  'bsd_arm64',
  'bsd_x32'
];

const DEFAULT_VERSIONS = {
  typescript: 'latest',
  react: 'latest',
  vue: 'latest',
  electron: 'latest',
  tailwind: 'latest',
  vite: 'latest',
  webpack: 'latest',
  inquirer: 'latest',
  'electron-builder': 'latest',
  tauri: 'latest',
  'tauri-build': 'latest',
  'tauri-apps-api': 'latest',
  mui: 'latest',
  chakra: 'latest',
  antd: 'latest',
  bootstrap: 'latest',
  sass: 'latest',
  fluentui: 'latest'
};

async function main() {
  try {
    console.log(chalk.cyan.bold('\n🚀 Cross-Platform Desktop App Template Generator v2\n'));

    const config = await collectProjectConfig();
    await generateProject(config);

    console.log(chalk.green.bold('\n✅ Project generated successfully!\n'));
    console.log(chalk.yellow('Next steps:'));
    console.log(chalk.white(`  cd ${config.projectName}`));
    console.log(chalk.white(`  npm install`));
    console.log(chalk.white(`  npm run dev\n`));
  } catch (error) {
    console.error(chalk.red('\n❌ Error generating project:'));
    console.error(error instanceof Error ? error.message : error);
    process.exit(1);
  }
}

async function collectProjectConfig(): Promise<ProjectConfig> {
  const answers = await inquirer.prompt([
    {
      type: 'input',
      name: 'projectName',
      message: 'Project name:',
      default: 'my-desktop-app',
      validate: (input: string) => input.length > 0 || 'Project name is required'
    },
    {
      type: 'list',
      name: 'language',
      message: 'Programming language:',
      choices: ['TypeScript', 'JavaScript', 'Rust'],
      default: 'TypeScript'
    },
    {
      type: 'list',
      name: 'backend',
      message: 'Backend runtime:',
      choices: ['Node.js', 'Bun'],
      default: 'Node.js',
      when: (answers: any) => answers.language !== 'Rust'
    },
    {
      type: 'confirm',
      name: 'hasUI',
      message: 'Include UI?',
      default: true
    },
    {
      type: 'list',
      name: 'uiFramework',
      message: 'UI Framework:',
      choices: ['Vanilla HTML', 'React', 'Vue'],
      default: 'React',
      when: (answers) => answers.hasUI
    },
    {
      type: 'list',
      name: 'designSystem',
      message: 'Design system:',
      choices: [
        'Vanilla CSS',
        'Bootstrap',
        'Sass',
        'Tailwind CSS',
        'Fluent UI',
        'Tailwind + shadcn/ui',
        'Material UI (MUI)',
        'Chakra UI',
        'Ant Design'
      ],
      default: 'Tailwind CSS',
      when: (answers) => answers.hasUI
    },
    {
      type: 'list',
      name: 'desktopFramework',
      message: 'Desktop framework:',
      choices: (answers: any) =>
        answers.language === 'Rust' ? ['Tauri'] : ['Electron', 'Tauri'],
      default: (answers: any) => answers.language === 'Rust' ? 'Tauri' : 'Electron'
    },
    {
      type: 'confirm',
      name: 'secureIPC',
      message: 'Enable secure IPC?',
      default: true
    },
    {
      type: 'confirm',
      name: 'autoHotReload',
      message: 'Enable auto hot reload?',
      default: true
    },
    {
      type: 'checkbox',
      name: 'targetPlatforms',
      message: 'Target platforms:',
      choices: PLATFORMS.map(p => ({ name: p, checked: true })),
      validate: (input: string[]) => input.length > 0 || 'Select at least one platform'
    },
    {
      type: 'confirm',
      name: 'buildUniversalMacOS',
      message: 'Build universal macOS installer (x64 + arm64)?',
      default: false,
      when: (answers) => {
        const platforms = answers.targetPlatforms || [];
        return platforms.includes('macos_x64') && platforms.includes('macos_arm64');
      }
    },
    {
      type: 'confirm',
      name: 'buildUniversalWindows',
      message: 'Build universal Windows installer (x64 + x32 + arm64)?',
      default: false,
      when: (answers) => {
        const platforms = answers.targetPlatforms || [];
        return platforms.filter((p: string) => p.startsWith('windows_')).length > 1;
      }
    },
    {
      type: 'confirm',
      name: 'buildUniversalBSD',
      message: 'Build universal BSD installer (x64 + arm64)?',
      default: false,
      when: (answers) => {
        const platforms = answers.targetPlatforms || [];
        return platforms.includes('bsd_x64') && platforms.includes('bsd_arm64');
      }
    },
    {
      type: 'confirm',
      name: 'addDependencyFolders',
      message: 'Add cross-platform dependency folders (e.g., for JRE, native libs)?',
      default: false
    },
    {
      type: 'confirm',
      name: 'customVersions',
      message: 'Customize module versions?',
      default: false
    }
  ]);

  let moduleVersions = { ...DEFAULT_VERSIONS };

  if (answers.customVersions) {
    const versionAnswers = await inquirer.prompt([
      {
        type: 'input',
        name: 'typescript',
        message: 'TypeScript version:',
        default: 'latest',
        when: () => answers.language === 'TypeScript'
      },
      {
        type: 'input',
        name: 'react',
        message: 'React version:',
        default: 'latest',
        when: () => answers.uiFramework === 'React'
      },
      {
        type: 'input',
        name: 'vue',
        message: 'Vue version:',
        default: 'latest',
        when: () => answers.uiFramework === 'Vue'
      },
      {
        type: 'input',
        name: 'electron',
        message: 'Electron version:',
        default: 'latest',
        when: () => answers.desktopFramework === 'Electron'
      },
      {
        type: 'input',
        name: 'tauri',
        message: 'Tauri version:',
        default: 'latest',
        when: () => answers.desktopFramework === 'Tauri'
      },
      {
        type: 'input',
        name: 'tailwind',
        message: 'Tailwind CSS version:',
        default: 'latest',
        when: () => answers.designSystem?.includes('tailwind')
      }
    ]);
    moduleVersions = { ...moduleVersions, ...versionAnswers };
  }

  // Collect dependency folders if requested
  const dependencyFolders: Array<{ name: string; platforms: string[] }> = [];

  if (answers.addDependencyFolders) {
    const { folderCount } = await inquirer.prompt([
      {
        type: 'number',
        name: 'folderCount',
        message: 'How many dependency folders to create?',
        default: 1,
        validate: (input: number) => input > 0 || 'Must be at least 1'
      }
    ]);

    for (let i = 0; i < folderCount; i++) {
      const folderConfig = await inquirer.prompt([
        {
          type: 'input',
          name: 'name',
          message: `Name for dependency folder ${i + 1}:`,
          default: i === 0 ? 'jre' : `dependencies${i + 1}`,
          validate: (input: string) => input.length > 0 || 'Folder name is required'
        },
        {
          type: 'checkbox',
          name: 'platforms',
          message: `Select platforms for this folder:`,
          choices: answers.targetPlatforms.map((p: string) => ({ name: p, checked: true })),
          validate: (input: string[]) => input.length > 0 || 'Select at least one platform'
        }
      ]);

      dependencyFolders.push({
        name: folderConfig.name,
        platforms: folderConfig.platforms
      });
    }
  }

  return {
    projectName: answers.projectName,
    language: answers.language.toLowerCase(),
    backend: answers.backend?.toLowerCase().replace(/\./g, '') || 'nodejs',
    hasUI: answers.hasUI,
    uiFramework: answers.uiFramework?.toLowerCase().replace(' html', ''),
    designSystem: answers.designSystem?.toLowerCase(),
    desktopFramework: answers.desktopFramework?.toLowerCase(),
    secureIPC: answers.secureIPC,
    autoHotReload: answers.autoHotReload,
    targetPlatforms: answers.targetPlatforms,
    buildUniversalMacOS: answers.buildUniversalMacOS || false,
    buildUniversalWindows: answers.buildUniversalWindows || false,
    buildUniversalBSD: answers.buildUniversalBSD || false,
    dependencyFolders,
    moduleVersions
  };
}

async function generateProject(config: ProjectConfig) {
  const projectPath = path.join(process.cwd(), config.projectName);

  // Check if project directory already exists
  if (await fs.pathExists(projectPath)) {
    const { overwrite } = await inquirer.prompt([
      {
        type: 'confirm',
        name: 'overwrite',
        message: `Directory '${config.projectName}' already exists. Overwrite?`,
        default: false
      }
    ]);

    if (!overwrite) {
      console.log(chalk.yellow('\n⚠️  Project generation cancelled.'));
      process.exit(0);
    }

    await fs.remove(projectPath);
  }

  console.log(chalk.blue('\n📦 Creating project structure...'));
  await createProjectStructure(projectPath, config);

  console.log(chalk.blue('📝 Generating configuration files...'));
  await generateConfigFiles(projectPath, config);

  console.log(chalk.blue('🔧 Creating source files...'));
  await generateSourceFiles(projectPath, config);

  console.log(chalk.blue('⚙️ Setting up build scripts...'));
  await generateBuildScripts(projectPath, config);

  console.log(chalk.blue('🚀 Creating GitHub Actions workflow...'));
  await generateGitHubActions(projectPath, config);

  console.log(chalk.blue('📚 Generating documentation...'));
  await generateDocumentation(projectPath, config);
}

async function createProjectStructure(projectPath: string, config: ProjectConfig) {
  const dirs = [
    'src',
    'src/renderer',
    'dist',
    'scripts',
    '.github/workflows',
    'docs'
  ];

  if (config.desktopFramework === 'tauri') {
    dirs.push('src-tauri', 'src-tauri/src', 'src-tauri/icons');
  } else {
    dirs.push('src/main', 'src/preload');
  }

  config.targetPlatforms.forEach(platform => {
    dirs.push(`dist/${platform}`);
  });

  // Add dependency folders with platform-specific subdirectories
  config.dependencyFolders.forEach(folder => {
    folder.platforms.forEach(platform => {
      dirs.push(`${folder.name}/${platform}`);
    });
  });

  for (const dir of dirs) {
    await fs.ensureDir(path.join(projectPath, dir));
  }
}

async function generateConfigFiles(projectPath: string, config: ProjectConfig) {
  // package.json
  const packageJson = {
    name: config.projectName,
    version: '1.0.0',
    description: 'Cross-platform desktop application',
    main: config.desktopFramework === 'electron' ? 'dist/main/index.js' : undefined,
    scripts: {
      dev: config.autoHotReload ? 'concurrently "npm:dev:*"' : 'npm run build && npm run start',
      'dev:build': 'tsc -w',
      'dev:start': config.desktopFramework === 'electron' ? 'electron .' : 'tauri dev',
      build: 'tsc && npm run build:renderer',
      'build:renderer': config.hasUI ? 'vite build' : 'echo "No renderer build needed"',
      'build:all': 'npm run build && node scripts/build-all-platforms.js',
      'build:macos': 'node scripts/build-macos.js',
      'build:windows': 'node scripts/build-windows.js',
      'build:linux': 'node scripts/build-linux.js',
      'build:bsd': 'node scripts/build-bsd.js',
      ...(config.buildUniversalMacOS ? { 'build:macos:universal': 'node scripts/build-macos-universal.js' } : {}),
      ...(config.buildUniversalWindows ? { 'build:windows:universal': 'node scripts/build-windows-universal.js' } : {}),
      ...(config.buildUniversalBSD ? { 'build:bsd:universal': 'node scripts/build-bsd-universal.js' } : {}),
      start: config.desktopFramework === 'electron' ? 'electron .' : 'tauri dev',
      lint: 'eslint src --ext .ts,.tsx'
    },
    dependencies: {} as Record<string, string>,
    devDependencies: {
      typescript: config.language === 'typescript' ? config.moduleVersions.typescript : undefined,
      '@types/node': 'latest',
      concurrently: config.autoHotReload ? 'latest' : undefined,
      'cross-env': 'latest',
      eslint: 'latest',
      '@typescript-eslint/parser': config.language === 'typescript' ? 'latest' : undefined,
      '@typescript-eslint/eslint-plugin': config.language === 'typescript' ? 'latest' : undefined
    } as Record<string, string | undefined>,
    author: '',
    license: 'MIT'
  };

  if (config.desktopFramework === 'electron') {
    (packageJson.devDependencies as Record<string, string>)['electron'] = config.moduleVersions.electron;
    (packageJson.devDependencies as Record<string, string>)['electron-builder'] = config.moduleVersions['electron-builder'];
  } else if (config.desktopFramework === 'tauri') {
    (packageJson.devDependencies as Record<string, string>)['@tauri-apps/cli'] = config.moduleVersions['tauri'];
    (packageJson.dependencies as Record<string, string>)['@tauri-apps/api'] = config.moduleVersions['tauri-apps-api'];
  }

  if (config.hasUI) {
    (packageJson.devDependencies as Record<string, string>)['vite'] = config.moduleVersions.vite;

    if (config.uiFramework === 'react') {
      (packageJson.dependencies as Record<string, string>)['react'] = config.moduleVersions.react;
      (packageJson.dependencies as Record<string, string>)['react-dom'] = config.moduleVersions.react;
      (packageJson.devDependencies as Record<string, string>)['@vitejs/plugin-react'] = 'latest';
      (packageJson.devDependencies as Record<string, string>)['@types/react'] = 'latest';
      (packageJson.devDependencies as Record<string, string>)['@types/react-dom'] = 'latest';
    } else if (config.uiFramework === 'vue') {
      (packageJson.dependencies as Record<string, string>)['vue'] = config.moduleVersions.vue;
      (packageJson.devDependencies as Record<string, string>)['@vitejs/plugin-vue'] = 'latest';
    }

    if (config.designSystem?.includes('tailwind')) {
      (packageJson.devDependencies as Record<string, string>)['tailwindcss'] = config.moduleVersions.tailwind || '^3.4.0';
      (packageJson.devDependencies as Record<string, string>)['autoprefixer'] = 'latest';
      (packageJson.devDependencies as Record<string, string>)['postcss'] = 'latest';
    }

    if (config.designSystem === 'material ui (mui)') {
      (packageJson.dependencies as Record<string, string>)['@mui/material'] = 'latest';
      (packageJson.dependencies as Record<string, string>)['@emotion/react'] = 'latest';
      (packageJson.dependencies as Record<string, string>)['@emotion/styled'] = 'latest';
    } else if (config.designSystem === 'chakra ui') {
      (packageJson.dependencies as Record<string, string>)['@chakra-ui/react'] = 'latest';
      (packageJson.dependencies as Record<string, string>)['@emotion/react'] = 'latest';
      (packageJson.dependencies as Record<string, string>)['@emotion/styled'] = 'latest';
      (packageJson.dependencies as Record<string, string>)['framer-motion'] = 'latest';
    } else if (config.designSystem === 'ant design') {
      (packageJson.dependencies as Record<string, string>)['antd'] = 'latest';
    } else if (config.designSystem === 'bootstrap') {
      (packageJson.dependencies as Record<string, string>)['bootstrap'] = 'latest';
    } else if (config.designSystem === 'sass') {
      (packageJson.devDependencies as Record<string, string>)['sass'] = 'latest';
    } else if (config.designSystem === 'fluent ui') {
      (packageJson.dependencies as Record<string, string>)['@fluentui/react'] = 'latest';
    }
  }

  await fs.writeJSON(path.join(projectPath, 'package.json'), packageJson, { spaces: 2 });

  // tsconfig.json
  const tsConfig: any = {
    compilerOptions: {
      target: 'ES2020',
      module: 'commonjs',
      lib: config.hasUI ? ['ES2020', 'DOM', 'DOM.Iterable'] : ['ES2020'],
      outDir: './dist',
      rootDir: './src',
      strict: true,
      esModuleInterop: true,
      skipLibCheck: true,
      forceConsistentCasingInFileNames: true,
      resolveJsonModule: true,
      moduleResolution: 'node',
      declaration: true,
      declarationMap: true,
      sourceMap: true
    },
    include: ['src/**/*'],
    exclude: ['node_modules', 'dist']
  };

  // Add JSX support for React/Vue
  if (config.hasUI && (config.uiFramework === 'react' || config.uiFramework === 'vue')) {
    tsConfig.compilerOptions.jsx = config.uiFramework === 'react' ? 'react-jsx' : 'preserve';
  }

  await fs.writeJSON(path.join(projectPath, 'tsconfig.json'), tsConfig, { spaces: 2 });

  // Platform-specific tsconfig files
  for (const platform of config.targetPlatforms) {
    const platformTsConfig = {
      extends: './tsconfig.json',
      compilerOptions: {
        outDir: `./dist/${platform}`
      }
    };
    await fs.writeJSON(
      path.join(projectPath, `tsconfig.${platform}.json`),
      platformTsConfig,
      { spaces: 2 }
    );
  }

  // .gitignore
  const gitignore = `
node_modules/
dist/
*.log
.DS_Store
.env
.env.local
coverage/
build/
*.tsbuildinfo
`.trim();

  await fs.writeFile(path.join(projectPath, '.gitignore'), gitignore);

  // Vite configuration
  if (config.hasUI) {
    let viteConfig = `import { defineConfig } from 'vite';
`;

    if (config.uiFramework === 'react') {
      viteConfig += `import react from '@vitejs/plugin-react';

export default defineConfig({
  plugins: [react()],
  base: './',
  build: {
    outDir: 'dist/renderer',
    emptyOutDir: true
  },
  server: {
    port: 5173
  }
});
`;
    } else if (config.uiFramework === 'vue') {
      viteConfig += `import vue from '@vitejs/plugin-vue';

export default defineConfig({
  plugins: [vue()],
  base: './',
  build: {
    outDir: 'dist/renderer',
    emptyOutDir: true
  },
  server: {
    port: 5173
  }
});
`;
    } else {
      viteConfig += `
export default defineConfig({
  base: './',
  build: {
    outDir: 'dist/renderer',
    emptyOutDir: true
  },
  server: {
    port: 5173
  }
});
`;
    }

    await fs.writeFile(path.join(projectPath, 'vite.config.mjs'), viteConfig);
  }

  // Tailwind configuration
  if (config.designSystem?.includes('tailwind')) {
    const tailwindConfig = `/** @type {import('tailwindcss').Config} */
module.exports = {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {},
  },
  plugins: [],
}
`;
    await fs.writeFile(path.join(projectPath, 'tailwind.config.js'), tailwindConfig);

    const postcssConfig = `module.exports = {
  plugins: {
    tailwindcss: {},
    autoprefixer: {},
  },
}
`;
    await fs.writeFile(path.join(projectPath, 'postcss.config.js'), postcssConfig);
  }

  // README.md initial
  const readme = "# " + config.projectName + "\n\n" +
    "Generated with Cross-Platform Desktop App Template Generator v2\n\n" +
    "## Features\n" +
    "- Language: " + config.language + "\n" +
    "- Backend: " + config.backend + "\n" +
    "- Desktop Framework: " + config.desktopFramework + "\n" +
    "- UI Framework: " + (config.uiFramework || 'None') + "\n" +
    "- Design System: " + (config.designSystem || 'None') + "\n\n" +
    "## Getting Started\n\n" +
    "```bash\n" +
    "npm install\n" +
    "npm run dev\n" +
    "```\n\n" +
    "See [docs/README.md](docs/README.md) for complete documentation.\n";

  await fs.writeFile(path.join(projectPath, 'README.md'), readme);

  // NSIS script for universal installer JRE detection
  if (config.buildUniversalWindows) {
    const jreConfig = config.dependencyFolders.find(f => f.name.toLowerCase() === 'jre');
    const nsisCustomScript = `
!macro customInstall
  ${jreConfig ? `
  DetailPrint "Detecting architecture for JRE installation..."
  \${If} \${IsNativeAMD64}
    SetOutPath "$INSTDIR\\jre"
    File /r "jre\\windows_x64\\*"
  \${ElseIf} \${IsNativeARM64}
    SetOutPath "$INSTDIR\\jre"
    File /r "jre\\windows_arm64\\*"
  \${ElseIf} \${IsNativeIA32}
    SetOutPath "$INSTDIR\\jre"
    File /r "jre\\windows_ia32\\*"
  \${EndIf}
  ` : ''}
!macroend
    `.trim();
    await fs.ensureDir(path.join(projectPath, 'build'));
    await fs.writeFile(path.join(projectPath, 'build/installer.nsh'), nsisCustomScript);
  }
}

async function generateSourceFiles(projectPath: string, config: ProjectConfig) {
  // Main process
  const mainProcess = `
import { app, BrowserWindow${config.secureIPC ? ', ipcMain' : ''} } from 'electron';
import * as path from 'path';

let mainWindow: BrowserWindow | null = null;

function createWindow() {
  mainWindow = new BrowserWindow({
    width: 1200,
    height: 800,
    webPreferences: {
      preload: path.join(__dirname, '../preload/index.js'),
      contextIsolation: true,
      nodeIntegration: false,
      ${config.secureIPC ? 'sandbox: true' : ''}
    }
  });

  if (process.env.NODE_ENV === 'development') {
    mainWindow.loadURL('http://localhost:5173');
    mainWindow.webContents.openDevTools();
  } else {
    mainWindow.loadFile(path.join(__dirname, '../renderer/index.html'));
  }

  mainWindow.on('closed', () => {
    mainWindow = null;
  });
}

app.whenReady().then(createWindow);

app.on('window-all-closed', () => {
  if (process.platform !== 'darwin') {
    app.quit();
  }
});

app.on('activate', () => {
  if (mainWindow === null) {
    createWindow();
  }
});

${config.secureIPC ? `
// Secure IPC handlers
ipcMain.handle('ping', async () => {
  return 'pong';
});
` : ''}
`.trim();

  if (config.desktopFramework === 'electron') {
    await fs.writeFile(
      path.join(projectPath, 'src/main/index.ts'),
      mainProcess
    );
  }

  // Preload script (always create for Electron)
  if (config.desktopFramework === 'electron') {
    const preloadScript = `
import { contextBridge${config.secureIPC ? ', ipcRenderer' : ''} } from 'electron';

${config.secureIPC ? `
contextBridge.exposeInMainWorld('electronAPI', {
  ping: () => ipcRenderer.invoke('ping')
});
` : `
// Preload script - add your context bridge APIs here
`}
`.trim();

    await fs.writeFile(
      path.join(projectPath, 'src/preload/index.ts'),
      preloadScript
    );
  }

  // Renderer
  if (config.hasUI && config.uiFramework === 'react') {
    const appTsx = `
import React from 'react';

function App() {
  return (
    <div className="app">
      <h1>Welcome to ${config.projectName}</h1>
      <p>Your cross-platform desktop app is ready!</p>
    </div>
  );
}

export default App;
`.trim();

    const mainTsx = `
import React from 'react';
import ReactDOM from 'react-dom/client';
import App from './App';
import './index.css';

ReactDOM.createRoot(document.getElementById('root')!).render(
  <React.StrictMode>
    <App />
  </React.StrictMode>
);
`.trim();

    await fs.writeFile(path.join(projectPath, 'src/renderer/App.tsx'), appTsx);
    await fs.writeFile(path.join(projectPath, 'src/renderer/main.tsx'), mainTsx);
  } else if (config.hasUI && config.uiFramework === 'vue') {
    const appVue = `
<script setup lang="ts">
// Welcome to ${config.projectName}
</script>

<template>
  <div class="app">
    <h1>Welcome to {{ '${config.projectName}' }}</h1>
    <p>Your cross-platform desktop app with Vue is ready!</p>
  </div>
</template>

<style scoped>
.app {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  height: 100vh;
}
</style>
`.trim();

    const mainTs = `
import { createApp } from 'vue';
import App from './App.vue';
import './index.css';

createApp(App).mount('#root');
`.trim();

    await fs.writeFile(path.join(projectPath, 'src/renderer/App.vue'), appVue);
    await fs.writeFile(path.join(projectPath, 'src/renderer/main.ts'), mainTs);
  } else if (config.hasUI && config.uiFramework === 'vanilla') {
    const mainJs = `
document.querySelector('#root')!.innerHTML = \`
  <div class="app">
    <h1>Welcome to ${config.projectName}</h1>
    <p>Your cross-platform desktop app with Vanilla JS is ready!</p>
  </div>
\`;
`.trim();
    await fs.writeFile(path.join(projectPath, 'src/renderer/main.ts'), mainJs);
  }

  // index.html
  const html = `
<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>${config.projectName}</title>
</head>
<body>
    <div id="root"></div>
    <script type="module" src="/src/renderer/main.${config.language === 'typescript' ? 'tsx' : 'js'}"></script>
</body>
</html>
`.trim();
  await fs.writeFile(path.join(projectPath, 'index.html'), html);

  // Tauri/Rust Source Files
  if (config.language === 'rust' || config.desktopFramework === 'tauri') {
    const cargoToml = `
[package]
name = "${config.projectName}"
version = "0.1.0"
description = "A Tauri App"
authors = ["you"]
edition = "2021"
rust-version = "1.60"

[build-dependencies]
tauri-build = "1.4"

[dependencies]
tauri = { version = "1.4", features = ["shell-open"] }
serde = { version = "1.0", features = ["derive"] }
serde_json = "1.0"

[features]
# this feature is used for production builds or when \`devPath\` points to the filesystem
# DO NOT REMOVE!!
custom-protocol = ["tauri/custom-protocol"]
`.trim();

    const mainRust = `
// Prevents additional console window on Windows in release, DO NOT REMOVE!!
#![cfg_attr(not(debug_assertions), windows_subsystem = "windows")]

fn main() {
  tauri::Builder::default()
    .run(tauri::generate_context!())
    .expect("error while running tauri application");
}
`.trim();

    const tauriConfig = `
{
  "build": {
    "beforeDevCommand": "npm run dev",
    "beforeBuildCommand": "npm run build",
    "devPath": "http://localhost:5173",
    "distDir": "../dist/renderer"
  },
  "package": {
    "productName": "${config.projectName}",
    "version": "0.1.0"
  },
  "tauri": {
    "allowlist": {
      "all": true
    },
    "bundle": {
      "active": true,
      "category": "DeveloperTool",
      "copyright": "",
      "externalBin": [],
      "icon": [
        "icons/32x32.png",
        "icons/128x128.png",
        "icons/128x128@2x.png",
        "icons/icon.icns",
        "icons/icon.ico"
      ],
      "identifier": "com.${config.projectName}.app",
      "longDescription": "",
      "macOS": {
        "entitlements": null,
        "exceptionDomain": "",
        "frameworks": [],
        "signingIdentity": null,
        "providerBundleIdentifier": null
      },
      "resources": [],
      "shortDescription": "",
      "targets": "all",
      "windows": {
        "certificateThumbprint": null,
        "digestAlgorithm": "sha256",
        "timestampServer": ""
      }
    },
    "security": {
      "csp": null
    },
    "updater": {
      "active": false
    },
    "windows": [
      {
        "fullscreen": false,
        "height": 600,
        "resizable": true,
        "title": "${config.projectName}",
        "width": 800
      }
    ]
  }
}
`.trim();

    await fs.ensureDir(path.join(projectPath, 'src-tauri'));
    await fs.ensureDir(path.join(projectPath, 'src-tauri/src'));
    await fs.writeFile(path.join(projectPath, 'src-tauri/Cargo.toml'), cargoToml);
    await fs.writeFile(path.join(projectPath, 'src-tauri/src/main.rs'), mainRust);
    await fs.writeFile(path.join(projectPath, 'src-tauri/tauri.conf.json'), tauriConfig);
  }

  // Generate CSS file
  let cssContent = '';
  if (config.designSystem?.includes('tailwind')) {
    cssContent = `
@tailwind base;
@tailwind components;
@tailwind utilities;

.app {
  @apply min-h-screen flex flex-col items-center justify-center bg-gray-100;
}

h1 {
  @apply text-4xl font-bold text-blue-600 mb-4;
}

p {
  @apply text-lg text-gray-600;
}
`.trim();
  } else {
    cssContent = `
* {
  margin: 0;
  padding: 0;
  box-sizing: border-box;
}

body {
  font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Oxygen, Ubuntu, Cantarell, 'Open Sans', 'Helvetica Neue', sans-serif;
  background-color: #f0f2f5;
}

.app {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  height: 100vh;
}

h1 {
  color: #1890ff;
  margin-bottom: 1rem;
  font-size: 2.5rem;
}

p {
  font-size: 1.25rem;
}
`.trim();
  }

  await fs.writeFile(path.join(projectPath, 'src/renderer/index.css'), cssContent);
}

async function generateBuildScripts(projectPath: string, config: ProjectConfig) {
  // Multi-platform build script
  const buildAllScript = `
const { execSync } = require('child_process');
const platforms = ${JSON.stringify(config.targetPlatforms)};

platforms.forEach(platform => {
  console.log(\`Building for \${platform}...\`);
  try {
    execSync(\`npm run build -- --platform=\${platform}\`, { stdio: 'inherit' });
  } catch (error) {
    console.error(\`Failed to build for \${platform}\`, error);
  }
});
`.trim();

  await fs.writeFile(
    path.join(projectPath, 'scripts/build-all-platforms.js'),
    buildAllScript
  );

  // Platform-specific installers
  const winInstallerScript = `
const builder = require('electron-builder');

builder.build({
  targets: builder.Platform.WINDOWS.createTarget(['nsis'], builder.Arch.x64, builder.Arch.ia32, builder.Arch.arm64),
  config: {
    appId: 'com.${config.projectName}.app',
    productName: '${config.projectName}',
    directories: {
      output: 'dist/installers/windows'
    },
    win: {
      target: [{
        target: 'nsis',
        arch: ['x64', 'ia32', 'arm64']
      }]
    }
  }
}).then(() => {
  console.log('Windows installer created!');
}).catch(error => {
  console.error('Error creating Windows installer:', error);
});
`.trim();

  await fs.writeFile(
    path.join(projectPath, 'scripts/build-windows.js'),
    winInstallerScript
  );

  const macInstallerScript = `
const builder = require('electron-builder');

builder.build({
  targets: builder.Platform.MAC.createTarget(['dmg', 'pkg'], builder.Arch.x64, builder.Arch.arm64),
  config: {
    appId: 'com.${config.projectName}.app',
    productName: '${config.projectName}',
    directories: {
      output: 'dist/installers/macos'
    },
    mac: {
      target: ['dmg', 'pkg'],
      arch: ['x64', 'arm64']
    }
  }
}).then(() => {
  console.log('macOS installer created!');
}).catch(error => {
  console.error('Error creating macOS installer:', error);
});
`.trim();

  await fs.writeFile(
    path.join(projectPath, 'scripts/build-macos.js'),
    macInstallerScript
  );

  const linuxInstallerScript = `
const builder = require('electron-builder');

builder.build({
  targets: builder.Platform.LINUX.createTarget(['AppImage', 'deb', 'rpm'], builder.Arch.x64, builder.Arch.arm64),
  config: {
    appId: 'com.${config.projectName}.app',
    productName: '${config.projectName}',
    directories: {
      output: 'dist/installers/linux'
    },
    linux: {
      target: ['AppImage', 'deb', 'rpm'],
      arch: ['x64', 'arm64']
    }
  }
}).then(() => {
  console.log('Linux installer created!');
}).catch(error => {
  console.error('Error creating Linux installer:', error);
});
`.trim();

  await fs.writeFile(
    path.join(projectPath, 'scripts/build-linux.js'),
    linuxInstallerScript
  );

  // BSD installer script
  const bsdInstallerScript = `
const builder = require('electron-builder');

builder.build({
  targets: builder.Platform.LINUX.createTarget(['tar.gz'], builder.Arch.x64, builder.Arch.arm64),
  config: {
    appId: 'com.${config.projectName}.app',
    productName: '${config.projectName}',
    directories: {
      output: 'dist/installers/bsd'
    },
    linux: {
      target: ['tar.gz'],
      arch: ['x64', 'arm64']
    }
  }
}).then(() => {
  console.log('BSD package created!');
}).catch(error => {
  console.error('Error creating BSD installer:', error);
});
`.trim();

  await fs.writeFile(
    path.join(projectPath, 'scripts/build-bsd.js'),
    bsdInstallerScript
  );

  // Universal installer scripts
  if (config.buildUniversalMacOS) {
    const macExtraResources = config.dependencyFolders.map(folder => ({
      from: `${folder.name}/macos_\${arch}`,
      to: folder.name,
      filter: ['**/*']
    }));

    const macUniversalScript = `
const builder = require('electron-builder');

builder.build({
  targets: builder.Platform.MAC.createTarget(['dmg'], builder.Arch.universal),
  config: {
    appId: 'com.${config.projectName}.app',
    productName: '${config.projectName}',
    directories: {
      output: 'dist/installers/macos-universal'
    },
    mac: {
      target: 'dmg',
      arch: 'universal'
    },
    extraResources: ${JSON.stringify(macExtraResources, null, 2)}
  }
}).then(() => {
  console.log('macOS Universal installer created!');
}).catch(error => {
  console.error('Error creating macOS Universal installer:', error);
});
`.trim();

    await fs.writeFile(
      path.join(projectPath, 'scripts/build-macos-universal.js'),
      macUniversalScript
    );
  }

  if (config.buildUniversalWindows) {
    const winExtraResources = config.dependencyFolders.map(folder => ({
      from: `${folder.name}/windows_\${arch}`,
      to: folder.name,
      filter: ['**/*']
    }));

    const winUniversalScript = `
const builder = require('electron-builder');
const fs = require('fs');
const path = require('path');

// Manually handle x32 to ia32 mapping for electron-builder
const foldersToCheck = ${JSON.stringify(config.dependencyFolders.map(f => f.name))};
foldersToCheck.forEach(folder => {
  const x32Path = path.join(process.cwd(), folder, 'windows_x32');
  const ia32Path = path.join(process.cwd(), folder, 'windows_ia32');
  
  if (fs.existsSync(x32Path) && !fs.existsSync(ia32Path)) {
    console.log(\`Creating symlink for \${folder}: x32 -> ia32\`);
    try {
      fs.symlinkSync(x32Path, ia32Path, 'junction');
    } catch (e) {
      console.error(\`Failed to create symlink for \${folder}\`, e);
    }
  }
});

builder.build({
  targets: builder.Platform.WINDOWS.createTarget(['nsis'], builder.Arch.x64, builder.Arch.ia32, builder.Arch.arm64),
  config: {
    appId: 'com.${config.projectName}.app',
    productName: '${config.projectName}',
    directories: {
      output: 'dist/installers/windows-universal'
    },
    win: {
      target: [{
        target: 'nsis',
        arch: ['x64', 'ia32', 'arm64']
      }]
    },
    extraResources: ${JSON.stringify(winExtraResources, null, 2)},
    nsis: {
      createStartMenuShortcut: true,
      include: 'build/installer.nsh'
    }
  }
}).then(() => {
  console.log('Windows Universal installer created!');
}).catch(error => {
  console.error('Error creating Windows Universal installer:', error);
});
`.trim();

    await fs.writeFile(
      path.join(projectPath, 'scripts/build-windows-universal.js'),
      winUniversalScript
    );
  }

  if (config.buildUniversalBSD) {
    const bsdUniversalScript = `
const builder = require('electron-builder');

// BSD universal build with architecture detection
builder.build({
  targets: builder.Platform.LINUX.createTarget(['tar.gz'], builder.Arch.x64, builder.Arch.arm64),
  config: {
    appId: 'com.${config.projectName}.app',
    productName: '${config.projectName}',
    directories: {
      output: 'dist/installers/bsd-universal'
    },
    linux: {
      target: ['tar.gz'],
      arch: ['x64', 'arm64']
    }
  }
}).then(() => {
  console.log('BSD Universal package created!');
}).catch(error => {
  console.error('Error creating BSD Universal installer:', error);
});
`.trim();

    await fs.writeFile(
      path.join(projectPath, 'scripts/build-bsd-universal.js'),
      bsdUniversalScript
    );
  }
}

async function generateGitHubActions(projectPath: string, config: ProjectConfig) {
  const platformMap = {
    macos_x64: { os: 'macos-latest', platform: 'macos', arch: 'x64' },
    macos_arm64: { os: 'macos-latest', platform: 'macos', arch: 'arm64' },
    windows_x64: { os: 'windows-latest', platform: 'windows', arch: 'x64' },
    windows_arm64: { os: 'windows-latest', platform: 'windows', arch: 'arm64' },
    windows_x32: { os: 'windows-latest', platform: 'windows', arch: 'ia32' },
    linux_x64: { os: 'ubuntu-latest', platform: 'linux', arch: 'x64' },
    linux_arm64: { os: 'ubuntu-latest', platform: 'linux', arch: 'arm64' },
    bsd_x64: { os: 'ubuntu-latest', platform: 'bsd', arch: 'x64' },
    bsd_arm64: { os: 'ubuntu-latest', platform: 'bsd', arch: 'arm64' },
    bsd_x32: { os: 'ubuntu-latest', platform: 'bsd', arch: 'ia32' }
  };

  const matrixEntries: string[] = [];
  config.targetPlatforms.forEach(platform => {
    const entry = platformMap[platform as keyof typeof platformMap];
    if (entry) {
      matrixEntries.push(`          - os: ${entry.os}\n            platform: ${entry.platform}\n            arch: ${entry.arch}`);
    }
  });

  const workflow = `
name: Build and Release

on:
  push:
    tags:
      - 'v*'

jobs:
  build:
    strategy:
      matrix:
        include:
${matrixEntries.join('\n')}

    runs-on: \${{ matrix.os }}

    steps:
      - name: Checkout Code
        uses: actions/checkout@v3

      - name: Setup Node.js
        uses: actions/setup-node@v3
        with:
          node-version: 18

      - name: Install Dependencies
        run: npm ci

      - name: Build Application
        run: npm run build:\${{ matrix.platform }}

      - name: Upload Artifacts
        uses: actions/upload-artifact@v3
        with:
          name: \${{ matrix.platform }}-\${{ matrix.arch }}-installer
          path: dist/installers/\${{ matrix.platform }}/*

${config.buildUniversalMacOS || config.buildUniversalWindows || config.buildUniversalBSD ? `
  build-universal:
    needs: build
    strategy:
      matrix:
        include:${config.buildUniversalMacOS ? `
          - os: macos-latest
            platform: macos
            script: build:macos:universal` : ''}${config.buildUniversalWindows ? `
          - os: windows-latest
            platform: windows
            script: build:windows:universal` : ''}${config.buildUniversalBSD ? `
          - os: ubuntu-latest
            platform: bsd
            script: build:bsd:universal` : ''}

    runs-on: \${{ matrix.os }}

    steps:
      - name: Checkout Code
        uses: actions/checkout@v3

      - name: Setup Node.js
        uses: actions/setup-node@v3
        with:
          node-version: 18

      - name: Install Dependencies
        run: npm ci

      - name: Build Universal Installer
        run: npm run \${{ matrix.script }}

      - name: Upload Artifacts
        uses: actions/upload-artifact@v3
        with:
          name: \${{ matrix.platform }}-universal-installer
          path: dist/installers/\${{ matrix.platform }}-universal/*
` : ''}

  release:
    needs: ${config.buildUniversalMacOS || config.buildUniversalWindows || config.buildUniversalBSD ? '[build, build-universal]' : 'build'}
    runs-on: ubuntu-latest
    steps:
      - name: Download Artifacts
        uses: actions/download-artifact@v3

      - name: Create Release
        uses: softprops/action-gh-release@v1
        with:
          files: |
            **/*.dmg
            **/*.pkg
            **/*.exe
            **/*.AppImage
            **/*.deb
            **/*.rpm
        env:
          GITHUB_TOKEN: \${{ secrets.GITHUB_TOKEN }}
`.trim();

  await fs.writeFile(
    path.join(projectPath, '.github/workflows/build.yml'),
    workflow
  );
}

async function generateDocumentation(projectPath: string, config: ProjectConfig) {
  const docs = `# ${config.projectName} - Complete Documentation

## Table of Contents
1. [Introduction](#introduction)
2. [Architecture](#architecture)
3. [Development](#development)
4. [Building](#building)
5. [Deployment](#deployment)
6. [Configuration](#configuration)
7. [Troubleshooting](#troubleshooting)

## Introduction
Welcome to ${config.projectName}! This project is a cross-platform desktop application built with ${config.desktopFramework?.toUpperCase()} and ${config.uiFramework || 'Vanilla UI'}.

### Key Specs
- **Language**: ${config.language}
- **Backend**: ${config.backend}
- **UI Framework**: ${config.uiFramework || 'Vanilla'}
- **Design System**: ${config.designSystem || 'None'}
- **Auto Hot Reload**: ${config.autoHotReload ? 'Enabled' : 'Disabled'}

### Target Platforms
${config.targetPlatforms.map(p => `- ${p}`).join('\n')}

## Architecture

\`\`\`
${config.projectName}/
├── src/
│   ├── main/          # Main process (Electron/Tauri)
│   ├── preload/       # Preload scripts (Electron)
│   └── renderer/      # UI / Component code
├── scripts/           # Build scripts
├── .github/workflows/ # CI/CD
└── docs/              # Documentation
\`\`\`

### Main Process
The main process handles system-level operations, window management, and native APIs.

### Renderer Process
The renderer process runs your UI code in an isolated environment.

${config.secureIPC ? `
### Secure IPC
This project uses context isolation and secure IPC handlers to communicate between processes.
` : ''}

## Development

### Prerequisites
- Node.js (v16+)
- npm or yarn

### Setup
\`\`\`bash
npm install
\`\`\`

### Development Mode
\`\`\`bash
npm run dev
\`\`\`

${config.autoHotReload ? `
Auto hot reload is enabled. Changes will automatically refresh the application.
` : ''}

### Testing
\`\`\`bash
npm test
\`\`\`

### Linting
\`\`\`bash
npm run lint
\`\`\`

## Building

### Build All Platforms
\`\`\`bash
npm run build:all
\`\`\`

### Platform-Specific Builds
\`\`\`bash
npm run build:macos
npm run build:windows
npm run build:linux
npm run build:bsd
\`\`\`

### Output Locations
Built applications are placed in \`dist/installers/<platform>/\`

### Universal Installers
${config.buildUniversalMacOS ? '- **macOS Universal**: Builds a single installer for both Intel (x64) and Apple Silicon (arm64)' : ''}
${config.buildUniversalWindows ? '- **Windows Universal**: Builds a multi-architecture installer with JRE selection' : ''}
${config.buildUniversalBSD ? '- **BSD Universal**: Builds a single package for x64 and arm64 architectures' : ''}

### Cross-Platform Dependencies
${config.dependencyFolders.length > 0 ? `
The following dependency folders have been created with platform-specific subdirectories:
${config.dependencyFolders.map(f => `- **${f.name}**: Contains subfolders for ${f.platforms.join(', ')}`).join('\n')}

Place your platform-specific binaries (like JREs or native libraries) in the corresponding subdirectories.
` : 'No additional dependency folders configured.'}

## Deployment

### GitHub Actions
A complete CI/CD workflow is included in \`.github/workflows/build.yml\`.

- Automatically builds on tag push (v*)
- Uploads installers as artifacts
- Publishes releases automatically on git tags

### Manual Release
1. Tag your release: \`git tag v1.0.0\`
2. Push the tag: \`git push origin v1.0.0\`
3. GitHub Actions will handle the rest

## Configuration

### Module Versions
Current module versions:
${Object.entries(config.moduleVersions).map(([k, v]) => `- ${k}: ${v}`).join('\n')}

### Customization
Edit \`package.json\` to customize dependencies and scripts.

### Environment Variables
Create a \`.env\` file for environment-specific configuration.

## Troubleshooting

**Build failures**: Ensure all dependencies are installed with \`npm ci\`

**Platform-specific issues**: Check platform requirements in electron-builder or Tauri docs

---
Generated by Antigravity Template Generator
`.trim();

  await fs.writeFile(
    path.join(projectPath, 'docs/README.md'),
    docs
  );

  // API Documentation
  const apiDocs = `# API Documentation

## Main Process API

### Window Management
- \`createWindow()\` - Creates the main application window

${config.secureIPC ? `
## IPC API

### Exposed APIs
- \`electronAPI.ping()\` - Test IPC communication
  - Returns: \`Promise<'pong'>\`

### Adding New IPC Handlers

1. Add handler in \`src/main/index.ts\`:
\`\`\`typescript
ipcMain.handle('myHandler', async (event, arg) => {
  // Handle request
  return result;
});
\`\`\`

2. Expose in \`src/preload/index.ts\`:
\`\`\`typescript
contextBridge.exposeInMainWorld('electronAPI', {
  myMethod: (arg) => ipcRenderer.invoke('myHandler', arg)
});
\`\`\`

3. Use in renderer:
\`\`\`typescript
const result = await window.electronAPI.myMethod(arg);
\`\`\`
` : ''}

## Build API

### Scripts
- \`npm run build\` - Build TypeScript sources
- \`npm run build:all\` - Build for all platforms
- \`npm run build:<platform>\` - Build for specific platform

### Custom Build Targets
Edit \`scripts/build-<platform>.js\` to customize build configuration.
`.trim();

  await fs.writeFile(
    path.join(projectPath, 'docs/API.md'),
    apiDocs
  );
}

main();