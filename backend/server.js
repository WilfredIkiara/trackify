// Load environment variables early
require('dotenv').config();

const express = require('express');
const bodyParser = require('body-parser');
const cors = require('cors');
const path = require('path');
const bcrypt = require('bcryptjs'); // For password hashing
const app = express();

// Import your database connection utility
const { pool, getConnection } = require('./db');

const port = process.env.PORT || 3000;

// Middleware
app.use(cors());
app.use(bodyParser.json());
app.set("view engine", "ejs");
app.use(express.static(path.join(__dirname, 'public')));

// CORS Headers - generally, `cors()` middleware handles this sufficiently,
// but if you have specific needs, you might keep some of these.
app.use((req, res, next) => {
    res.header("Access-Control-Allow-Origin", "*");
    res.header(
        "Access-Control-Allow-Headers",
        "Origin, X-Requested-With, Content-Type, Accept"
    );
    res.header(
        "Access-Control-Allow-Methods",
        "GET, POST, PATCH, DELETE, OPTIONS, PUT"
    );
    next();
});

// Helper function to format dates for MySQL
const formatMySQLDate = (date) => {
    if (!date) return null;
    const d = new Date(date);
    // For DATE type columns (YYYY-MM-DD)
    const year = d.getFullYear();
    const month = String(d.getMonth() + 1).padStart(2, '0');
    const day = String(d.getDate()).padStart(2, '0');
    return `${year}-${month}-${day}`;
    // If you need YYYY-MM-DD HH:MM:SS for TIMESTAMP/DATETIME, use:
    // return d.toISOString().slice(0, 19).replace('T', ' ');
};

// Test DB connection
pool.getConnection()
    .then(connection => {
        console.log('Connected to MySQL database!');
        connection.release();
    })
    .catch(err => {
        console.error('Error connecting to MySQL:', err);
    });


// --- EJS Rendering Routes ---
app.get('/', (req, res) => {
    res.render("login");
});
app.get('/login', (req, res) => {
    res.render("login");
});
app.get('/signup', (req, res) => {
    res.render("signup");
});
app.get('/users', (req, res) => {
    res.render("users"); // Assuming you have a users.ejs
});
app.get('/myProjects', (req, res) => {
    res.render("projects"); // Assuming you have a projects.ejs
});
app.get('/projectDetails', (req, res) => {
    res.render("projectDetails"); // Assuming you have a projectDetails.ejs
});
app.get('/myGoals', (req, res) => {
    res.render("goals"); // Assuming you have a goals.ejs
});
app.get('/myTasks', (req, res) => {
    res.render("tasks"); // Assuming you have a tasks.ejs
});

// --- API Endpoints ---

// Authentication Endpoints
app.post('/api/login', async (req, res) => {
    const { username, password } = req.body;
    console.log(username)
    console.log(password)

    let connection;

    try {
        connection = await getConnection();
        // Use 'password' column from users table for comparison
        const [rows] = await connection.execute('SELECT id, username, password FROM users WHERE username = ?', [username]);

        if (rows.length === 0) {
            return res.status(401).json({ message: 'Invalid username or password.' });
        }

        const user = rows[0];
        console.log(user);
        const isMatch = password === user.password
        if (!isMatch) {
            return res.status(401).json({ message: 'Invalid username or password.' });
        }

        res.status(200).json({ message: 'Login successful!', userId: user.id, username: user.username });

    } catch (error) {
        console.error('Login error:', error);
        res.status(500).json({ message: 'Server error during login.' });
    } finally {
        if (connection) connection.release();
    }
});

app.post('/api/signup', async (req, res) => {
    const { username, email, password } = req.body;
    let connection;

    try {
        connection = await getConnection();

        const [existingUsers] = await connection.execute('SELECT id FROM users WHERE username = ? OR email = ?', [username, email]);
        if (existingUsers.length > 0) {
            return res.status(409).json({ message: 'Username or Email already registered.' });
        }

        const salt = await bcrypt.genSalt(10);
        const hashedPassword = await bcrypt.hash(password, salt);

        // Insert into 'users' table, using 'password' column
        const [result] = await connection.execute(
            'INSERT INTO users (username, email, password) VALUES (?, ?, ?)',
            [username, email, hashedPassword]
        );

        res.status(201).json({ message: 'User registered successfully!', userId: result.insertId });

    } catch (error) {
        console.error('Signup error:', error);
        res.status(500).json({ message: 'Server error during registration.' });
    } finally {
        if (connection) connection.release();
    }
});


// User Endpoints
app.post('/users/create', async (req, res) => {
    let connection;
    try {
        const { username, email, password, role, project_description } = req.body;
        if (!username || !email || !password) {
            return res.status(400).json({ message: 'Username, email, and password are required.' });
        }

        const salt = await bcrypt.genSalt(10);
        const hashedPassword = await bcrypt.hash(password, salt);

        connection = await getConnection();
        // Using 'password', 'role', 'project_description' columns as per schema
        const [result] = await connection.execute(
            'INSERT INTO users (username, email, password, role, project_description) VALUES (?, ?, ?, ?, ?)',
            [username, email, hashedPassword, role || 'member', project_description || null]
        );

        const [newUserRows] = await connection.execute(
            'SELECT id, username, email, role, project_description, createdAt, updatedAt FROM users WHERE id = ?',
            [result.insertId]
        );

        res.status(201).json(newUserRows[0]);
    } catch (err) {
        console.error('Error creating user:', err);
        if (err.code === 'ER_DUP_ENTRY') {
            return res.status(409).json({ message: 'User with this username or email already exists.', error: err.message });
        }
        res.status(500).json({ message: 'Error creating user', error: err.message });
    } finally {
        if (connection) connection.release();
    }
});

app.get('/users/findOne/:id', async (req, res) => {
    let connection;
    try {
        const userId = req.params.id;
        connection = await getConnection();
        // Using 'createdAt', 'updatedAt', 'project_description' as per schema
        const [rows] = await connection.execute(
            'SELECT id, username, email, role, project_description, createdAt, updatedAt FROM users WHERE id = ?',
            [userId]
        );

        if (rows.length === 0) {
            return res.status(404).json({ message: 'User not found' });
        }
        res.json(rows[0]);
    } catch (err) {
        console.error('Error fetching user by ID:', err);
        res.status(500).json({ message: 'Error fetching user', error: err.message });
    } finally {
        if (connection) connection.release();
    }
});

app.get('/allUsers', async (req, res) => {
    let connection;
    try {
        connection = await getConnection();
        // Using 'createdAt', 'updatedAt', 'project_description' as per schema
        const [rows] = await connection.execute(
            'SELECT id, username, email, role, project_description, createdAt, updatedAt FROM users'
        );
        res.json(rows);
    } catch (err) {
        console.error('Error fetching users:', err);
        res.status(500).json({ message: 'Error fetching users', error: err.message });
    } finally {
        if (connection) connection.release();
    }
});

app.patch('/users/update/:id', async (req, res) => {
    let connection;
    try {
        connection = await getConnection();
        const userId = req.params.id;
        const { username, email, password, role } = req.body; // 'project_description' could also be updated

        const updateFields = [];
        const updateValues = [];

        if (username) { updateFields.push('username = ?'); updateValues.push(username); }
        if (email) { updateFields.push('email = ?'); updateValues.push(email); }
        if (password) {
            const salt = await bcrypt.genSalt(10);
            const hashedPassword = await bcrypt.hash(password, salt);
            updateFields.push('password = ?'); updateValues.push(hashedPassword);
        }
        if (role) { updateFields.push('role = ?'); updateValues.push(role); }
        // if (project_description !== undefined) { updateFields.push('project_description = ?'); updateValues.push(project_description); }

        if (updateFields.length === 0) {
            return res.status(400).json({ message: 'No fields provided for update.' });
        }

        updateValues.push(userId);

        const [result] = await connection.execute(
            `UPDATE users SET ${updateFields.join(', ')} WHERE id = ?`,
            updateValues
        );

        if (result.affectedRows === 0) {
            return res.status(404).json({ message: 'User not found or no changes made.' });
        }

        const [updatedUser] = await connection.execute(
            // Using 'createdAt', 'updatedAt', 'project_description' as per schema
            'SELECT id, username, email, role, project_description, createdAt, updatedAt FROM users WHERE id = ?',
            [userId]
        );

        res.json(updatedUser[0]);
    } catch (err) {
        console.error('Error updating user:', {
            code: err.code,
            message: err.message,
            sql: err.sql
        });
        res.status(500).json({
            message: 'Error updating user',
            error: err.message
        });
    } finally {
        if (connection) connection.release();
    }
});

