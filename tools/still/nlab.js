// node nlab.js SCRIPT.js [--out=DIR] [--arg=...] [--old=DIR] [--add=...] [--time=1]: see nlab-core.js; started through nrun.js
const a = process.argv.slice(2); require('./nrun.js')('nlab-core.js', a, { plain: a.some(x => x.startsWith('--old=')) });
