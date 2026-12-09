const path = require('path');

const { getDefaultConfig } = require('expo/metro-config');

/**
 * LangChain ships dual ESM/CJS builds. Metro prefers the ESM build, which has a
 * circular import between `@langchain/core`'s tracers and `langsmith` that
 * throws `Cannot access 'RunTree' before initialization` in the browser bundle.
 * Redirect these packages to their CJS builds, which use `require` and do not
 * hit the ESM temporal-dead-zone.
 */
const config = getDefaultConfig(__dirname);

const CJS_PACKAGES = ['@langchain/core', 'langsmith'];

function isCjsPackage(moduleName) {
  return CJS_PACKAGES.some(
    (name) => moduleName === name || moduleName.startsWith(`${name}/`)
  );
}

function resolveToCjs(context, moduleName) {
  const from = context.originModulePath
    ? path.dirname(context.originModulePath)
    : __dirname;
  try {
    return require.resolve(moduleName, { paths: [from] });
  } catch {
    return null;
  }
}

config.resolver.resolveRequest = (context, moduleName, platform) => {
  if (isCjsPackage(moduleName)) {
    const filePath = resolveToCjs(context, moduleName);
    if (filePath) {
      return { type: 'sourceFile', filePath };
    }
  }

  return context.resolveRequest(context, moduleName, platform);
};

module.exports = config;
