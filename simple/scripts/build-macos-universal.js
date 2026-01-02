const builder = require('electron-builder');

builder.build({
  targets: builder.Platform.MAC.createTarget(['dmg'], builder.Arch.universal),
  config: {
    appId: 'com.simple.app',
    productName: 'simple',
    directories: {
      output: 'dist/installers/macos-universal'
    },
    mac: {
      target: 'dmg',
      arch: 'universal'
    },
    extraResources: [
  {
    "from": "chkJre/macos_${arch}",
    "to": "chkJre",
    "filter": [
      "**/*"
    ]
  },
  {
    "from": "jre/macos_${arch}",
    "to": "jre",
    "filter": [
      "**/*"
    ]
  }
]
  }
}).then(() => {
  console.log('macOS Universal installer created!');
}).catch(error => {
  console.error('Error creating macOS Universal installer:', error);
});