const path = require('node:path');

const { getDefaultConfig } = require('expo/metro-config');
const { withNativewind } = require('nativewind/metro');

/** @type {import('expo/metro-config').MetroConfig} */
const config = getDefaultConfig(__dirname);

if (!config.resolver.assetExts.includes('wasm')) {
  config.resolver.assetExts.push('wasm');
}

const enhanceMiddleware = config.server?.enhanceMiddleware;
config.server = {
  ...config.server,
  enhanceMiddleware: (middleware, metroServer) => {
    const enhancedMiddleware = enhanceMiddleware
      ? enhanceMiddleware(middleware, metroServer)
      : middleware;
    return (req, res, next) => {
      res.setHeader('Cross-Origin-Embedder-Policy', 'credentialless');
      res.setHeader('Cross-Origin-Opener-Policy', 'same-origin');
      return enhancedMiddleware(req, res, next);
    };
  },
};

const nativewindConfig = withNativewind(config);

/**
 * react-native-css (NativeWind v5) redirige todo `import ... from 'react-native'` a su propio
 * módulo de componentes con soporte de `className`. Ese módulo replica a mano las exportaciones
 * de React Native y en 3.1.0-rc.1 le falta `AssetRegistry` (RN 0.87+), por lo que expo-asset
 * falla con "Cannot read property 'getAssetByID' of undefined" y no cargan las fuentes de íconos.
 * Las librerías de node_modules no usan `className`: reciben el react-native real.
 */
const CARPETAS_CON_CSS = /[\\/]node_modules[\\/](react-native-css|nativewind)[\\/]/;
const resolverConCss = nativewindConfig.resolver.resolveRequest;
nativewindConfig.resolver.resolveRequest = (context, moduleName, platform) => {
  const desdeLibreria =
    context.originModulePath.includes(`${path.sep}node_modules${path.sep}`) &&
    !CARPETAS_CON_CSS.test(context.originModulePath);
  if (moduleName === 'react-native' && platform !== 'web' && desdeLibreria) {
    return context.resolveRequest(context, moduleName, platform);
  }
  return resolverConCss(context, moduleName, platform);
};

module.exports = nativewindConfig;
