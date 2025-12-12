const fs = require('fs');
const path = require('path');
const db = require('../db');


const sql = fs.readFileSync(path.join(__dirname, 'create_books.sql'), 'utf8');


db.exec(sql, (err) => {
if (err) {
console.error('Migration error:', err);
process.exit(1);
}
console.log('Migrations executed successfully.');
process.exit(0);
});