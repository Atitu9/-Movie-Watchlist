import app from './app.js';
import { getDatabaseTime } from './repositories/databaseRepository.js';

const PORT = process.env.PORT || 3000;

app.listen(PORT, async (error) => {
  if (error) {
    throw error;
  }

  console.log(`Server running at http://localhost:${PORT}`);

  try {
    const time = await getDatabaseTime();
    console.log('Database connected. Time:', time);
  } catch (err) {
    console.error('Database is not available:', err.message || err.code);
  }
});
