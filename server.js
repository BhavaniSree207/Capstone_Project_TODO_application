
const express = require('express');
const initSqlJs = require('sql.js');
const fs = require('fs');
const path = require('path');

const app = express();
const PORT = 3001;

const dbPath = path.join(__dirname, 'data', 'tasks.db');

app.use(express.json());
app.use(express.static(path.join(__dirname, 'public')));
app.get('/', (req, res) => {
    res.sendFile(path.join(__dirname, 'public', 'to-dolist.html'));
});

let db;

// Save database changes
function saveDatabase() {
    const data = db.export();
    fs.writeFileSync(dbPath, Buffer.from(data));
}

// GET - Fetch all tasks
app.get('/api/tasks', (req, res) => {
    const result = db.exec('SELECT * FROM tasks');

    const tasks = result.length
        ? result[0].values.map(row => ({
            id: row[0],
            title: row[1],
            completed: Boolean(row[2])
        }))
        : [];

    res.json(tasks);
});

// POST - Add a new task
app.post('/api/tasks', (req, res) => {
    const { title } = req.body;

    if (!title || !title.trim()) {
        return res.status(400).json({
            error: 'Task title is required'
        });
    }

    db.run(
        'INSERT INTO tasks (title) VALUES (?)',
        [title.trim()]
    );

    const result = db.exec(
    'SELECT * FROM tasks WHERE id = last_insert_rowid()'
);

saveDatabase();

const task = {
    id: result[0].values[0][0],
    title: result[0].values[0][1],
    completed: Boolean(result[0].values[0][2])
};

res.status(201).json(task);
});

// PUT - Update a task
app.put('/api/tasks/:id', (req, res) => {
    const { title, completed } = req.body;
    const id = Number(req.params.id);

    if (!Number.isInteger(id) || id <= 0) {
        return res.status(400).json({ error: 'Invalid task ID' });
    }

    if (title === undefined && completed === undefined) {
        return res.status(400).json({ error: 'Nothing to update' });
    }

    const existing = db.exec(
        'SELECT id FROM tasks WHERE id = ?',
        [id]
    );

    if (!existing.length || !existing[0].values.length) {
        return res.status(404).json({ error: 'Task not found' });
    }

    if (title !== undefined) {
        if (typeof title !== 'string' || !title.trim()) {
            return res.status(400).json({ error: 'Invalid task title' });
        }

        db.run(
            'UPDATE tasks SET title = ? WHERE id = ?',
            [title.trim(), id]
        );
    }

    if (completed !== undefined) {
        if (typeof completed !== 'boolean') {
            return res.status(400).json({ error: 'Invalid completed value' });
        }

        db.run(
            'UPDATE tasks SET completed = ? WHERE id = ?',
            [completed ? 1 : 0, id]
        );
    }

    saveDatabase();

    res.json({ message: 'Task updated successfully' });
});

// DELETE - Delete a task
app.delete('/api/tasks/:id', (req, res) => {
    const id = Number(req.params.id);

    if (!Number.isInteger(id) || id <= 0) {
        return res.status(400).json({ error: 'Invalid task ID' });
    }

    const existing = db.exec(
        'SELECT id FROM tasks WHERE id = ?',
        [id]
    );

    if (!existing.length || !existing[0].values.length) {
        return res.status(404).json({ error: 'Task not found' });
    }

    db.run('DELETE FROM tasks WHERE id = ?', [id]);

    saveDatabase();

    res.json({ message: 'Task deleted successfully' });
});

// Start server
async function startServer() {
    const SQL = await initSqlJs();
    fs.mkdirSync(path.dirname(dbPath), { recursive: true });
    if (fs.existsSync(dbPath)) {
        const fileBuffer = fs.readFileSync(dbPath);
        db = new SQL.Database(fileBuffer);
    } else {
        db = new SQL.Database();

        db.run(`
            CREATE TABLE tasks (
                id INTEGER PRIMARY KEY AUTOINCREMENT,
                title TEXT NOT NULL,
                completed INTEGER DEFAULT 0
            )
        `);

        saveDatabase();
    }

    app.listen(PORT, '0.0.0.0', () => {
    console.log(`Server running at http://localhost:${PORT}`);
});
}

startServer().catch(console.error);
