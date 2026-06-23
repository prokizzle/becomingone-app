// Jest no-op for `react-native-url-polyfill/auto`.
//
// src/supabase/config.ts imports the auto-polyfill at module load. The real
// module reaches into react-native's Platform (Platform.Version), which is
// undefined under Jest and throws at evaluation time. jsdom already provides a
// global URL/URLSearchParams, so the polyfill is unnecessary in tests — mapped
// to this empty module via jest.config.js moduleNameMapper.
module.exports = {};
