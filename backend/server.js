
// Require the database connection utility
// const { connectDB, mongoose } = require('./db'); // Import connectDB and mongoose

const express = require('express');
const bodyParser = require('body-parser');
const cors = require('cors');
const path = require('path');
const app = express();
const{ User,Project,Task, Goal} = require('./schemas')
const port = process.env.PORT || 3000;
// Connect to the database
// connectDB();

// Middleware
app.use(cors());
app.use(bodyParser.json());
app.set("view engine", "ejs");

app.use(express.static(path.join(__dirname, 'public')));
app.use((req, res, next) => {
  res.header("Access-Control-Allow-Origin", "*");
  res.header(
    "Access-Control-Allow-Headers",
    "Origin, X-Requested-With, Content-Type, Accept"
  );
  res.header(
    "Access-Control-Allow-Methods",
    "GET, POST, PATCH, DELETE, OPTIONS"
  );

  next();
});

// --- API Endpoints ---
app.get('/',(req, res)=> {
  res.render("login");
})
app.get('/login',(req, res)=> {
  res.render("login");
})
app.get('/signup',(req, res)=> {
  res.render("signup");
})
app.get('/users',(req, res)=> {
  res.render("users");
})
app.get('/myProjects',(req, res)=> {
  res.render("projects");
})
app.get('/projectDetails',(req, res)=> {
  res.render("projectDetails");
})
app.get('/myGoals',(req, res)=> {
  res.render("goals");
})
app.get('/myTasks',(req, res)=> {
  res.render("tasks");
})

// User Endpoints
app.post('/users/create', async (req, res) => {
    try {
        const newUser = new User(req.body);
        const savedUser = await newUser.save();
        res.status(201).json(savedUser);
    } catch (err) {
        console.error('Error creating user:', err);
        res.status(400).json({ message: 'Error creating user', error: err.message });
    }
});
app.get('/users/findOne/:id', async (req, res) => {
    try {
        const project = await User.findById(req.params.id)
        if (!project) {
            return res.status(404).json({ message: 'Project not found' });
        }
        res.json(project);
    } catch (err) {
        console.error('Error fetching project by ID:', err);
        res.status(500).json({ message: 'Error fetching project', error: err.message });
    }
});

app.get('/allUsers', async (req, res) => {
    try {
        const users = await User.find();
        res.json(users);
    } catch (err) {
        console.error('Error fetching users:', err);
        res.status(500).json({ message: 'Error fetching users', error: err.message });
    }
});
// edit user details
app.patch('/users/update', async (req, res) => {
    try {
        const users = await User.find();
        res.json(users);
    } catch (err) {
        console.error('Error fetching users:', err);
        res.status(500).json({ message: 'Error fetching users', error: err.message });
    }
});
// Project Endpoints (Expanded)
app.get('/allProjects', async (req, res) => {
    try {
        // Populate manager and teamMembers to get full user details
        const projects = await Project.find()
            .populate('manager', 'username email') // Only select username and email
            .populate('teamMembers', 'username email');
        res.json(projects);
    } catch (err) {
        console.error('Error fetching projects:', err);
        res.status(500).json({ message: 'Error fetching projects', error: err.message });
    }
});

app.post('/projects/create', async (req, res) => {
    try {
        const newProject = new Project(req.body);
        const savedProject = await newProject.save();
        res.status(201).json(savedProject);
    } catch (err) {
        console.error('Error adding project:', err);
        res.status(400).json({ message: 'Error adding project', error: err.message });
    }
});
// to find the details of one project
app.get('/projects/findOne/:id', async (req, res) => {
    try {
        const project = await Project.findById(req.params.id)
            .populate('manager', 'username email')
            .populate('teamMembers', 'username email');
        if (!project) {
            return res.status(404).json({ message: 'Project not found' });
        }
        res.json(project);
    } catch (err) {
        console.error('Error fetching project by ID:', err);
        res.status(500).json({ message: 'Error fetching project', error: err.message });
    }
});

// connect it to the update project details page
app.put('/projects/update/:id', async (req, res) => {
    try {
        const updatedProject = await Project.findByIdAndUpdate(
            req.params.id,
            req.body,
            { new: true, runValidators: true }
        )
            .populate('manager', 'username email')
            .populate('teamMembers', 'username email');
        if (!updatedProject) {
            return res.status(404).json({ message: 'Project not found' });
        }
        res.json(updatedProject);
    } catch (err) {
        console.error('Error updating project:', err);
        res.status(400).json({ message: 'Error updating project', error: err.message });
    }
});
// delete project...not set on the front end
app.delete('/projects/delete/:id', async (req, res) => {
    try {
        // Also consider deleting related goals, tasks, updates, trainings
        // This can be done via Mongoose middleware (pre/post hooks) or manually here.
        // For simplicity, we'll just delete the project for now.
        const deletedProject = await Project.findByIdAndDelete(req.params.id);
        if (!deletedProject) {
            return res.status(404).json({ message: 'Project not found' });
        }
        res.status(204).send();
    } catch (err) {
        console.error('Error deleting project:', err);
        res.status(500).json({ message: 'Error deleting project', error: err.message });
    }
});

// Goal Endpoints
app.post('/goals/create', async (req, res) => {
    try {
        const newGoal = new Goal(req.body);
        const savedGoal = await newGoal.save();
        res.status(201).json(savedGoal);
    } catch (err) {
        console.error('Error creating goal:', err);
        res.status(400).json({ message: 'Error creating goal', error: err.message });
    }
});

app.get('/goals/findone', async (req, res) => {
    try {
        const goals = await Goal.find().populate('projectId', 'name').populate('assignedTo', 'username');
        res.json(goals);
    } catch (err) {
        console.error('Error fetching goals:', err);
        res.status(500).json({ message: 'Error fetching goals', error: err.message });
    }
});
app.patch('/goals/Update', async (req, res) => {
    try {
        const goals = await Goal.find().populate('projectId', 'name').populate('assignedTo', 'username');
        res.json(goals);
    } catch (err) {
        console.error('Error fetching goals:', err);
        res.status(500).json({ message: 'Error fetching goals', error: err.message });
    }
});
// Task Endpoints
app.post('/tasks/new', async (req, res) => {
    try {
        const newTask = new Task(req.body);
        const savedTask = await newTask.save();
        res.status(201).json(savedTask);
    } catch (err) {
        console.error('Error creating task:', err);
        res.status(400).json({ message: 'Error creating task', error: err.message });
    }
});

app.get('/tasks/find', async (req, res) => {
    try {
        const tasks = await Task.find()
            .populate('projectId', 'name')
            .populate('goalId', 'title')
            .populate('assignedTo', 'username')
            .populate('comments.author', 'username');
        res.json(tasks);
    } catch (err) {
        console.error('Error fetching tasks:', err);
        res.status(500).json({ message: 'Error fetching tasks', error: err.message });
    }
});

app.patch('/tasks/update', async (req, res) => {
    try {
        const tasks = await Task.find()
        res.json(tasks);
    } catch (err) {
        console.error('Error fetching tasks:', err);
        res.status(500).json({ message: 'Error fetching tasks', error: err.message });
    }
});

app.listen(port, () => {
    console.log(`Server running on http://localhost:${port}`);
});