// Project Endpoints
app.get('/allProjects', async (req, res) => {
    let connection;
    try {
        connection = await getConnection();
        const [projectsRaw] = await connection.execute(
            `SELECT
                p.id, p.name, p.description, p.budget, p.startDate, p.endDate, p.status, p.priority,
                p.createdAt, p.updatedAt,
                m.id AS manager_id, m.username AS manager_username, m.email AS manager_email
            FROM projects AS p
            LEFT JOIN users AS m ON p.managerId = m.id`
        );

        const projectsWithDetails = [];
        for (const project of projectsRaw) {
            const [teamMembersRaw] = await connection.execute(
                `SELECT u.id, u.username, u.email
                FROM project_team_members AS ptm
                JOIN users AS u ON ptm.user_id = u.id
                WHERE ptm.project_id = ?`,
                [project.id]
            );

            projectsWithDetails.push({
                // Directly map camelCase fields as they are already like that from DB,
                // or transform if needed (e.g., createdAt -> _createdAt for consistency)
                id: project.id,
                name: project.name,
                description: project.description,
                budget: project.budget,
                // Ensure date fields are formatted correctly for frontend
                startDate: project.startDate ? formatMySQLDate(project.startDate) : null,
                endDate: project.endDate ? formatMySQLDate(project.endDate) : null,
                status: project.status,
                priority: project.priority,
                createdAt: project.createdAt,
                updatedAt: project.updatedAt,
                manager: project.manager_id ? { // manager_id from alias
                    id: project.manager_id,
                    username: project.manager_username,
                    email: project.manager_email
                } : null,
                teamMembers: teamMembersRaw
            });
        }

        res.json(projectsWithDetails);
    } catch (err) {
        console.error('Error fetching projects:', err);
        res.status(500).json({ message: 'Error fetching projects', error: err.message });
    } finally {
        if (connection) connection.release();
    }
});

app.post('/projects/create', async (req, res) => {
    let connection;
    try {
        const { name, description, budget, startDate, endDate, status, priority, managerId, teamMemberIds } = req.body; // Use managerId for consistency
        if (!name) {
            return res.status(400).json({ message: 'Project name is required.' });
        }

        connection = await getConnection();
        await connection.beginTransaction();

        const [projectResult] = await connection.execute(
            `INSERT INTO projects (name, description, budget, startDate, endDate, status, priority, managerId)
             VALUES (?, ?, ?, ?, ?, ?, ?, ?)`, // Use startDate, endDate, managerId as per schema
            [
                name,
                description || null,
                budget || null,
                startDate ? formatMySQLDate(startDate) : null,
                endDate ? formatMySQLDate(endDate) : null,
                status || 'Not Started',
                priority || 'Medium',
                managerId || null // Use managerId from request body
            ]
        );
        const projectId = projectResult.insertId;

        if (Array.isArray(teamMemberIds) && teamMemberIds.length > 0) { // Use teamMemberIds from request body
            const teamMemberValues = teamMemberIds.map(memberId => [projectId, memberId]);
            await connection.query(
                `INSERT IGNORE INTO project_team_members (project_id, user_id) VALUES ?`, // Use project_id, user_id
                [teamMemberValues]
            );
        }

        await connection.commit();

        const [newProjectRaw] = await connection.execute(
            `SELECT
                p.id, p.name, p.description, p.budget, p.startDate, p.endDate, p.status, p.priority,
                p.createdAt, p.updatedAt,
                m.id AS manager_id, m.username AS manager_username, m.email AS manager_email
            FROM projects AS p
            LEFT JOIN users AS m ON p.managerId = m.id
            WHERE p.id = ?`,
            [projectId]
        );

        const [teamMembersRaw] = await connection.execute(
            `SELECT u.id, u.username, u.email
            FROM project_team_members AS ptm
            JOIN users AS u ON ptm.user_id = u.id
            WHERE ptm.project_id = ?`,
            [projectId]
        );

        const newProject = {
            id: newProjectRaw[0].id,
            name: newProjectRaw[0].name,
            description: newProjectRaw[0].description,
            budget: newProjectRaw[0].budget,
            startDate: newProjectRaw[0].startDate ? formatMySQLDate(newProjectRaw[0].startDate) : null,
            endDate: newProjectRaw[0].endDate ? formatMySQLDate(newProjectRaw[0].endDate) : null,
            status: newProjectRaw[0].status,
            priority: newProjectRaw[0].priority,
            createdAt: newProjectRaw[0].createdAt,
            updatedAt: newProjectRaw[0].updatedAt,
            manager: newProjectRaw[0].manager_id ? {
                id: newProjectRaw[0].manager_id,
                username: newProjectRaw[0].manager_username,
                email: newProjectRaw[0].manager_email
            } : null,
            teamMembers: teamMembersRaw
        };

        res.status(201).json(newProject);
    } catch (err) {
        console.error('Error adding project:', err);
        if (connection) {
            await connection.rollback();
        }
        res.status(500).json({ message: 'Error adding project', error: err.message });
    } finally {
        if (connection) connection.release();
    }
});

app.get('/projects/findOne/:id', async (req, res) => {
    let connection;
    try {
        const projectId = req.params.id;
        connection = await getConnection();

        const [projectRaw] = await connection.execute(
            `SELECT
                p.id, p.name, p.description, p.budget, p.startDate, p.endDate, p.status, p.priority,
                p.createdAt, p.updatedAt,
                m.id AS manager_id, m.username AS manager_username, m.email AS manager_email
            FROM projects AS p
            LEFT JOIN users AS m ON p.managerId = m.id
            WHERE p.id = ?`,
            [projectId]
        );

        if (projectRaw.length === 0) {
            return res.status(404).json({ message: 'Project not found' });
        }

        const project = { ...projectRaw[0] };

        const [teamMembersRaw] = await connection.execute(
            `SELECT u.id, u.username, u.email
            FROM project_team_members AS ptm
            JOIN users AS u ON ptm.user_id = u.id
            WHERE ptm.project_id = ?`,
            [projectId]
        );

        project.manager = project.manager_id ? {
            id: project.manager_id,
            username: project.manager_username,
            email: project.manager_email
        } : null;
        project.teamMembers = teamMembersRaw;

        // Ensure dates are formatted for consistency if the frontend expects them
        project.startDate = project.startDate ? formatMySQLDate(project.startDate) : null;
        project.endDate = project.endDate ? formatMySQLDate(project.endDate) : null;

        delete project.manager_id;
        delete project.manager_username;
        delete project.manager_email;

        res.json(project);
    } catch (err) {
        console.error('Error fetching project by ID:', err);
        res.status(500).json({ message: 'Error fetching project', error: err.message });
    } finally {
        if (connection) connection.release();
    }
});

