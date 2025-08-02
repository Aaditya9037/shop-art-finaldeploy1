const sqlite3 = require('sqlite3').verbose();
const db = new sqlite3.Database('./data/database.db');

db.serialize(() => {
  console.log('Reading users from database:');
  db.all('SELECT id, email, role FROM users', [], (err, rows) => {
    if (err) {
      console.error(err.message);
      return;
    }
    console.log(rows);
  });
});

db.close();
