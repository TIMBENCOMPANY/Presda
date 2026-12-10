// Small test/build-script loader; no runtime dependency is shipped to the site.
const fs = require('node:fs');
const path = require('node:path');
const Module = require('node:module');
const ts = require('typescript');
const root = path.resolve(__dirname, '..');
const resolve = Module._resolveFilename;
Module._resolveFilename = function(name, parent, ...rest) {
  // Match Next's server compilation for Node-side rendering tests. Production
  // client/server boundary enforcement remains owned by the Next compiler.
  if (name === 'server-only') return resolve.call(this, 'next/dist/compiled/server-only/empty', parent, ...rest);
  return resolve.call(this, name.startsWith('@/') ? path.join(root, 'src', name.slice(2)) : name, parent, ...rest);
};
for (const extension of ['.ts', '.tsx']) {
  require.extensions[extension] = (module, filename) => module._compile(ts.transpileModule(fs.readFileSync(filename, 'utf8'), {
    compilerOptions: { module: ts.ModuleKind.CommonJS, jsx: ts.JsxEmit.ReactJSX, esModuleInterop: true, target: ts.ScriptTarget.ES2020 }
  }).outputText, filename);
}