app.put('/api/projects/:id', async (req, res) => {
    let connection;
    try {
        const projectId = req.params.id;
        const { name, description, budget, startDate, endDate, status, priority, managerId, teamMemberIds } = req.body;

        let updates = [];
        let values = [];

        // Conditionally add fields to update
        if (name !== undefined) { updates.push('name = ?'); values.push(name); }
        if (description !== undefined) { updates.push('description = ?'); values.push(description || null); }
        if (budget !== undefined) { updates.push('budget = ?'); values.push(budget || null); }
        if (startDate !== undefined) { updates.push('startDate = ?'); values.push(startDate ? formatMySQLDate(startDate) : null); }
        if (endDate !== undefined) { updates.push('endDate = ?'); values.push(endDate ? formatMySQLDate(endDate) : null); }
        if (status !== undefined) { updates.push('status = ?'); values.push(status); }
        if (priority !== undefined) { updates.push('priority = ?'); values.push(priority); }
        
        // IMPORTANT FIX: Check if managerId or teamMemberIds are explicitly provided,
        // even if their values are null or empty, they represent an intended update.
        if (req.body.hasOwnProperty('managerId')) { // Use hasOwnProperty to distinguish between undefined and null
            updates.push('managerId = ?');
            values.push(managerId === null ? null : parseInt(managerId, 10)); // Ensure it's null or int
        }
        
        // If no core project fields or managerId/teamMemberIds are provided, it's a bad request
        // The check for teamMemberIds array is handled below separately
        if (updates.length === 0 && !req.body.hasOwnProperty('teamMemberIds')) {
            return res.status(400).json({ message: 'No fields provided for update.' });
        }


        connection = await getConnection();
        await connection.beginTransaction();

        // Update main project details
        if (updates.length > 0) {
            values.push(projectId); // Add projectId for the WHERE clause
            await connection.execute(
                `UPDATE projects SET ${updates.join(', ')}, updatedAt = CURRENT_TIMESTAMP WHERE id = ?`,
                values
            );
        }

        // Handle team members (always overwrite for simplicity or calculate diff)
        // If teamMemberIds is provided, we'll update the project_team_members table
        if (Array.isArray(teamMemberIds)) {
            // Delete existing team members for this project
            await connection.execute('DELETE FROM project_team_members WHERE project_id = ?', [projectId]);

            // Insert new team members if array is not empty
            if (teamMemberIds.length > 0) {
                const teamMemberValues = teamMemberIds.map(memberId => [projectId, parseInt(memberId, 10)]); // Ensure memberId is int
                await connection.query(
                    `INSERT IGNORE INTO project_team_members (project_id, user_id) VALUES ?`,
                    [teamMemberValues]
                );
            }
        }
        
        await connection.commit();

        // Fetch and return the updated project details
        const [updatedProjectRaw] = await connection.execute(
            `SELECT
                p.id, p.name, p.description, p.budget, p.startDate, p.endDate, p.status, p.priority,
                p.createdAt, p.updatedAt,
                m.id AS manager_id, m.username AS manager_username, m.email AS manager_email
            FROM projects AS p
            LEFT JOIN users AS m ON p.managerId = m.id
            WHERE p.id = ?`,
            [projectId]
        );

        const [teamMembersRaw] = await connection.execute(
            `SELECT u.id, u.username, u.email
            FROM project_team_members AS ptm
            JOIN users AS u ON ptm.user_id = u.id
            WHERE ptm.project_id = ?`,
            [projectId]
        );

        const [goalsRaw] = await connection.execute(
            `SELECT g.id, g.title, g.description, g.status, g.dueDate,
                    u.id AS assignedTo_id, u.username AS assignedTo_username
            FROM goals AS g
            LEFT JOIN users AS u ON g.assignedTo = u.id
            WHERE g.projectId = ?`,
            [projectId]
        );
        const [tasksRaw] = await connection.execute(
            `SELECT t.id, t.title, t.description, t.status, t.dueDate,
                    u.id AS assignedTo_id, u.username AS assignedTo_username
            FROM tasks AS t
            LEFT JOIN users AS u ON t.assignedTo = u.id
            WHERE t.projectId = ?`,
            [projectId]
        );


        const updatedProject = {
            _id: updatedProjectRaw[0].id,
            id: updatedProjectRaw[0].id,
            name: updatedProjectRaw[0].name,
            description: updatedProjectRaw[0].description,
            budget: updatedProjectRaw[0].budget,
            startDate: updatedProjectRaw[0].startDate,
            endDate: updatedProjectRaw[0].endDate,
            status: updatedProjectRaw[0].status,
            priority: updatedProjectRaw[0].priority,
            createdAt: updatedProjectRaw[0].createdAt,
            updatedAt: updatedProjectRaw[0].updatedAt,
            manager: updatedProjectRaw[0].manager_id ? {
                _id: updatedProjectRaw[0].manager_id,
                id: updatedProjectRaw[0].manager_id,
                username: updatedProjectRaw[0].manager_username,
                email: updatedProjectRaw[0].manager_email
            } : null,
            teamMembers: teamMembersRaw.map(member => ({
                _id: member.id,
                id: member.id,
                username: member.username,
                email: member.email
            })),
            goals: goalsRaw.map(goal => ({
                _id: goal.id,
                id: goal.id,
                title: goal.title,
                description: goal.description,
                status: goal.status,
                dueDate: goal.dueDate,
                primaryAssignedTo: goal.assignedTo_id ? { _id: goal.assignedTo_id, username: goal.assignedTo_username } : null
            })),
            tasks: tasksRaw.map(task => ({
                _id: task.id,
                id: task.id,
                title: task.title,
                description: task.description,
                status: task.status,
                dueDate: task.dueDate,
                primaryAssignedTo: task.assignedTo_id ? { _id: task.assignedTo_id, username: task.assignedTo_username } : null
            }))
        };

        res.json(updatedProject);
    } catch (err) {
        console.error('Error updating project:', err);
        if (connection) {
            await connection.rollback();
        }
        res.status(500).json({ message: 'Error updating project', error: err.message });
    } finally {
        if (connection) connection.release();
    }
});

app.delete('/projects/delete/:id', async (req, res) => {
    let connection;
    try {
        const projectId = req.params.id;
        connection = await getConnection();
        await connection.beginTransaction();

        // These explicit deletes are good practice if ON DELETE CASCADE isn't fully reliable or understood across all relationships.
        // Based on your schema, it seems to be using SET NULL for many.
        // Explicitly deleting from junction tables and then from main tables is safer if CASCADE is not everywhere.
        await connection.execute('DELETE FROM project_team_members WHERE project_id = ?', [projectId]); // project_id
        // Your schema for goals and tasks now have projectId as direct FK, not project_goals/tasks junction.
        // So, update related goals and tasks to set their projectId to NULL, or rely on CASCADE.
        // Since goals.projectId and tasks.projectId are ON DELETE SET NULL:
        await connection.execute('UPDATE goals SET projectId = NULL WHERE projectId = ?', [projectId]);
        await connection.execute('UPDATE tasks SET projectId = NULL WHERE projectId = ?', [projectId]);
        await connection.execute('DELETE FROM progress_updates WHERE projectId = ?', [projectId]); // project_id

        const [result] = await connection.execute('DELETE FROM projects WHERE id = ?', [projectId]);

        if (result.affectedRows === 0) {
            await connection.rollback();
            return res.status(404).json({ message: 'Project not found' });
        }

        await connection.commit();
        res.status(204).send();
    } catch (err) {
        console.error('Error deleting project:', err);
        if (connection) {
            await connection.rollback();
        }
        res.status(500).json({ message: 'Error deleting project', error: err.message });
    } finally {
        if (connection) connection.release();
    }
});

// Duplicates of /api/projects and /api/projects/:id (from previous iteration, now adjusted/consolidated)
// Kept for now, but ideally use one set of project endpoints for consistency.
app.get('/api/projects', async (req, res) => {
    let connection;
    try {
        connection = await getConnection();
        // Use startDate, endDate, managerId, createdAt, updatedAt as per schema
        const [rows] = await connection.execute(`
            SELECT
                p.id,
                p.name,
                p.description,
                p.budget,
                p.startDate,
                p.endDate,
                p.status,
                p.priority,
                u.id AS managerId,
                u.username AS managerUsername
            FROM
                projects p
            LEFT JOIN
                users u ON p.managerId = u.id
        `);

        const projectsWithDetails = await Promise.all(rows.map(async project => {
            const [teamMembers] = await connection.execute(`
                SELECT u.id, u.username
                FROM project_team_members ptm
                JOIN users u ON ptm.user_id = u.id
                WHERE ptm.project_id = ?
            `, [project.id]);

            // Assuming goals.projectId and tasks.projectId directly exist now
            const [goals] = await connection.execute(`
                SELECT g.id, g.title
                FROM goals g
                WHERE g.projectId = ?
            `, [project.id]);

            const [tasks] = await connection.execute(`
                SELECT t.id, t.title
                FROM tasks t
                WHERE t.projectId = ?
            `, [project.id]);

            return {
                _id: project.id, // Frontend uses _id
                name: project.name,
                description: project.description,
                budget: project.budget,
                startDate: project.startDate ? formatMySQLDate(project.startDate) : null,
                endDate: project.endDate ? formatMySQLDate(project.endDate) : null,
                status: project.status,
                priority: project.priority,
                manager: project.managerId ? { _id: project.managerId, username: project.managerUsername } : null,
                teamMembers: teamMembers.map(tm => ({ _id: tm.id, username: tm.username })),
                goals: goals.map(g => ({ _id: g.id, title: g.title })),
                tasks: tasks.map(t => ({ _id: t.id, title: t.title }))
            };
        }));

        res.json(projectsWithDetails);
    } catch (error) {
        console.error('Error fetching projects:', error);
        res.status(500).json({ message: 'Error fetching projects', error: error.message });
    } finally {
        if (connection) connection.release();
    }
});

app.post('/api/projects', async (req, res) => {
    const { name, description, budget, startDate, endDate, status, priority, managerId, teamMemberIds } = req.body; // Removed goalIds, taskIds from direct project creation body

    let connection;
    try {
        connection = await getConnection();
        await connection.beginTransaction();

        const [projectResult] = await connection.execute(
            'INSERT INTO projects (name, description, budget, startDate, endDate, status, priority, managerId) VALUES (?, ?, ?, ?, ?, ?, ?, ?)',
            [
                name,
                description,
                budget,
                startDate ? formatMySQLDate(startDate) : null,
                endDate ? formatMySQLDate(endDate) : null,
                status,
                priority,
                managerId === '' ? null : managerId
            ]
        );
        const projectId = projectResult.insertId;

        if (teamMemberIds && teamMemberIds.length > 0) {
            const teamMemberValues = teamMemberIds.map(id => [projectId, id]);
            await connection.query('INSERT INTO project_team_members (project_id, user_id) VALUES ?', [teamMemberValues]);
        }

        await connection.commit();

        const [newProjectRows] = await connection.execute(`
            SELECT
                p.id,
                p.name,
                p.description,
                p.budget,
                p.startDate,
                p.endDate,
                p.status,
                p.priority,
                u.id AS managerId,
                u.username AS managerUsername
            FROM
                projects p
            LEFT JOIN
                users u ON p.managerId = u.id
            WHERE p.id = ?
        `, [projectId]);

        let newProject = newProjectRows[0];
        if (newProject) {
            const [teamMembers] = await connection.execute(`SELECT u.id, u.username FROM project_team_members ptm JOIN users u ON ptm.user_id = u.id WHERE ptm.project_id = ?`, [projectId]);
            // No longer fetching goals/tasks directly as part of project creation response,
            // as they are created separately now via different forms/APIs.
            // If you need them, you would fetch them like in GET /api/projects/:id
            newProject = {
                _id: newProject.id,
                name: newProject.name,
                description: newProject.description,
                budget: newProject.budget,
                startDate: newProject.startDate ? formatMySQLDate(newProject.startDate) : null,
                endDate: newProject.endDate ? formatMySQLDate(newProject.endDate) : null,
                status: newProject.status,
                priority: newProject.priority,
                manager: newProject.managerId ? { _id: newProject.managerId, username: newProject.managerUsername } : null,
                teamMembers: teamMembers.map(tm => ({ _id: tm.id, username: tm.username })),
                goals: [], // Initialize as empty, as they are not created with project now
                tasks: [] // Initialize as empty
            };
        }

        res.status(201).json({ message: 'Project created successfully!', project: newProject });

    } catch (error) {
        if (connection) {
            await connection.rollback();
        }
        console.error('Error creating project:', error);
        res.status(500).json({ message: 'Error creating project', error: error.message });
    } finally {
        if (connection) connection.release();
    }
});

