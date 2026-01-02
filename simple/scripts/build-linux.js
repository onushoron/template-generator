const builder = require('electron-builder');

builder.build({
  targets: builder.Platform.LINUX.createTarget(['AppImage', 'deb', 'rpm'], builder.Arch.x64, builder.Arch.arm64),
  config: {
    appId: 'com.simple.app',
    productName: 'simple',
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