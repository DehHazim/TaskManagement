require('dotenv').config();

const app = require('./app');
const { initializeDatabase } = require('./database');

const PORT = process.env.PORT || 3000;

async function bootstrap() {
  await initializeDatabase();

  app.listen(PORT, () => {
    console.log(`Task Management API running on port ${PORT}`);
  });
}

bootstrap().catch((error) => {
  console.error('Failed to start API:', error);
  process.exit(1);
});
