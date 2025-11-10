const { createConnection } = require('typeorm');
const dbConfig = require('./config/database');

// Importar entidades
const Template = require('./entity/Template');
const DynamicDataConfig = require('./entity/DynamicDataConfig');
const EventAppliedConfig = require('./entity/EventAppliedConfig');

let connectionPromise = null;

async function getConnectionPromise() {
  if (connectionPromise) return connectionPromise;

  const config = {
    ...dbConfig,
    entities: [Template, DynamicDataConfig, EventAppliedConfig]
  };

  connectionPromise = createConnection(config);
  return connectionPromise;
}

module.exports = { getConnectionPromise };
