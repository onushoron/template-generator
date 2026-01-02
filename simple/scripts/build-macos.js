const builder = require('electron-builder');

builder.build({
  targets: builder.Platform.MAC.createTarget(['dmg', 'pkg'], builder.Arch.x64, builder.Arch.arm64),
  config: {
    appId: 'com.simple.app',
    productName: 'simple',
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