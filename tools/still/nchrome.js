require('./nrun.js')('nchrome-core.js', process.argv.slice(2), { stdio: ['ignore', 'inherit', process.env.NC_ERR ? 'inherit' : 'ignore'], limit: 560 });
