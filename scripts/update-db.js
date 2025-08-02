const sqlite3 = require('sqlite3').verbose();
const db = new sqlite3.Database('./data/database.db');

db.serialize(() => {
  db.run(`ALTER TABLE users ADD COLUMN username TEXT UNIQUE`, (err) => {
    if (err) {
      console.error('Error adding username column:', err.message);
    } else {
      console.log('Username column added successfully.');
    }
  });

  db.run(`ALTER TABLE users ADD COLUMN phone TEXT UNIQUE`, (err) => {
    if (err) {
      console.error('Error adding phone column:', err.message);
    } else {
      console.log('Phone column added successfully.');
    }
  });
});

db.close();
