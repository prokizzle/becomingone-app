// Extends app.json with values that belong to your own Firebase and Google
// projects. Each one comes from the environment (a local .env file or EAS
// environment variables). Unset values keep the app.json defaults, and Google
// sign-in stays unconfigured.
const GOOGLE_SIGNIN_PLUGIN = '@react-native-google-signin/google-signin';

function withIosUrlScheme(plugins, iosUrlScheme) {
  if (!iosUrlScheme) return plugins;
  return plugins.map((plugin) =>
    Array.isArray(plugin) && plugin[0] === GOOGLE_SIGNIN_PLUGIN
      ? [plugin[0], { ...plugin[1], iosUrlScheme }]
      : plugin,
  );
}

module.exports = ({ config }) => ({
  ...config,
  ios: {
    ...config.ios,
    // EAS file variables resolve to a path on the build machine.
    googleServicesFile: process.env.GOOGLE_SERVICE_INFO_PLIST || config.ios.googleServicesFile,
  },
  android: {
    ...config.android,
    googleServicesFile: process.env.GOOGLE_SERVICES_JSON || config.android.googleServicesFile,
  },
  plugins: withIosUrlScheme(config.plugins, process.env.GOOGLE_IOS_URL_SCHEME),
  extra: {
    ...config.extra,
    googleWebClientId: process.env.GOOGLE_WEB_CLIENT_ID,
  },
});
