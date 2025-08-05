const fs = require('fs');
const path = require('path');

const logFile = path.join(__dirname, '../logs/logs.txt');

function logger(req, res, next) {
    const log = `${new Date().toISOString()} ${req.method} ${req.url}\n`;
    fs.appendFile(logFile, log, err => {
        if (err) console.error('Log error:', err);
    });
    next();
}

module.exports = logger;
