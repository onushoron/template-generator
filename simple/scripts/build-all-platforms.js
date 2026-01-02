const { execSync } = require('child_process');
const platforms = ["macos_x64","macos_arm64","windows_x64","windows_arm64","windows_x32","linux_x64","linux_arm64","bsd_x64","bsd_arm64","bsd_x32"];

platforms.forEach(platform => {
  console.log(`Building for ${platform}...`);
  try {
    execSync(`npm run build -- --platform=${platform}`, { stdio: 'inherit' });
  } catch (error) {
    console.error(`Failed to build for ${platform}`, error);
  }
});