app.get('/api/projects/:id', async (req, res) => {
    const projectId = req.params.id;
    let connection;
    try {
        connection = await getConnection();

        const [projectRows] = await connection.execute(`
            SELECT
                p.id, p.name, p.description, p.budget, p.startDate, p.endDate, p.status, p.priority,
                u.id AS managerId, u.username AS managerUsername, u.email AS managerEmail,
                p.createdAt, p.updatedAt
            FROM
                projects p
            LEFT JOIN
                users u ON p.managerId = u.id
            WHERE p.id = ?
        `, [projectId]);

        if (projectRows.length === 0) {
            return res.status(404).json({ message: 'Project not found' });
        }

        let project = projectRows[0];

        const [teamMembers] = await connection.execute(`
            SELECT u.id, u.username, u.email
            FROM project_team_members ptm
            JOIN users u ON ptm.user_id = u.id
            WHERE ptm.project_id = ?
        `, [projectId]);

        const [goals] = await connection.execute(`
            SELECT g.id, g.title, g.description, g.dueDate, g.status, u.id AS assignedToId, u.username AS assignedToUsername
            FROM goals g
            LEFT JOIN users u ON g.assignedTo = u.id
            WHERE g.projectId = ?
        `, [projectId]);

        const [tasks] = await connection.execute(`
            SELECT t.id, t.title, t.description, t.dueDate, t.status, t.priority,
                   u.id AS assignedToId, u.username AS assignedToUsername,
                   g.id AS goalId, g.title AS goalTitle
            FROM tasks t
            LEFT JOIN users u ON t.assignedTo = u.id
            LEFT JOIN goals g ON t.goalId = g.id
            WHERE t.projectId = ?
        `, [projectId]);

        const [progressUpdates] = await connection.execute(`
            SELECT pu.id, pu.description, pu.updateDate, u.id AS updatedById, u.username AS updatedByUsername
            FROM progress_updates pu
            LEFT JOIN users u ON pu.updatedBy = u.id
            WHERE pu.projectId = ?
            ORDER BY pu.updateDate DESC
        `, [projectId]);

        const formattedProject = {
            _id: project.id,
            name: project.name,
            description: project.description,
            budget: project.budget,
            startDate: project.startDate ? formatMySQLDate(project.startDate) : null,
            endDate: project.endDate ? formatMySQLDate(project.endDate) : null,
            status: project.status,
            priority: project.priority,
            createdAt: project.createdAt,
            updatedAt: project.updatedAt,
            manager: project.managerId ? { _id: project.managerId, username: project.managerUsername, email: project.managerEmail } : null,
            teamMembers: teamMembers.map(tm => ({ _id: tm.id, username: tm.username, email: tm.email })),
            goals: goals.map(g => ({
                _id: g.id,
                title: g.title,
                description: g.description,
                dueDate: g.dueDate ? formatMySQLDate(g.dueDate) : null,
                status: g.status,
                assignedTo: g.assignedToId ? { _id: g.assignedToId, username: g.assignedToUsername } : null
            })),
            tasks: tasks.map(t => ({
                _id: t.id,
                title: t.title,
                description: t.description,
                dueDate: t.dueDate ? formatMySQLDate(t.dueDate) : null,
                status: t.status,
                priority: t.priority,
                assignedTo: t.assignedToId ? { _id: t.assignedToId, username: t.assignedToUsername } : null,
                goal: t.goalId ? { _id: t.goalId, title: t.goalTitle } : null
            })),
            progressUpdates: progressUpdates.map(pu => ({
                _id: pu.id,
                description: pu.description,
                date: pu.updateDate ? formatMySQLDate(pu.updateDate) : null, // Use updateDate
                updatedBy: pu.updatedById ? { _id: pu.updatedById, username: pu.updatedByUsername } : null
            }))
        };

        res.json(formattedProject);

    } catch (error) {
        console.error('Error fetching project details:', error);
        res.status(500).json({ message: 'Error fetching project details', error: error.message });
    } finally {
        if (connection) connection.release();
    }
});

