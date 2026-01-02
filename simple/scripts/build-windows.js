const builder = require('electron-builder');

builder.build({
  targets: builder.Platform.WINDOWS.createTarget(['nsis'], builder.Arch.x64, builder.Arch.ia32, builder.Arch.arm64),
  config: {
    appId: 'com.simple.app',
    productName: 'simple',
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