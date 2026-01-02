const builder = require('electron-builder');

// BSD universal build with architecture detection
builder.build({
  targets: builder.Platform.LINUX.createTarget(['tar.gz'], builder.Arch.x64, builder.Arch.arm64),
  config: {
    appId: 'com.simple.app',
    productName: 'simple',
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