app.put('/api/projects/:id', async (req, res) => {
    const projectId = req.params.id;
    const { name, description, budget, startDate, endDate, status, priority, managerId, teamMemberIds } = req.body;

    let connection;
    try {
        connection = await getConnection();
        await connection.beginTransaction();

        await connection.execute(
            'UPDATE projects SET name = ?, description = ?, budget = ?, startDate = ?, endDate = ?, status = ?, priority = ?, managerId = ? WHERE id = ?',
            [
                name,
                description,
                budget,
                startDate ? formatMySQLDate(startDate) : null,
                endDate ? formatMySQLDate(endDate) : null,
                status,
                priority,
                managerId === '' ? null : managerId,
                projectId
            ]
        );

        await connection.execute('DELETE FROM project_team_members WHERE project_id = ?', [projectId]);
        if (teamMemberIds && teamMemberIds.length > 0) {
            const teamMemberValues = teamMemberIds.map(id => [projectId, id]);
            await connection.query('INSERT INTO project_team_members (project_id, user_id) VALUES ?', [teamMemberValues]);
        }

        await connection.commit();
        res.status(200).json({ message: 'Project updated successfully!' });

    } catch (error) {
        if (connection) await connection.rollback();
        console.error('Error updating project:', error);
        res.status(500).json({ message: 'Error updating project', error: error.message });
    } finally {
        if (connection) connection.release();
    }
});
app.put('/api/projects/update/:id', async (req, res) => {
    let connection;
    try {
        const projectId = req.params.id;
        const { name, description, budget, startDate, endDate, status, priority, managerId, teamMemberIds } = req.body;

        // If the request body is completely empty, it's a bad request.
        // users.ejs should always send a body with at least project fields, managerId, and teamMemberIds.
        if (Object.keys(req.body).length === 0) {
            return res.status(400).json({ message: 'No fields provided for update.' });
        }

        let updates = [];
        let values = [];

        // Conditionally add fields to update based on presence in req.body
        if (req.body.hasOwnProperty('name')) { updates.push('name = ?'); values.push(name); }
        if (req.body.hasOwnProperty('description')) { updates.push('description = ?'); values.push(description || null); }
        if (req.body.hasOwnProperty('budget')) { updates.push('budget = ?'); values.push(budget || null); }
        if (req.body.hasOwnProperty('startDate')) { updates.push('startDate = ?'); values.push(startDate ? formatMySQLDate(startDate) : null); }
        if (req.body.hasOwnProperty('endDate')) { updates.push('endDate = ?'); values.push(endDate ? formatMySQLDate(endDate) : null); }
        if (req.body.hasOwnProperty('status')) { updates.push('status = ?'); values.push(status); }
        if (req.body.hasOwnProperty('priority')) { updates.push('priority = ?'); values.push(priority); }
        
        // Handle managerId explicitly: if the property exists in the body, it's an intended update
        if (req.body.hasOwnProperty('managerId')) {
            updates.push('managerId = ?');
            values.push(managerId === null ? null : parseInt(managerId, 10)); // Ensure it's null or int
        }
        
        // If 'updates' array is empty AND 'teamMemberIds' was not explicitly provided in the body,
        // then it means no valid fields for update were sent.
        // However, with users.ejs sending all fields always, this check might be too strict.
        // The earlier `Object.keys(req.body).length === 0` handles the truly empty body.
        // If this point is reached, it means req.body has *some* keys.
        // The teamMemberIds handling below proceeds if it's in the body.
        // So, this specific `if (updates.length === 0 && !req.body.hasOwnProperty('teamMemberIds'))`
        // which was the source of the error, is removed.
        // If updates.length is 0 but teamMemberIds array was sent (even empty), the request is valid.

        connection = await getConnection();
        await connection.beginTransaction();

        // Update main project details if any fields were provided
        if (updates.length > 0) {
            values.push(projectId); // Add projectId for the WHERE clause
            await connection.execute(
                `UPDATE projects SET ${updates.join(', ')}, updatedAt = CURRENT_TIMESTAMP WHERE id = ?`,
                values
            );
        }

        // Handle team members (always overwrite for simplicity or calculate diff)
        // If teamMemberIds is provided, we'll update the project_team_members table
        if (req.body.hasOwnProperty('teamMemberIds') && Array.isArray(teamMemberIds)) {
            // Delete existing team members for this project
            await connection.execute('DELETE FROM project_team_members WHERE project_id = ?', [projectId]);

            // Insert new team members if array is not empty
            if (teamMemberIds.length > 0) {
                const teamMemberValues = teamMemberIds.map(memberId => [projectId, parseInt(memberId, 10)]); // Ensure memberId is int
                await connection.query(
                    `INSERT IGNORE INTO project_team_members (project_id, user_id) VALUES ?`,
                    [teamMemberValues]
                );
            }
        }
        
        await connection.commit();

        // Fetch and return the updated project details
        const [updatedProjectRaw] = await connection.execute(
            `SELECT
                p.id, p.name, p.description, p.budget, p.startDate, p.endDate, p.status, p.priority,
                p.createdAt, p.updatedAt,
                m.id AS manager_id, m.username AS manager_username, m.email AS manager_email
            FROM projects AS p
            LEFT JOIN users AS m ON p.managerId = m.id
            WHERE p.id = ?`,
            [projectId]
        );

        const [teamMembersRaw] = await connection.execute(
            `SELECT u.id, u.username, u.email
            FROM project_team_members AS ptm
            JOIN users AS u ON ptm.user_id = u.id
            WHERE ptm.project_id = ?`,
            [projectId]
        );

        const [goalsRaw] = await connection.execute(
            `SELECT g.id, g.title, g.description, g.status, g.dueDate,
                    u.id AS assignedTo_id, u.username AS assignedTo_username
            FROM goals AS g
            LEFT JOIN users AS u ON g.assignedTo = u.id
            WHERE g.projectId = ?`,
            [projectId]
        );
        const [tasksRaw] = await connection.execute(
            `SELECT t.id, t.title, t.description, t.status, t.dueDate,
                    u.id AS assignedTo_id, u.username AS assignedTo_username
            FROM tasks AS t
            LEFT JOIN users AS u ON t.assignedTo = u.id
            WHERE t.projectId = ?`,
            [projectId]
        );


        const updatedProject = {
            _id: updatedProjectRaw[0].id,
            id: updatedProjectRaw[0].id,
            name: updatedProjectRaw[0].name,
            description: updatedProjectRaw[0].description,
            budget: updatedProjectRaw[0].budget,
            startDate: updatedProjectRaw[0].startDate,
            endDate: updatedProjectRaw[0].endDate,
            status: updatedProjectRaw[0].status,
            priority: updatedProjectRaw[0].priority,
            createdAt: updatedProjectRaw[0].createdAt,
            updatedAt: updatedProjectRaw[0].updatedAt,
            manager: updatedProjectRaw[0].manager_id ? {
                _id: updatedProjectRaw[0].manager_id,
                id: updatedProjectRaw[0].manager_id,
                username: updatedProjectRaw[0].manager_username,
                email: updatedProjectRaw[0].manager_email
            } : null,
            teamMembers: teamMembersRaw.map(member => ({
                _id: member.id,
                id: member.id,
                username: member.username,
                email: member.email
            })),
            goals: goalsRaw.map(goal => ({
                _id: goal.id,
                id: goal.id,
                title: goal.title,
                description: goal.description,
                status: goal.status,
                dueDate: goal.dueDate,
                primaryAssignedTo: goal.assignedTo_id ? { _id: goal.assignedTo_id, username: goal.assignedTo_username } : null
            })),
            tasks: tasksRaw.map(task => ({
                _id: task.id,
                id: task.id,
                title: task.title,
                description: task.description,
                status: task.status,
                dueDate: task.dueDate,
                primaryAssignedTo: task.assignedTo_id ? { _id: task.assignedTo_id, username: task.assignedTo_username } : null
            }))
        };

        res.json(updatedProject);
    } catch (err) {
        console.error('Error updating project:', err);
        if (connection) {
            await connection.rollback();
        }
        res.status(500).json({ message: 'Error updating project', error: err.message });
    } finally {
        if (connection) connection.release();
    }
});
app.delete('/api/projects/:id', async (req, res) => {
    const projectId = req.params.id;
    let connection;
    try {
        connection = await getConnection();
        await connection.beginTransaction();

        await connection.execute('DELETE FROM project_team_members WHERE project_id = ?', [projectId]);
        // project_goals and project_tasks are likely not used if goals/tasks have direct projectId.
        // If they still exist in your DB schema for some reason, and are not ON DELETE CASCADE, uncomment:
        // await connection.execute('DELETE FROM project_goals WHERE projectId = ?', [projectId]);
        // await connection.execute('DELETE FROM project_tasks WHERE projectId = ?', [projectId]);

        // These update statements are for SET NULL foreign keys, which is safer than relying solely on CASCADE if not all FKs are CASCADE.
        await connection.execute('UPDATE goals SET projectId = NULL WHERE projectId = ?', [projectId]);
        await connection.execute('UPDATE tasks SET projectId = NULL WHERE projectId = ?', [projectId]);
        await connection.execute('DELETE FROM progress_updates WHERE projectId = ?', [projectId]);

        await connection.execute('DELETE FROM projects WHERE id = ?', [projectId]);

        await connection.commit();
        res.status(200).json({ message: 'Project deleted successfully!' });

    } catch (error) {
        if (connection) await connection.rollback();
        console.error('Error deleting project:', error);
        res.status(500).json({ message: 'Error deleting project', error: error.message });
    } finally {
        if (connection) connection.release();
    }
});

// Goal Endpoints
app.post('/goals/create', async (req, res) => {
    let connection;
    try {
        const { title, description, projectId, status, dueDate, assignedTo } = req.body;
        if (!title || !projectId) {
            return res.status(400).json({ message: 'Goal title and project ID are required.' });
        }

        connection = await getConnection();
                if (assignedTo) {
            const [userExists] = await connection.execute(
                'SELECT id FROM users WHERE id = ?', 
                [assignedTo]
            );
            if (userExists.length === 0) {
                return res.status(400).json({ message: 'Assigned user does not exist' });
            }
        }
        const [result] = await connection.execute(
            `INSERT INTO goals (title, description, projectId, status, dueDate, assignedTo)
             VALUES (?, ?, ?, ?, ?, ?)`, // Use projectId, dueDate, assignedTo as per schema
            [
                title,
                description || null,
                projectId,
                status || 'Not Started',
                dueDate ? formatMySQLDate(dueDate) : null,
                assignedTo === '' ? null : assignedTo
            ]
        );
        const goalId = result.insertId;

        const [newGoalRaw] = await connection.execute(
            `SELECT
                g.id, g.title, g.description, g.status, g.dueDate, g.createdAt, g.updatedAt,
                p.id AS project_id, p.name AS project_name,
                u.id AS assigned_to_id, u.username AS assigned_to_username, u.email AS assigned_to_email
            FROM goals AS g
            JOIN projects AS p ON g.projectId = p.id
            LEFT JOIN users AS u ON g.assignedTo = u.id
            WHERE g.id = ?`,
            [goalId]
        );

        const newGoal = {
            id: newGoalRaw[0].id,
            title: newGoalRaw[0].title,
            description: newGoalRaw[0].description,
            status: newGoalRaw[0].status,
            dueDate: newGoalRaw[0].dueDate ? formatMySQLDate(newGoalRaw[0].dueDate) : null,
            createdAt: newGoalRaw[0].createdAt,
            updatedAt: newGoalRaw[0].updatedAt,
            projectId: {
                id: newGoalRaw[0].project_id,
                name: newGoalRaw[0].project_name
            },
            assignedTo: newGoalRaw[0].assigned_to_id ? {
                id: newGoalRaw[0].assigned_to_id,
                username: newGoalRaw[0].assigned_to_username,
                email: newGoalRaw[0].assigned_to_email
            } : null
        };
        res.status(201).json(newGoal);
    } catch (err) {
        console.error('Error creating goal:', err);
        res.status(500).json({ message: 'Error creating goal', error: err.message });
    } finally {
        if (connection) connection.release();
    }
});

