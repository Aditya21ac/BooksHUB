const sqlite3 = require('sqlite3').verbose();
const path = require('path');
const dbPath = path.join(__dirname, 'data.db');


const db = new sqlite3.Database(dbPath, (err) => {
if (err) {
console.error('Failed to open database:', err);
process.exit(1);
}
});


module.exports = db;