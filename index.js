const express = require('express');
const cors = require('cors');
const axios = require('axios');

const db = require('./dbConnection');

const app = express();

const PORT =  process.env.PORT || 8000;

app.use(cors());

const {data} = require('./data');

app.use(express.json());  


app.get('/sync-data', async (req, res) => {

    try {
      data.forEach((item) => {
        const sql = 'INSERT INTO users (name, email, city,uuid) VALUES (?, ?, ?,?)';
        db.query(sql, [item.name.first + ' ' + item.name.last, item.email, item.location.city,item.login.uuid], (err, result) => {
          if (err) throw err;
          console.log('User added:', result);
        });
      });
    } catch (error) {
      console.error('Error fetching data:', error);
      res.status(500).send('Something went wrong');
    }
  });


  app.get('/users', (req, res) => {
    const page = parseInt(req.query.page) || 1;
    const limit = 25;
    const offset = (page - 1) * limit;
  
    db.query('SELECT COUNT(*) AS count FROM users', (err, countResult) => {
      if (err) {
        console.error('Error counting users:', err);
        return res.status(500).send('Server error');
      }
  
      const totalUsers = countResult[0].count;
      const totalPages = Math.ceil(totalUsers / limit);
  
      db.query(
        'SELECT * FROM users LIMIT ? OFFSET ?',
        [limit, offset],
        (err, users) => {
          if (err) {
            console.error('Error fetching users:', err);
            return res.status(500).send('Server error');
          }
  
          res.json({
            page,
            totalPages,
            totalUsers,
            users,
          });
        }
      );
    });
  });

  
  app.put('/users/:uuid', (req, res) => {
    const { uuid } = req.params;
    const { name, email, city } = req.body;
  
    if (!name || !email || !city) {
      return res.status(400).json({ error: 'Name, email, and city are required' });
    }
  
    const sql = 'UPDATE users SET name = ?, email = ?, city = ? WHERE uuid = ?';
    db.query(sql, [name, email, city, uuid], (err, result) => {
      if (err) {
        console.error('Error updating user:', err);
        return res.status(500).send('Server error');
      }
  
      if (result.affectedRows === 0) {
        return res.status(404).json({ message: 'User not found' });
      }
  
      res.json({ message: 'User updated successfully' });
    });
  });


  app.get('/users/:uuid', (req, res) => {
    const { uuid } = req.params;
  
    const sql = 'SELECT * FROM users WHERE uuid = ?';
    db.query(sql, [uuid], (err, result) => {
      if (err) {
        console.error('Error fetching user:', err);
        return res.status(500).send('Server error');
      }
  
      if (result.length === 0) {
        return res.status(404).json({ message: 'User not found' });
      }
  
      res.json(result[0]);
    });
  });
  
  


app.listen(PORT || 8000,()=> console.log(`Server Is Runing on Port ${PORT}`))