app.get('/goals/findone', async (req, res) => { // This route seems to be intended for finding a single goal by ID, but it's fetching all.
    // Assuming this route is meant to fetch ALL goals. If it's for one goal, it needs an ID param.
    // If you need to fetch a single goal by ID, create a route like '/goals/:id'
    let connection;
    try {
        connection = await getConnection();
        // Use projectId, dueDate, assignedTo, createdAt, updatedAt as per schema
        const [rows] = await connection.execute(
            `SELECT
                g.id, g.title, g.description, g.status, g.dueDate, g.createdAt, g.updatedAt,
                p.id AS project_id, p.name AS project_name,
                u.id AS assigned_to_id, u.username AS assigned_to_username, u.email AS assigned_to_email
            FROM goals AS g
            LEFT JOIN projects AS p ON g.projectId = p.id
            LEFT JOIN users AS u ON g.assignedTo = u.id`
        );

        const goals = rows.map(row => ({
            id: row.id,
            title: row.title,
            description: row.description,
            status: row.status,
            dueDate: row.dueDate ? formatMySQLDate(row.dueDate) : null,
            createdAt: row.createdAt,
            updatedAt: row.updatedAt,
            projectId: row.project_id ? {
                id: row.project_id,
                name: row.project_name
            } : null, // project can be NULL in schema
            assignedTo: row.assigned_to_id ? {
                id: row.assigned_to_id,
                username: row.assigned_to_username,
                email: row.assigned_to_email
            } : null
        }));

        res.json(goals);
    } catch (err) {
        console.error('Error fetching goals:', err);
        res.status(500).json({ message: 'Error fetching goals', error: err.message });
    } finally {
        if (connection) connection.release();
    }
});

app.patch('/goals/Update/:id', async (req, res) => {
    let connection;
    try {
        const goalId = req.params.id;
        const { title, description, projectId, status, dueDate, assignedTo } = req.body;

        const updateFields = [];
        const updateValues = [];

        if (title) { updateFields.push('title = ?'); updateValues.push(title); }
        if (description !== undefined) { updateFields.push('description = ?'); updateValues.push(description); }
        if (projectId !== undefined) { updateFields.push('projectId = ?'); updateValues.push(projectId); } // Use projectId
        if (status) { updateFields.push('status = ?'); updateValues.push(status); }
        if (dueDate !== undefined) { updateFields.push('dueDate = ?'); updateValues.push(formatMySQLDate(dueDate)); } // Use dueDate
        if (assignedTo !== undefined) { updateFields.push('assignedTo = ?'); updateValues.push(assignedTo); } // Use assignedTo

        if (updateFields.length === 0) {
            return res.status(400).json({ message: 'No fields provided for update.' });
        }

        updateValues.push(goalId);

        connection = await getConnection();
        const [result] = await connection.execute(
            `UPDATE goals SET ${updateFields.join(', ')} WHERE id = ?`,
            updateValues
        );

        if (result.affectedRows === 0) {
            return res.status(404).json({ message: 'Goal not found or no changes made.' });
        }

        const [updatedGoalRaw] = await connection.execute(
            `SELECT
                g.id, g.title, g.description, g.status, g.dueDate, g.createdAt, g.updatedAt,
                p.id AS project_id, p.name AS project_name,
                u.id AS assigned_to_id, u.username AS assigned_to_username, u.email AS assigned_to_email
            FROM goals AS g
            LEFT JOIN projects AS p ON g.projectId = p.id
            LEFT JOIN users AS u ON g.assignedTo = u.id
            WHERE g.id = ?`,
            [goalId]
        );

        const updatedGoal = {
            id: updatedGoalRaw[0].id,
            title: updatedGoalRaw[0].title,
            description: updatedGoalRaw[0].description,
            status: updatedGoalRaw[0].status,
            dueDate: updatedGoalRaw[0].dueDate ? formatMySQLDate(updatedGoalRaw[0].dueDate) : null,
            createdAt: updatedGoalRaw[0].createdAt,
            updatedAt: updatedGoalRaw[0].updatedAt,
            projectId: updatedGoalRaw[0].project_id ? {
                id: updatedGoalRaw[0].project_id,
                name: updatedGoalRaw[0].project_name
            } : null,
            assignedTo: updatedGoalRaw[0].assigned_to_id ? {
                id: updatedGoalRaw[0].assigned_to_id,
                username: updatedGoalRaw[0].assigned_to_username,
                email: updatedGoalRaw[0].assigned_to_email
            } : null
        };
        res.json(updatedGoal);
    } catch (err) {
        console.error('Error updating goal:', err);
        res.status(500).json({ message: 'Error updating goal', error: err.message });
    } finally {
        if (connection) connection.release();
    }
});

app.delete('/api/goals/:id', async (req, res) => {
    const goalId = req.params.id;
    let connection;
    try {
        connection = await getConnection();
        await connection.beginTransaction();

        // Update tasks to set goalId to NULL, as per ON DELETE SET NULL
        await connection.execute('UPDATE tasks SET goalId = NULL WHERE goalId = ?', [goalId]);
        // Delete from project_goals junction table if it was used (your schema does not show it actively used with projectId on goals)
        // If project_goals still exists and connects Goals to Projects, you might need to uncomment:
        // await connection.execute('DELETE FROM project_goals WHERE goalId = ?', [goalId]);

        await connection.execute('DELETE FROM goals WHERE id = ?', [goalId]);

        await connection.commit();
        res.status(200).json({ message: 'Goal deleted successfully!' });
    } catch (error) {
        if (connection) await connection.rollback();
        console.error('Error deleting goal:', error);
        res.status(500).json({ message: 'Error deleting goal', error: error.message });
    } finally {
        if (connection) connection.release();
    }
});


// Task Endpoints
app.post('/tasks/new', async (req, res) => {
    let connection;
    try {
        // Use primaryAssignedTo for the single assignedTo in tasks table,
        // and assignedTo for the junction table (multiple assignees)
        const { title, description, projectId, goalId, primaryAssignedTo, status, priority, dueDate, assignedTo, comments, attachments } = req.body;
        if (!title || !projectId) {
            return res.status(400).json({ message: 'Task title and project ID are required.' });
        }

        connection = await getConnection();
        await connection.beginTransaction();

        // Insert into tasks table with correct column names
        const [taskResult] = await connection.execute(
            `INSERT INTO tasks (title, description, projectId, goalId, assignedTo, status, priority, dueDate)
             VALUES (?, ?, ?, ?, ?, ?, ?, ?)`, // Use projectId, goalId, assignedTo (for primary), dueDate
            [
                title,
                description || null,
                projectId,
                goalId || null,
                primaryAssignedTo || null, // Map to assignedTo in DB
                status || 'To Do',
                priority || 'Medium',
                dueDate ? formatMySQLDate(dueDate) : null
            ]
        );
        const taskId = taskResult.insertId;

        // Insert into task_assigned_users junction table for multiple assignees (if applicable and front-end sends 'assignedTo' as array)
        if (Array.isArray(assignedTo) && assignedTo.length > 0) {
            const assigneeValues = assignedTo.map(userId => [taskId, userId]);
            await connection.query(
                `INSERT IGNORE INTO task_assigned_users (task_id, user_id) VALUES ?`, // Use task_id, user_id
                [assigneeValues]
            );
        }

        // Insert into task_comments table
        if (Array.isArray(comments) && comments.length > 0) {
            const commentValues = comments.map(c => [taskId, c.text, c.author]); // c.author is userId
            await connection.query(
                `INSERT INTO task_comments (task_id, comment_text, author_id) VALUES ?`, // Use task_id, comment_text, author_id
                [commentValues]
            );
        }

        // Insert into task_attachments table
        if (Array.isArray(attachments) && attachments.length > 0) {
            const attachmentValues = attachments.map(a => [taskId, a.filename, a.url]);
            await connection.query(
                `INSERT INTO task_attachments (task_id, filename, url) VALUES ?`, // Use task_id
                [attachmentValues]
            );
        }

        await connection.commit();

        const [newTaskRaw] = await connection.execute(
            `SELECT
                t.id, t.title, t.description, t.status, t.priority, t.dueDate, t.createdAt, t.updatedAt,
                p.id AS project_id, p.name AS project_name,
                g.id AS goal_id, g.title AS goal_title,
                u.id AS primary_assigned_id, u.username AS primary_assigned_username, u.email AS primary_assigned_email
            FROM tasks AS t
            JOIN projects AS p ON t.projectId = p.id
            LEFT JOIN goals AS g ON t.goalId = g.id
            LEFT JOIN users AS u ON t.assignedTo = u.id
            WHERE t.id = ?`,
            [taskId]
        );

        const [taskAssigneesRaw] = await connection.execute(
            `SELECT u.id, u.username, u.email
            FROM task_assigned_users AS tau
            JOIN users AS u ON tau.user_id = u.id
            WHERE tau.task_id = ?`,
            [taskId]
        );

        const [taskCommentsRaw] = await connection.execute(
            `SELECT tc.id, tc.commentText AS text, tc.createdAt, u.id AS author_id, u.username AS author_username, u.email AS author_email
            FROM task_comments AS tc
            LEFT JOIN users AS u ON tc.authorId = u.id
            WHERE tc.taskId = ?`,
            [taskId]
        );

        const [taskAttachmentsRaw] = await connection.execute(
            `SELECT ta.id, ta.filename, ta.url, ta.uploadedAt AS createdAt
            FROM task_attachments AS ta
            WHERE ta.taskId = ?`,
            [taskId]
        );

        const newTask = {
            id: newTaskRaw[0].id,
            title: newTaskRaw[0].title,
            description: newTaskRaw[0].description,
            status: newTaskRaw[0].status,
            priority: newTaskRaw[0].priority,
            dueDate: newTaskRaw[0].dueDate ? formatMySQLDate(newTaskRaw[0].dueDate) : null,
            createdAt: newTaskRaw[0].createdAt,
            updatedAt: newTaskRaw[0].updatedAt,
            projectId: { id: newTaskRaw[0].project_id, name: newTaskRaw[0].project_name },
            goalId: newTaskRaw[0].goal_id ? { id: newTaskRaw[0].goal_id, title: newTaskRaw[0].goal_title } : null,
            assignedTo: taskAssigneesRaw, // This is the array (multiple assignees)
            primaryAssignedTo: newTaskRaw[0].primary_assigned_id ? { // This is the single assignedTo
                id: newTaskRaw[0].primary_assigned_id,
                username: newTaskRaw[0].primary_assigned_username,
                email: newTaskRaw[0].primary_assigned_email
            } : null,
            comments: taskCommentsRaw.map(comment => ({
                id: comment.id,
                text: comment.text,
                createdAt: comment.createdAt,
                author: comment.author_id ? {
                    id: comment.author_id,
                    username: comment.author_username,
                    email: comment.author_email
                } : null
            })),
            attachments: taskAttachmentsRaw
        };

        res.status(201).json(newTask);
    } catch (err) {
        console.error('Error creating task:', err);
        if (connection) {
            await connection.rollback();
        }
        res.status(500).json({ message: 'Error creating task', error: err.message });
    } finally {
        if (connection) connection.release();
    }
});

