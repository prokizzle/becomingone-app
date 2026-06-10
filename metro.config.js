// Standalone Metro config for BecomingOne.
//
// The app repo owns its copied local packages under ./packages, so Metro only
// needs to watch this repo and the local package directory.
//
// See: https://docs.expo.dev/guides/monorepos/

const { getSentryExpoConfig } = require('@sentry/react-native/metro');
const path = require('path');

const projectRoot = __dirname;

// getSentryExpoConfig wraps getDefaultConfig and wires the Sentry Metro
// serializer for source-map generation so JS stack frames are symbolicated
// in the Sentry UI.
const config = getSentryExpoConfig(projectRoot);

// Watch the local packages directory for native module changes.
config.watchFolders = [path.resolve(projectRoot, 'packages')];

// Resolve modules only from this repo.
config.resolver.nodeModulesPaths = [path.resolve(projectRoot, 'node_modules')];

// Prevent Metro from climbing above the repo root.
config.resolver.disableHierarchicalLookup = true;

module.exports = config;
