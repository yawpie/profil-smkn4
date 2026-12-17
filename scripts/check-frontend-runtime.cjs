const assert = require('node:assert/strict');
const { accessSync, constants } = require('node:fs');

const [, , revision, port] = process.argv;
assert.notEqual(process.getuid(), 0, 'The frontend must run as a non-root user');
assert.equal(process.versions.node.split('.')[0], '24');
assert.equal(process.env.APP_REVISION, revision);
assert.equal(process.env.PORT, port);
accessSync('.next/cache', constants.W_OK);
accessSync('server.js', constants.R_OK);
