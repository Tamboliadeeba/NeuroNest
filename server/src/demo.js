// Demo mode (DEMO_MODE=true): a temporary database inside the server.
// Everything in it is erased whenever the server restarts.
const path = require('path');

process.env.MONGOMS_DOWNLOAD_DIR = path.join(__dirname, '../.mongo-bin');
const { MongoMemoryServer, MongoBinary } = require('mongodb-memory-server-core');

const download = () => MongoBinary.getPath();

const start = async () => {
  const server = await MongoMemoryServer.create({
    instance: { storageEngine: 'wiredTiger', args: ['--wiredTigerCacheSizeGB', '0.25'] }
  });
  return server.getUri('neuronest');
};

module.exports = { start, download };

// Run during the build, so the database program is ready before the server starts
if (require.main === module && process.env.DEMO_MODE === 'true') {
  download()
    .then(() => console.log('Demo database downloaded'))
    .catch(err => { console.error(err); process.exit(1); });
}
