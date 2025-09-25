const mysql = require('mysql');

const db = mysql.createConnection({
  host: 'localhost',     
  user: 'root',          
  password: '', 
  database: 'nua_womens'     
});

db.connect((err) => {
  if (err) {
    console.error('Database connection failed: ' + err.stack);
    return;
  }
  console.log('Connected to MySQL as ID ' + db.threadId);
});

module.exports = db;
