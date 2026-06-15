import dotenv from 'dotenv';
import { fileURLToPath } from 'url';
import { dirname, join } from 'path';

dotenv.config({ path: join(dirname(fileURLToPath(import.meta.url)), '../.env') });
import app from './src/app.js';
import { connectDB } from './src/config/db.js';
import { startNotificationJob } from './src/jobs/notificationJob.js';

const PORT = process.env.PORT || 4242;

connectDB()
  .then(() => {
    startNotificationJob();
    app.listen(PORT, () => {
      console.log(`Server running on port ${PORT}`);
    });
  })
  .catch((err) => {
    console.error('Failed to connect to MongoDB:', err);
    process.exit(1);
  });
