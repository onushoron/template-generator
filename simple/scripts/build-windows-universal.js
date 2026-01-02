const builder = require('electron-builder');
const fs = require('fs');
const path = require('path');

// Manually handle x32 to ia32 mapping for electron-builder
const foldersToCheck = ["chkJre","jre"];
foldersToCheck.forEach(folder => {
  const x32Path = path.join(process.cwd(), folder, 'windows_x32');
  const ia32Path = path.join(process.cwd(), folder, 'windows_ia32');
  
  if (fs.existsSync(x32Path) && !fs.existsSync(ia32Path)) {
    console.log(`Creating symlink for ${folder}: x32 -> ia32`);
    try {
      fs.symlinkSync(x32Path, ia32Path, 'junction');
    } catch (e) {
      console.error(`Failed to create symlink for ${folder}`, e);
    }
  }
});

builder.build({
  targets: builder.Platform.WINDOWS.createTarget(['nsis'], builder.Arch.x64, builder.Arch.ia32, builder.Arch.arm64),
  config: {
    appId: 'com.simple.app',
    productName: 'simple',
    directories: {
      output: 'dist/installers/windows-universal'
    },
    win: {
      target: [{
        target: 'nsis',
        arch: ['x64', 'ia32', 'arm64']
      }]
    },
    extraResources: [
  {
    "from": "chkJre/windows_${arch}",
    "to": "chkJre",
    "filter": [
      "**/*"
    ]
  },
  {
    "from": "jre/windows_${arch}",
    "to": "jre",
    "filter": [
      "**/*"
    ]
  }
],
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