app.get('/tasks/find', async (req, res) => { // This route seems to be intended for finding all tasks, or filtered tasks.
    let connection;
    try {
        connection = await getConnection();
        const [tasksRaw] = await connection.execute(
            `SELECT
                t.id, t.title, t.description, t.status, t.priority, t.dueDate, t.createdAt, t.updatedAt,
                p.id AS project_id, p.name AS project_name,
                g.id AS goal_id, g.title AS goal_title,
                u.id AS primary_assigned_id, u.username AS primary_assigned_username, u.email AS primary_assigned_email
            FROM tasks AS t
            LEFT JOIN projects AS p ON t.projectId = p.id
            LEFT JOIN goals AS g ON t.goalId = g.id
            LEFT JOIN users AS u ON t.assignedTo = u.id` // Use assignedTo for primary
        );

        const tasksWithDetails = [];
        for (const task of tasksRaw) {
            const [taskAssigneesRaw] = await connection.execute(
                `SELECT u.id, u.username, u.email
                FROM task_assigned_users AS tau
                JOIN users AS u ON tau.user_id = u.id
                WHERE tau.task_id = ?`,
                [task.id]
            );

            const [taskCommentsRaw] = await connection.execute(
                `SELECT tc.id, tc.commentText AS text, tc.createdAt, u.id AS author_id, u.username AS author_username, u.email AS author_email
                FROM task_comments AS tc
                LEFT JOIN users AS u ON tc.authorId = u.id
                WHERE tc.taskId = ?`,
                [task.id]
            );

            const [taskAttachmentsRaw] = await connection.execute(
                `SELECT ta.id, ta.filename, ta.url, ta.uploadedAt AS createdAt
                FROM task_attachments AS ta
                WHERE ta.taskId = ?`,
                [task.id]
            );

            tasksWithDetails.push({
                id: task.id,
                title: task.title,
                description: task.description,
                status: task.status,
                priority: task.priority,
                dueDate: task.dueDate ? formatMySQLDate(task.dueDate) : null,
                createdAt: task.createdAt,
                updatedAt: task.updatedAt,
                projectId: task.project_id ? { id: task.project_id, name: task.project_name } : null, // project_id can be null
                goalId: task.goal_id ? { id: task.goal_id, title: task.goal_title } : null, // goal_id can be null
                assignedTo: taskAssigneesRaw, // This is the array (multiple assignees)
                primaryAssignedTo: task.primary_assigned_id ? { // This is the single assignedTo (from DB assignedTo column)
                    id: task.primary_assigned_id,
                    username: task.primary_assigned_username,
                    email: task.primary_assigned_email
                } : null,
                comments: taskCommentsRaw.map(comment => ({
                    id: comment.id,
                    text: comment.text,
                    createdAt: comment.createdAt,
                    author: comment.author_id ? {
                        id: comment.author_id,
                        username: comment.author_username,
                        email: comment.author_email
                    } : null
                })),
                attachments: taskAttachmentsRaw
            });
        }
        res.json(tasksWithDetails);
    } catch (err) {
        console.error('Error fetching tasks:', err);
        res.status(500).json({ message: 'Error fetching tasks', error: err.message });
    } finally {
        if (connection) connection.release();
    }
});

app.patch('/tasks/update/:id', async (req, res) => {
    let connection;
    try {
        const taskId = req.params.id;
        const { title, description, projectId, goalId, primaryAssignedTo, status, priority, dueDate, assignedTo, comments, attachments } = req.body;

        const updateFields = [];
        const updateValues = [];

        if (title) { updateFields.push('title = ?'); updateValues.push(title); }
        if (description !== undefined) { updateFields.push('description = ?'); updateValues.push(description); }
        if (projectId !== undefined) { updateFields.push('projectId = ?'); updateValues.push(projectId); }
        if (goalId !== undefined) { updateFields.push('goalId = ?'); updateValues.push(goalId); }
        if (primaryAssignedTo !== undefined) { updateFields.push('assignedTo = ?'); updateValues.push(primaryAssignedTo); } // Map to assignedTo in DB
        if (status) { updateFields.push('status = ?'); updateValues.push(status); }
        if (priority) { updateFields.push('priority = ?'); updateValues.push(priority); }
        if (dueDate !== undefined) { updateFields.push('dueDate = ?'); updateValues.push(formatMySQLDate(dueDate)); }

        if (updateFields.length === 0 && !Array.isArray(assignedTo) && !Array.isArray(comments) && !Array.isArray(attachments)) {
            return res.status(400).json({ message: 'No fields provided for update.' });
        }

        connection = await getConnection();
        await connection.beginTransaction();

        if (updateFields.length > 0) {
            updateValues.push(taskId);
            await connection.execute(
                `UPDATE tasks SET ${updateFields.join(', ')} WHERE id = ?`,
                updateValues
            );
        }

        // Handle multiple assignees (UserId array)
        if (Array.isArray(assignedTo)) {
            await connection.execute('DELETE FROM task_assigned_users WHERE task_id = ?', [taskId]);
            if (assignedTo.length > 0) {
                const assigneeValues = assignedTo.map(userId => [taskId, userId]);
                await connection.query(
                    `INSERT IGNORE INTO task_assigned_users (task_id, user_id) VALUES ?`,
                    [assigneeValues]
                );
            }
        }

        // Handle comments: Only add new ones for PATCH
        if (Array.isArray(comments) && comments.length > 0) {
            const newCommentsToInsert = comments.filter(c => !c.id);
            if (newCommentsToInsert.length > 0) {
                const commentValues = newCommentsToInsert.map(c => [taskId, c.text, c.author]);
                await connection.query(
                    `INSERT INTO task_comments (task_id, comment_text, author_id) VALUES ?`,
                    [commentValues]
                );
            }
        }

        // Handle attachments: Only add new ones for PATCH
        if (Array.isArray(attachments) && attachments.length > 0) {
            const newAttachmentsToInsert = attachments.filter(a => !a.id);
            if (newAttachmentsToInsert.length > 0) {
                const attachmentValues = newAttachmentsToInsert.map(a => [taskId, a.filename, a.url]);
                await connection.query(
                    `INSERT INTO task_attachments (task_id, filename, url) VALUES ?`,
                    [attachmentValues]
                );
            }
        }

        await connection.commit();

        const [updatedTaskRaw] = await connection.execute(
            `SELECT
                t.id, t.title, t.description, t.status, t.priority, t.dueDate, t.createdAt, t.updatedAt,
                p.id AS project_id, p.name AS project_name,
                g.id AS goal_id, g.title AS goal_title,
                u.id AS primary_assigned_id, u.username AS primary_assigned_username, u.email AS primary_assigned_email
            FROM tasks AS t
            LEFT JOIN projects AS p ON t.projectId = p.id
            LEFT JOIN goals AS g ON t.goalId = g.id
            LEFT JOIN users AS u ON t.assignedTo = u.id
            WHERE t.id = ?`,
            [taskId]
        );

        if (updatedTaskRaw.length === 0) {
            return res.status(404).json({ message: 'Task not found.' });
        }

        const [taskAssigneesRaw] = await connection.execute(
            `SELECT u.id, u.username, u.email
            FROM task_assigned_users AS tau
            JOIN users AS u ON tau.user_id = u.id
            WHERE tau.task_id = ?`,
            [taskId]
        );

        const [taskCommentsRaw] = await connection.execute(
            `SELECT tc.id, tc.commentText AS text, tc.createdAt, u.id AS author_id, u.username AS author_username, u.email AS author_email
            FROM task_comments AS tc
            LEFT JOIN users AS u ON tc.authorId = u.id
            WHERE tc.taskId = ?`,
            [taskId]
        );

        const [taskAttachmentsRaw] = await connection.execute(
            `SELECT ta.id, ta.filename, ta.url, ta.uploadedAt AS createdAt
            FROM task_attachments AS ta
            WHERE ta.taskId = ?`,
            [taskId]
        );

        const updatedTask = {
            id: updatedTaskRaw[0].id,
            title: updatedTaskRaw[0].title,
            description: updatedTaskRaw[0].description,
            status: updatedTaskRaw[0].status,
            priority: updatedTaskRaw[0].priority,
            dueDate: updatedTaskRaw[0].dueDate ? formatMySQLDate(updatedTaskRaw[0].dueDate) : null,
            createdAt: updatedTaskRaw[0].createdAt,
            updatedAt: updatedTaskRaw[0].updatedAt,
            projectId: updatedTaskRaw[0].projectId ? { id: updatedTaskRaw[0].projectId, name: updatedTaskRaw[0].project_name } : null,
            goalId: updatedTaskRaw[0].goalId ? { id: updatedTaskRaw[0].goalId, title: updatedTaskRaw[0].goal_title } : null,
            assignedTo: taskAssigneesRaw,
            primaryAssignedTo: updatedTaskRaw[0].primary_assigned_id ? {
                id: updatedTaskRaw[0].primary_assigned_id,
                username: updatedTaskRaw[0].primary_assigned_username,
                email: updatedTaskRaw[0].primary_assigned_email
            } : null,
            comments: taskCommentsRaw.map(comment => ({
                id: comment.id,
                text: comment.text,
                createdAt: comment.createdAt,
                author: comment.author_id ? {
                    id: comment.author_id,
                    username: comment.author_username,
                    email: comment.author_email
                } : null
            })),
            attachments: taskAttachmentsRaw
        };

        res.json(updatedTask);
    } catch (err) {
        console.error('Error updating task:', err);
        if (connection) {
            await connection.rollback();
        }
        res.status(500).json({ message: 'Error updating task', error: err.message });
    } finally {
        if (connection) connection.release();
    }
});

