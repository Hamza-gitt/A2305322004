const express = require('express');
const fs = require('fs');
const path = require('path');
const shortenerRoutes = require('./routes/shortener');

const app = express();
const PORT = 3000;

app.use(express.json());

app.use((req, res, next) => {
  const logEntry = `${new Date().toISOString()} | ${req.method} ${req.url}\n`;
  const logPath = path.join(__dirname, 'logs/logs.txt');
  fs.appendFileSync(logPath, logEntry);
  next();
});

app.use('/', shortenerRoutes);

app.listen(PORT, () => {
  console.log(`Server running at http://localhost:${PORT}`);
});
