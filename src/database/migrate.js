require('dotenv').config();

const { close, initializeDatabase } = require('.');

initializeDatabase()
  .then(() => close())
  .then(() => {
    console.log('Database migrated successfully.');
    process.exit(0);
  })
  .catch((error) => {
    console.error('Migration failed:', error);
    process.exit(1);
  });