// DELETE a task
app.delete('/api/tasks/:id', async (req, res) => {
    const taskId = req.params.id;
    let connection;
    try {
        connection = await getConnection();
        await connection.beginTransaction();

        // These should ideally CASCADE from tasks table. Explicit deletes are safer if not all FKs are CASCADE.
await connection.execute('DELETE FROM task_assigned_users WHERE task_id = ?', [taskId]);
        await connection.execute('DELETE FROM task_comments WHERE taskId = ?', [taskId]);
        await connection.execute('DELETE FROM task_attachments WHERE taskId = ?', [taskId]);

        await connection.execute('DELETE FROM tasks WHERE id = ?', [taskId]);

        await connection.commit();
        res.status(200).json({ message: 'Task deleted successfully!' });
    } catch (error) {
        if (connection) await connection.rollback();
        console.error('Error deleting task:', error);
        res.status(500).json({ message: 'Error deleting task', error: error.message });
    } finally {
        if (connection) connection.release();
    }
});


// Progress Updates API Routes
app.post('/api/progress-updates', async (req, res) => {
    const { description, projectId, updatedBy } = req.body;

    // Validate required fields
    if (!description) {
        return res.status(400).json({ message: 'Description is required' });
    }
    if (!projectId) {
        return res.status(400).json({ message: 'Project ID is required' });
    }

    // Default to system user (ID 0) if not provided
    const effectiveUpdatedBy = updatedBy || 1;

    let connection;
    try {
        connection = await getConnection();
        await connection.beginTransaction();

        // Validate project exists
        const [project] = await connection.execute('SELECT id FROM projects WHERE id = ?', [projectId]);
        if (!project.length) {
            return res.status(400).json({ message: 'Project not found' });
        }

        // Validate user exists (even for system user)
        const [user] = await connection.execute('SELECT id FROM users WHERE id = ?', [effectiveUpdatedBy]);
        if (!user.length) {
            return res.status(400).json({ message: 'User not found' });
        }

        // Create the progress update
        const [result] = await connection.execute(
            'INSERT INTO progress_updates (description, projectId, updatedBy, updateDate) VALUES (?, ?, ?, NOW())',
            [description, projectId, effectiveUpdatedBy]
        );

        await connection.commit();

        // Return success response
        res.status(201).json({ 
            message: 'Progress update created successfully',
            updateId: result.insertId
        });

    } catch (error) {
        if (connection) await connection.rollback();
        console.error('Error creating progress update:', error);
        res.status(500).json({ 
            message: 'Error creating progress update', 
            error: error.message 
        });
    } finally {
        if (connection) connection.release();
    }
});
app.get('/api/progress-updates/:id', async (req, res) => {
    const updateId = req.params.id;
    let connection;
    try {
        connection = await getConnection();
        const [rows] = await connection.execute(`
            SELECT pu.id, pu.description, pu.updateDate, pu.projectId, u.id AS updatedById, u.username AS updatedByUsername
            FROM progress_updates pu
            LEFT JOIN users u ON pu.updatedBy = u.id
            WHERE pu.id = ?
        `, [updateId]);

        if (rows.length === 0) {
            return res.status(404).json({ message: 'Progress update not found' });
        }

        const update = rows[0];
        const formattedUpdate = {
            _id: update.id,
            description: update.description,
            date: update.updateDate ? formatMySQLDate(update.updateDate) : null,
            projectId: update.projectId,
            updatedBy: update.updatedById ? { _id: update.updatedById, username: update.updatedByUsername } : null
        };
        res.json(formattedUpdate);
    } catch (error) {
        console.error('Error fetching progress update:', error);
        res.status(500).json({ message: 'Error fetching progress update', error: error.message });
    } finally {
        if (connection) connection.release();
    }
});

app.put('/api/progress-updates/:id', async (req, res) => {
    const updateId = req.params.id;
    const { description, updatedBy } = req.body;

    if (!description || !updatedBy) {
        return res.status(400).json({ message: 'Missing required fields: description, updatedBy' });
    }

    let connection;
    try {
        connection = await getConnection();
        await connection.beginTransaction();

        await connection.execute(
            'UPDATE progress_updates SET description = ?, updatedBy = ?, updateDate = NOW() WHERE id = ?',
            [description, updatedBy, updateId]
        );

        await connection.commit();
        res.status(200).json({ message: 'Progress update updated successfully!' });

    } catch (error) {
        if (connection) await connection.rollback();
        console.error('Error updating progress update:', error);
        res.status(500).json({ message: 'Error updating progress update', error: error.message });
    } finally {
        if (connection) connection.release();
    }
});

app.delete('/api/progress-updates/:id', async (req, res) => {
    const updateId = req.params.id;
    let connection;
    try {
        connection = await getConnection();
        await connection.beginTransaction();
        await connection.execute('DELETE FROM progress_updates WHERE id = ?', [updateId]);
        await connection.commit();
        res.status(200).json({ message: 'Progress update deleted successfully!' });
    } catch (error) {
        if (connection) await connection.rollback();
        console.error('Error deleting progress update:', error);
        res.status(500).json({ message: 'Error deleting progress update', error: error.message });
    } finally {
        if (connection) connection.release();
    }
});
app.get('/reports', async (req, res) => {
    try {
        // Fetch completed projects count
        const [completedProjectsResult] = await pool.query(
            "SELECT COUNT(*) AS completedProjects FROM projects WHERE status = 'Completed';"
        );
        const completedProjects = completedProjectsResult[0].completedProjects;

        // Fetch completed goals and who completed them
        const [completedGoalsResult] = await pool.query(
            `SELECT g.title AS goalTitle, u.username AS completedBy
             FROM goals g
             JOIN users u ON g.assignedTo = u.id
             WHERE g.status = 'Completed';`
        );
        const completedGoals = completedGoalsResult;

        // Fetch completed tasks count
        const [completedTasksResult] = await pool.query(
            "SELECT COUNT(*) AS completedTasks FROM tasks WHERE status = 'Done';"
        );
        const completedTasks = completedTasksResult[0].completedTasks;

        // Render the EJS page with the fetched data
        res.render('reports', {
            completedProjects,
            completedGoals,
            completedTasks
        });

    } catch (error) {
        console.error('Error fetching report data:', error);
        res.status(500).send('Error generating report.');
    }
});
app.listen(port, () => {
    console.log(`Server running on http://localhost:${port}`);
});