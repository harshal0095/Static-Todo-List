import express from 'express'
import { fileURLToPath } from 'node:url';
import { dirname } from 'node:path';
import path from 'node:path';

const app = express();
const PORT = 5001;

// middlewares
app.use(express.urlencoded({ extended: true }));
app.use(express.static('public'));

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);

app.set('view engine', 'ejs');
app.set('views', path.join(__dirname, 'views'));

// Sample todos data
const todos = [
    { id: 1, title: "Learn Express.js", description: "Study Express framework basics", priority: "High", status: "In Progress", dueDate: "2026-02-28" },
    { id: 2, title: "Build CRUD App", description: "Create a complete CRUD application", priority: "High", status: "Completed", dueDate: "2026-02-22" },
    { id: 3, title: "Learn EJS", description: "Master EJS templating engine", priority: "Medium", status: "Pending", dueDate: "2026-03-05" },
]

// READ - Display all todos
app.get('/', (req, res) => {
    const filteredTodos = todos.sort((a, b) => {
        const priorityOrder = { High: 1, Medium: 2, Low: 3 };
        return priorityOrder[a.priority] - priorityOrder[b.priority];
    });
    res.render('todos', { todos: filteredTodos });
})

// CREATE - Display add todo form (optional, form can be on home page)
app.post('/add-todo', (req, res) => {
    const { title, description, priority, dueDate } = req.body;

    if (!title || !priority) {
        return res.status(400).send('Title and Priority are required');
    }

    const maxId = todos.length > 0 ? Math.max(...todos.map(t => t.id)) : 0;
    const id = maxId + 1;

    todos.push({
        id,
        title,
        description: description || 'No description',
        priority,
        status: 'Pending',
        dueDate: dueDate || 'No due date'
    });

    res.redirect('/');
});

// READ - Show edit form
app.get('/edit-todo/:id', (req, res) => {
    const id = parseInt(req.params.id);
    const todo = todos.find(t => t.id === id);

    if (todo) {
        res.render('edit-todo', { todo });
    } else {
        res.status(404).send('Todo not found');
    }
});

// UPDATE - Handle updating todo data
app.post('/update-todo/:id', (req, res) => {
    const id = parseInt(req.params.id);
    const { title, description, priority, status, dueDate } = req.body;

    if (!title || !priority) {
        return res.status(400).send('Title and Priority are required');
    }

    const index = todos.findIndex(t => t.id === id);

    if (index !== -1) {
        todos[index] = {
            id,
            title,
            description: description || 'No description',
            priority,
            status: status || 'Pending',
            dueDate: dueDate || 'No due date'
        };
        res.redirect('/');
    } else {
        res.status(404).send('Todo not found');
    }
});

// DELETE - Remove a todo
app.get('/delete-todo/:id', (req, res) => {
    const id = parseInt(req.params.id);
    const index = todos.findIndex(t => t.id === id);

    if (index !== -1) {
        todos.splice(index, 1);
    }

    res.redirect('/');
});

// UPDATE STATUS - Toggle todo status
app.get('/toggle-status/:id', (req, res) => {
    const id = parseInt(req.params.id);
    const todo = todos.find(t => t.id === id);

    if (todo) {
        const statusCycle = { 'Pending': 'In Progress', 'In Progress': 'Completed', 'Completed': 'Pending' };
        todo.status = statusCycle[todo.status] || 'Pending';
    }

    res.redirect('/');
});

app.listen(PORT, () => {
    console.log(`Todo App Server is Running on http://localhost:${PORT}`);
})
