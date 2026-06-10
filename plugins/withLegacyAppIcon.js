/**
 * withLegacyAppIcon
 *
 * Expo config plugin that backfills the legacy `AppIcon.appiconset` with a
 * 1024×1024 PNG + filename entry after `expo prebuild`. When `expo.ios.icon`
 * is set to a `.icon` folder (iOS 26 Liquid Glass), the prebuild flow skips
 * populating the legacy appiconset — Xcode then warns "missing icon for
 * primary app icon set". We don't currently ship below iOS 26 (deployment
 * target is 26.0 in app.json), so this is purely a belt + suspenders
 * silence: if the deployment target ever drops, the fallback is already
 * wired.
 */
const { withDangerousMod } = require('@expo/config-plugins');
const fs = require('fs');
const path = require('path');

module.exports = function withLegacyAppIcon(config, options = {}) {
  const source = options.source || './assets/icon.png';

  return withDangerousMod(config, [
    'ios',
    async (cfg) => {
      const projectRoot = cfg.modRequest.projectRoot;
      const projectName = cfg.modRequest.projectName;
      const platformRoot = cfg.modRequest.platformProjectRoot;

      const setDir = path.join(
        platformRoot,
        projectName,
        'Images.xcassets',
        'AppIcon.appiconset'
      );
      if (!fs.existsSync(setDir)) {
        fs.mkdirSync(setDir, { recursive: true });
      }

      const srcPng = path.resolve(projectRoot, source);
      if (!fs.existsSync(srcPng)) {
        throw new Error(
          `withLegacyAppIcon: source PNG not found at ${srcPng}`
        );
      }

      const destPng = path.join(setDir, 'icon-1024.png');
      fs.copyFileSync(srcPng, destPng);

      const contents = {
        images: [
          {
            idiom: 'universal',
            platform: 'ios',
            size: '1024x1024',
            filename: 'icon-1024.png',
          },
        ],
        info: { version: 1, author: 'expo' },
      };
      fs.writeFileSync(
        path.join(setDir, 'Contents.json'),
        JSON.stringify(contents, null, 2) + '\n'
      );

      return cfg;
    },
  ]);
};
