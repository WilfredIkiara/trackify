const express = require('express');
const mysql = require('mysql');
const bodyParser = require('body-parser');
const cors = require('cors');

const app = express();
const port = 3000;

// Middleware
app.use(cors());
app.use(bodyParser.json());

// MySQL connection
const db = mysql.createConnection({
    host: 'localhost',
    user: 'your_username',
    password: 'your_password',
    database: 'project_tracker'
});

db.connect(err => {
    if (err) throw err;
    console.log('MySQL connected...');
});

// API Endpoints
app.get('/projects', (req, res) => {
    db.query('SELECT * FROM projects', (err, results) => {
        if (err) throw err;
        res.json(results);
    });
});

app.post('/projects', (req, res) => {
    const { name, description, budget, start_date, end_date } = req.body;
    db.query('INSERT INTO projects SET ?', { name, description, budget, start_date, end_date }, (err, result) => {
        if (err) throw err;
        res.json({ id: result.insertId, name, description, budget, start_date, end_date });
    });
});

// Add similar endpoints for goals, progress updates, trainings, and participations...

app.listen(port, () => {
    console.log(`Server running on http://localhost:${port}`);
});
