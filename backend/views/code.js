// DESCRIBE goals;
// [ Edit inline ] [ Edit ] [ Create PHP code ]
// Field
// Type
// Null
// Key
// Default
// Extra
// id
// int(11)
// NO
// PRI
// NULL
// auto_increment
// title
// varchar(255)
// NO
// NULL
// description
// text
// YES
// NULL
// projectId
// int(11)
// YES
// MUL
// NULL
// status
// enum('Not Started','In Progress','Completed')
// YES
// Not Started
// dueDate
// date
// YES
// NULL
// assignedTo
// int(11)
// YES
// MUL
// NULL
// createdAt
// timestamp
// NO
// current_timestamp()
// updatedAt
// timestamp
// NO
// current_timestamp()
// on update current_timestamp()



// DESCRIBE progress_updates;
// [ Edit inline ] [ Edit ] [ Create PHP code ]
// Field
// Type
// Null
// Key
// Default
// Extra
// id
// int(11)
// NO
// PRI
// NULL
// auto_increment
// projectId
// int(11)
// NO
// MUL
// NULL
// description
// text
// NO
// NULL
// updateDate
// timestamp
// NO
// current_timestamp()
// updatedBy
// int(11)
// YES
// MUL
// NULL
// Query results operations

// DESCRIBE projects;
// [ Edit inline ] [ Edit ] [ Create PHP code ]
// Field
// Type
// Null
// Key
// Default
// Extra
// id
// int(11)
// NO
// PRI
// NULL
// auto_increment
// name
// varchar(255)
// NO
// NULL
// description
// text
// YES
// NULL
// budget
// decimal(10,2)
// YES
// NULL
// startDate
// date
// YES
// NULL
// endDate
// date
// YES
// NULL
// status
// enum('Not Started','In Progress','On Hold','Completed','Cancelled')
// NO
// Not Started
// priority
// enum('Low','Medium','High','Critical')
// NO
// Medium
// managerId
// int(11)
// YES
// MUL
// NULL
// createdAt
// timestamp
// NO
// current_timestamp()
// updatedAt
// timestamp
// NO
// current_timestamp()
// on update current_timestamp()
// start_date
// date
// YES
// NULL
// end_date
// date
// YES
// NULL
// manager_id
// int(11)
// YES
// MUL
// NULL
// created_at
// timestamp
// NO
// current_timestamp()
// updated_at
// timestamp
// NO
// current_timestamp()
// on update current_timestamp()
// Query results operations



// DESCRIBE project_team_members;
// [ Edit inline ] [ Edit ] [ Create PHP code ]
// Field
// Type
// Null
// Key
// Default
// Extra
// project_id
// int(11)
// NO
// PRI
// NULL
// user_id
// int(11)
// NO
// PRI
// NULL


// DESCRIBE tasks;
// [ Edit inline ] [ Edit ] [ Create PHP code ]
// Field
// Type
// Null
// Key
// Default
// Extra
// id
// int(11)
// NO
// PRI
// NULL
// auto_increment
// title
// varchar(255)
// NO
// NULL
// description
// text
// YES
// NULL
// projectId
// int(11)
// YES
// MUL
// NULL
// goalId
// int(11)
// YES
// MUL
// NULL
// assignedTo
// int(11)
// YES
// MUL
// NULL
// status
// enum('To Do','In Progress','Blocked','Done')
// YES
// To Do
// priority
// enum('Low','Medium','High')
// YES
// Medium
// dueDate
// date
// YES
// NULL
// createdAt
// timestamp
// NO
// current_timestamp()
// updatedAt
// timestamp
// NO
// current_timestamp()
// on update current_timestamp()


// DESCRIBE task_attachments;
// [ Edit inline ] [ Edit ] [ Create PHP code ]
// Field
// Type
// Null
// Key
// Default
// Extra
// id
// int(11)
// NO
// PRI
// NULL
// auto_increment
// taskId
// int(11)
// NO
// MUL
// NULL
// filename
// varchar(255)
// YES
// NULL
// url
// varchar(2048)
// YES
// NULL
// uploadedAt
// timestamp
// NO
// current_timestamp()



// DESCRIBE task_comments;
// [ Edit inline ] [ Edit ] [ Create PHP code ]
// Field
// Type
// Null
// Key
// Default
// Extra
// id
// int(11)
// NO
// PRI
// NULL
// auto_increment
// taskId
// int(11)
// NO
// MUL
// NULL
// commentText
// text
// YES
// NULL
// authorId
// int(11)
// YES
// MUL
// NULL
// createdAt
// timestamp
// NO
// current_timestamp()


// DESCRIBE users;
// [ Edit inline ] [ Edit ] [ Create PHP code ]
// Field
// Type
// Null
// Key
// Default
// Extra
// id
// int(11)
// NO
// PRI
// NULL
// auto_increment
// username
// varchar(255)
// NO
// UNI
// NULL
// email
// varchar(255)
// NO
// UNI
// NULL
// password
// varchar(255)
// NO
// NULL
// role
// enum('admin','manager','member')
// YES
// member
// createdAt
// timestamp
// NO
// current_timestamp()
// updatedAt
// timestamp
// NO
// current_timestamp()
// on update current_timestamp()
// project_description
// text
// YES
// NULL
// created_at
// timestamp
// NO
// current_timestamp()
// updated_at
// timestamp
// NO
// current_timestamp()
// on update current_timestamp()


// Load environment variables early
require('dotenv').config();

const express = require('express');
const bodyParser = require('body-parser');
const cors = require('cors');
const path = require('path');
const app = express();

// Import your database connection utility
// Assuming db.js now exports 'getConnection' for a connection pool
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
        "GET, POST, PATCH, DELETE, OPTIONS, PUT" // Added PUT for project update
    );
    next();
});

// Helper function to format dates for MySQL
const formatMySQLDate = (date) => {
    if (!date) return null;
    const d = new Date(date);
    // Format: YYYY-MM-DD HH:MM:SS
    return d.toISOString().slice(0, 19).replace('T', ' ');
};

// --- API Endpoints ---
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
    res.render("users");
});
app.get('/myProjects', (req, res) => {
    res.render("projects");
});
app.get('/projectDetails', (req, res) => {
    res.render("projectDetails");
});
app.get('/myGoals', (req, res) => {
    res.render("goals");
});
app.get('/myTasks', (req, res) => {
    res.render("tasks");
});

// User Endpoints
app.post('/users/create', async (req, res) => {
    let connection;
    try {
        const { username, email, password, role, project_description } = req.body;
        if (!username || !email || !password) {
            return res.status(400).json({ message: 'Username, email, and password are required.' });
        }

        connection = await getConnection();
        const [result] = await connection.execute(
            'INSERT INTO users (username, email, password, role, project_description) VALUES (?, ?, ?, ?, ?)',
            [username, email, password, role || 'member', project_description || null]
        );

        // Fetch the newly created user to return
        const [newUserRows] = await connection.execute(
            'SELECT id, username, email, role, project_description, created_at, updated_at FROM users WHERE id = ?',
            [result.insertId]
        );

        res.status(201).json(newUserRows[0]);
    } catch (err) {
        console.error('Error creating user:', err);
        // Check for duplicate entry error (MySQL error code 1062)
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
        const [rows] = await connection.execute(
            'SELECT id, username, email, role, project_description, created_at, updated_at FROM users WHERE id = ?',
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
        const [rows] = await connection.execute(
            'SELECT id, username, email, role, project_description, created_at, updated_at FROM users'
        );
        res.json(rows);
    } catch (err) {
        console.error('Error fetching users:', err);
        res.status(500).json({ message: 'Error fetching users', error: err.message });
    } finally {
        if (connection) connection.release();
    }
});

// Edit user details
app.patch('/users/update/:id', async (req, res) => {
  let connection;
  try {
    connection = await pool.getConnection(); // Changed from connectDB() to pool.getConnection()
    const userId = req.params.id;
    const { username, email, password, role } = req.body;
    
    const updateFields = [];
    const updateValues = [];

    if (username) {
      updateFields.push('username = ?');
      updateValues.push(username);
    }
    if (email) {
      updateFields.push('email = ?');
      updateValues.push(email);
    }
    if (password) {
      updateFields.push('password = ?');
      updateValues.push(password);
    }
    if (role) {
      updateFields.push('role = ?');
      updateValues.push(role);
    }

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
      'SELECT id, username, email, role FROM users WHERE id = ?',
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
    if (connection) connection.release(); // Now this will work
  }
});
// Project Endpoints (Expanded)
app.get('/allProjects', async (req, res) => {
    let connection;
    try {
        connection = await getConnection();
        // SQL JOINs to get manager and team member details
        const [projectsRaw] = await connection.execute(
            `SELECT
                p.id, p.name, p.description, p.budget, p.start_date, p.end_date, p.status, p.priority,
                p.created_at, p.updated_at,
                m.id AS manager_id, m.username AS manager_username, m.email AS manager_email
            FROM projects AS p
            LEFT JOIN users AS m ON p.manager_id = m.id`
        );

        // Fetch team members separately for each project
        const projectsWithDetails = [];
        for (const project of projectsRaw) {
            const [teamMembersRaw] = await connection.execute(
                `SELECT u.id, u.username, u.email
                FROM project_team_members AS ptm
                JOIN users AS u ON ptm.user_id = u.id
                WHERE ptm.project_id = ?`,
                [project.id]
            );

            // Reconstruct the object similar to Mongoose populate
            projectsWithDetails.push({
                ...project,
                manager: project.manager_id ? {
                    id: project.manager_id,
                    username: project.manager_username,
                    email: project.manager_email
                } : null,
                teamMembers: teamMembersRaw
            });
            // Clean up manager_id, manager_username, manager_email from top level
            delete projectsWithDetails[projectsWithDetails.length - 1].manager_id;
            delete projectsWithDetails[projectsWithDetails.length - 1].manager_username;
            delete projectsWithDetails[projectsWithDetails.length - 1].manager_email;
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
        const { name, description, budget, startDate, endDate, status, priority, manager, teamMembers } = req.body;
        if (!name) {
            return res.status(400).json({ message: 'Project name is required.' });
        }

        connection = await getConnection();
        await connection.beginTransaction(); // Start a transaction for multi-table inserts

        // 1. Insert into projects table
        const [projectResult] = await connection.execute(
            `INSERT INTO projects (name, description, budget, start_date, end_date, status, priority, manager_id)
             VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
            [
                name,
                description || null,
                budget || null,
                formatMySQLDate(startDate) || formatMySQLDate(new Date()),
                formatMySQLDate(endDate) || null,
                status || 'Not Started',
                priority || 'Medium',
                manager || null // manager should be user ID
            ]
        );
        const projectId = projectResult.insertId;

        // 2. Insert into project_team_members junction table if teamMembers are provided
        if (Array.isArray(teamMembers) && teamMembers.length > 0) {
            const teamMemberValues = teamMembers.map(memberId => [projectId, memberId]);
            // Use ON CONFLICT IGNORE if you want to prevent errors for duplicate assignments
            await connection.query(
                `INSERT IGNORE INTO project_team_members (project_id, user_id) VALUES ?`,
                [teamMemberValues]
            );
        }

        await connection.commit(); // Commit the transaction

        // Fetch the newly created project with populated data for response
        const [newProjectRaw] = await connection.execute(
            `SELECT
                p.id, p.name, p.description, p.budget, p.start_date, p.end_date, p.status, p.priority,
                p.created_at, p.updated_at,
                m.id AS manager_id, m.username AS manager_username, m.email AS manager_email
            FROM projects AS p
            LEFT JOIN users AS m ON p.manager_id = m.id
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
            ...newProjectRaw[0],
            manager: newProjectRaw[0].manager_id ? {
                id: newProjectRaw[0].manager_id,
                username: newProjectRaw[0].manager_username,
                email: newProjectRaw[0].manager_email
            } : null,
            teamMembers: teamMembersRaw
        };
        delete newProject.manager_id;
        delete newProject.manager_username;
        delete newProject.manager_email;

        res.status(201).json(newProject);
    } catch (err) {
        console.error('Error adding project:', err);
        if (connection) {
            await connection.rollback(); // Rollback on error
        }
        res.status(500).json({ message: 'Error adding project', error: err.message });
    } finally {
        if (connection) connection.release();
    }
});

// To find the details of one project
app.get('/projects/findOne/:id', async (req, res) => {
    let connection;
    try {
        const projectId = req.params.id;
        connection = await getConnection();

        const [projectRaw] = await connection.execute(
            `SELECT
                p.id, p.name, p.description, p.budget, p.start_date, p.end_date, p.status, p.priority,
                p.created_at, p.updated_at,
                m.id AS manager_id, m.username AS manager_username, m.email AS manager_email
            FROM projects AS p
            LEFT JOIN users AS m ON p.manager_id = m.id
            WHERE p.id = ?`,
            [projectId]
        );

        if (projectRaw.length === 0) {
            return res.status(404).json({ message: 'Project not found' });
        }

        const project = { ...projectRaw[0] };

        // Fetch team members
        const [teamMembersRaw] = await connection.execute(
            `SELECT u.id, u.username, u.email
            FROM project_team_members AS ptm
            JOIN users AS u ON ptm.user_id = u.id
            WHERE ptm.project_id = ?`,
            [projectId]
        );

        // Reconstruct for consistency with Mongoose populate
        project.manager = project.manager_id ? {
            id: project.manager_id,
            username: project.manager_username,
            email: project.manager_email
        } : null;
        project.teamMembers = teamMembersRaw;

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

// Update project details
app.put('/projects/update/:id', async (req, res) => {
    let connection;
    try {
        const projectId = req.params.id;
        const { name, description, budget, startDate, endDate, status, priority, manager, teamMembers } = req.body;

        const updateFields = [];
        const updateValues = [];

        if (name) { updateFields.push('name = ?'); updateValues.push(name); }
        if (description !== undefined) { updateFields.push('description = ?'); updateValues.push(description); }
        if (budget !== undefined) { updateFields.push('budget = ?'); updateValues.push(budget); }
        if (startDate) { updateFields.push('start_date = ?'); updateValues.push(formatMySQLDate(startDate)); }
        if (endDate !== undefined) { updateFields.push('end_date = ?'); updateValues.push(formatMySQLDate(endDate)); }
        if (status) { updateFields.push('status = ?'); updateValues.push(status); }
        if (priority) { updateFields.push('priority = ?'); updateValues.push(priority); }
        if (manager !== undefined) { updateFields.push('manager_id = ?'); updateValues.push(manager); }

        if (updateFields.length === 0 && !teamMembers) {
            return res.status(400).json({ message: 'No fields provided for update.' });
        }

        connection = await getConnection();
        await connection.beginTransaction();

        if (updateFields.length > 0) {
            updateValues.push(projectId);
            const [result] = await connection.execute(
                `UPDATE projects SET ${updateFields.join(', ')} WHERE id = ?`,
                updateValues
            );
            if (result.affectedRows === 0) {
                // This could mean project not found OR no changes made to existing values
                // We'll proceed to check team members, then report 404 if overall no change/not found.
            }
        }

        // Handle team members: This is more complex.
        // Option 1: Delete all existing and re-insert new ones
        if (Array.isArray(teamMembers)) {
            await connection.execute('DELETE FROM project_team_members WHERE project_id = ?', [projectId]);
            if (teamMembers.length > 0) {
                const teamMemberValues = teamMembers.map(memberId => [projectId, memberId]);
                await connection.query(
                    `INSERT IGNORE INTO project_team_members (project_id, user_id) VALUES ?`,
                    [teamMemberValues]
                );
            }
        }

        await connection.commit();

        // Fetch the updated project for response
        const [updatedProjectRaw] = await connection.execute(
            `SELECT
                p.id, p.name, p.description, p.budget, p.start_date, p.end_date, p.status, p.priority,
                p.created_at, p.updated_at,
                m.id AS manager_id, m.username AS manager_username, m.email AS manager_email
            FROM projects AS p
            LEFT JOIN users AS m ON p.manager_id = m.id
            WHERE p.id = ?`,
            [projectId]
        );

        if (updatedProjectRaw.length === 0) {
            return res.status(404).json({ message: 'Project not found.' });
        }

        const [teamMembersFetched] = await connection.execute(
            `SELECT u.id, u.username, u.email
            FROM project_team_members AS ptm
            JOIN users AS u ON ptm.user_id = u.id
            WHERE ptm.project_id = ?`,
            [projectId]
        );

        const updatedProject = {
            ...updatedProjectRaw[0],
            manager: updatedProjectRaw[0].manager_id ? {
                id: updatedProjectRaw[0].manager_id,
                username: updatedProjectRaw[0].manager_username,
                email: updatedProjectRaw[0].manager_email
            } : null,
            teamMembers: teamMembersFetched
        };
        delete updatedProject.manager_id;
        delete updatedProject.manager_username;
        delete updatedProject.manager_email;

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

// Delete project
app.delete('/projects/delete/:id', async (req, res) => {
    let connection;
    try {
        const projectId = req.params.id;
        connection = await getConnection();
        await connection.beginTransaction(); // Use transaction for cascading deletes

        // MySQL's CASCADE DELETE on foreign keys will handle related goals, tasks, etc.
        // Ensure your foreign key constraints in your SQL schema include ON DELETE CASCADE
        // for `goals`, `tasks`, `project_team_members`, `task_comments`, `task_attachments` tables.
        // If they don't, you would need to manually delete from those tables here before deleting the project.

        const [result] = await connection.execute('DELETE FROM projects WHERE id = ?', [projectId]);

        if (result.affectedRows === 0) {
            await connection.rollback();
            return res.status(404).json({ message: 'Project not found' });
        }

        await connection.commit();
        res.status(204).send(); // 204 No Content for successful deletion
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
app.get('/api/projects', async (req, res) => {
    let connection;
    try {
        connection = await getConnection(); // Get a connection from your pool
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

        // For each project, fetch associated team members, goals, and tasks
        const projectsWithDetails = await Promise.all(rows.map(async project => {
            // Fetch team members
            const [teamMembers] = await connection.execute(`
                SELECT u.id, u.username
                FROM project_team_members ptm
                JOIN users u ON ptm.userId = u.id
                WHERE ptm.project_id = ?
            `, [project.id]);

            // Fetch associated goals
            const [goals] = await connection.execute(`
                SELECT g.id, g.title
                FROM project_goals pg
                JOIN goals g ON pg.goalId = g.id
                WHERE pg.projectId = ?
            `, [project.id]);

            // Fetch associated tasks
            const [tasks] = await connection.execute(`
                SELECT t.id, t.title
                FROM project_tasks pt
                JOIN tasks t ON pt.taskId = t.id
                WHERE pt.projectId = ?
            `, [project.id]);

            // Transform the project object to match frontend expectations (_id, manager object)
            return {
                _id: project.id,
                name: project.name,
                description: project.description,
                budget: project.budget,
                startDate: project.startDate ? formatMySQLDate(project.startDate) : null, // Use your formatter
                endDate: project.endDate ? formatMySQLDate(project.endDate) : null,     // Use your formatter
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

// POST a new project
app.post('/api/projects', async (req, res) => {
    const { name, description, budget, startDate, endDate, status, priority, managerId, teamMemberIds, goalIds, taskIds } = req.body;

    let connection;
    try {
        connection = await getConnection(); // Get a connection from your pool
        await connection.beginTransaction();

        // 1. Insert into projects table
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
                managerId === '' ? null : managerId // Ensure managerId is null if empty string
            ]
        );
        const projectId = projectResult.insertId;

        // 2. Insert team members (if any)
        if (teamMemberIds && teamMemberIds.length > 0) {
            const teamMemberValues = teamMemberIds.map(id => [projectId, id]);
            await connection.query('INSERT INTO project_team_members (projectId, userId) VALUES ?', [teamMemberValues]);
        }

        // 3. Insert associated goals (if any)
        if (goalIds && goalIds.length > 0) {
            const goalValues = goalIds.map(id => [projectId, id]);
            await connection.query('INSERT INTO project_goals (projectId, goalId) VALUES ?', [goalValues]);
        }

        // 4. Insert associated tasks (if any)
        if (taskIds && taskIds.length > 0) {
            const taskValues = taskIds.map(id => [projectId, id]);
            await connection.query('INSERT INTO project_tasks (projectId, taskId) VALUES ?', [taskValues]);
        }

        await connection.commit();

        // Fetch the newly created project to send back a consistent response
        // This is similar to your existing GET /api/users/:id or GET /api/goals/:id logic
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
            // Fetch associated details for the newly created project
            const [teamMembers] = await connection.execute(`SELECT u.id, u.username FROM project_team_members ptm JOIN users u ON ptm.userId = u.id WHERE ptm.projectId = ?`, [projectId]);
            const [goals] = await connection.execute(`SELECT g.id, g.title FROM project_goals pg JOIN goals g ON pg.goalId = g.id WHERE pg.projectId = ?`, [projectId]);
            const [tasks] = await connection.execute(`SELECT t.id, t.title FROM project_tasks pt JOIN tasks t ON pt.taskId = t.id WHERE pt.projectId = ?`, [projectId]);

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
                goals: goals.map(g => ({ _id: g.id, title: g.title })),
                tasks: tasks.map(t => ({ _id: t.id, title: t.title }))
            };
        }

        res.status(201).json({ message: 'Project created successfully!', project: newProject });

    } catch (error) {
        if (connection) {
            await connection.rollback(); // Rollback transaction on error
        }
        console.error('Error creating project:', error);
        res.status(500).json({ message: 'Error creating project', error: error.message });
    } finally {
        if (connection) connection.release(); // Release connection back to pool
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
        const [result] = await connection.execute(
            `INSERT INTO goals (title, description, project_id, status, due_date, assigned_to_user_id)
             VALUES (?, ?, ?, ?, ?, ?)`,
            [
                title,
                description || null,
                projectId,
                status || 'Not Started',
                formatMySQLDate(dueDate) || null,
                assignedTo || null // assignedTo should be user ID
            ]
        );
        const goalId = result.insertId;

        // Fetch the newly created goal with populated data
        const [newGoalRaw] = await connection.execute(
            `SELECT
                g.id, g.title, g.description, g.status, g.due_date, g.created_at, g.updated_at,
                p.id AS project_id, p.name AS project_name,
                u.id AS assigned_to_id, u.username AS assigned_to_username, u.email AS assigned_to_email
            FROM goals AS g
            JOIN projects AS p ON g.project_id = p.id
            LEFT JOIN users AS u ON g.assigned_to_user_id = u.id
            WHERE g.id = ?`,
            [goalId]
        );

        const newGoal = {
            ...newGoalRaw[0],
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
        delete newGoal.project_id;
        delete newGoal.project_name;
        delete newGoal.assigned_to_id;
        delete newGoal.assigned_to_username;
        delete newGoal.assigned_to_email;

        res.status(201).json(newGoal);
    } catch (err) {
        console.error('Error creating goal:', err);
        res.status(500).json({ message: 'Error creating goal', error: err.message });
    } finally {
        if (connection) connection.release();
    }
});
// checked
app.get('/goals/findone', async (req, res) => {
    let connection;
    try {
        connection = await getConnection();
        const [rows] = await connection.execute(
            `SELECT
                g.id, g.title, g.description, g.status, g.dueDate, g.createdAt, g.updatedAt,
                p.id AS project_id, p.name AS project_name,
                u.id AS assigned_to_id, u.username AS assigned_to_username, u.email AS assigned_to_email
            FROM goals AS g
            JOIN projects AS p ON g.projectId = p.id
            LEFT JOIN users AS u ON g.assignedTo = u.id`
        );

        const goals = rows.map(row => ({
            id: row.id,
            title: row.title,
            description: row.description,
            status: row.status,
            dueDate: row.dueDate,
            createdAt: row.createdAt,
            updatedAt: row.updatedAt,
            projectId: {
                id: row.project_id,
                name: row.project_name
            },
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
        if (projectId) { updateFields.push('project_id = ?'); updateValues.push(projectId); }
        if (status) { updateFields.push('status = ?'); updateValues.push(status); }
        if (dueDate !== undefined) { updateFields.push('due_date = ?'); updateValues.push(formatMySQLDate(dueDate)); }
        if (assignedTo !== undefined) { updateFields.push('assigned_to_user_id = ?'); updateValues.push(assignedTo); }

        if (updateFields.length === 0) {
            return res.status(400).json({ message: 'No fields provided for update.' });
        }

        updateValues.push(goalId); // Add ID for WHERE clause

        connection = await getConnection();
        const [result] = await connection.execute(
            `UPDATE goals SET ${updateFields.join(', ')} WHERE id = ?`,
            updateValues
        );

        if (result.affectedRows === 0) {
            return res.status(404).json({ message: 'Goal not found or no changes made.' });
        }

        // Fetch the updated goal for response
        const [updatedGoalRaw] = await connection.execute(
            `SELECT
                g.id, g.title, g.description, g.status, g.due_date, g.created_at, g.updated_at,
                p.id AS project_id, p.name AS project_name,
                u.id AS assigned_to_id, u.username AS assigned_to_username, u.email AS assigned_to_email
            FROM goals AS g
            JOIN projects AS p ON g.project_id = p.id
            LEFT JOIN users AS u ON g.assigned_to_user_id = u.id
            WHERE g.id = ?`,
            [goalId]
        );

        const updatedGoal = {
            ...updatedGoalRaw[0],
            projectId: {
                id: updatedGoalRaw[0].project_id,
                name: updatedGoalRaw[0].project_name
            },
            assignedTo: updatedGoalRaw[0].assigned_to_id ? {
                id: updatedGoalRaw[0].assigned_to_id,
                username: updatedGoalRaw[0].assigned_to_username,
                email: updatedGoalRaw[0].assigned_to_email
            } : null
        };
        delete updatedGoal.project_id;
        delete updatedGoal.project_name;
        delete updatedGoal.assigned_to_id;
        delete updatedGoal.assigned_to_username;
        delete updatedGoal.assigned_to_email;

        res.json(updatedGoal);
    } catch (err) {
        console.error('Error updating goal:', err);
        res.status(500).json({ message: 'Error updating goal', error: err.message });
    } finally {
        if (connection) connection.release();
    }
});
app.get('/api/projects/:id', async (req, res) => {
    const projectId = req.params.id;
    let connection;
    try {
        connection = await getConnection();

        // 1. Fetch main project details
        const [projectRows] = await connection.execute(`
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
                u.username AS managerUsername,
                u.email AS managerEmail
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

        // 2. Fetch associated team members
        const [teamMembers] = await connection.execute(`
            SELECT u.id, u.username, u.email
            FROM project_team_members ptm
            JOIN users u ON ptm.userId = u.id
            WHERE ptm.projectId = ?
        `, [projectId]);

        // 3. Fetch associated goals
        // Assuming goals now have a direct projectId for goals created FROM a project
        const [goals] = await connection.execute(`
            SELECT g.id, g.title, g.description, g.dueDate, g.status, u.id AS assignedToId, u.username AS assignedToUsername
            FROM goals g
            LEFT JOIN users u ON g.assignedTo = u.id
            WHERE g.projectId = ?
        `, [projectId]);

        // 4. Fetch associated tasks
        // Assuming tasks now have a direct projectId for tasks created FROM a project
        const [tasks] = await connection.execute(`
            SELECT t.id, t.title, t.description, t.dueDate, t.status, t.priority,
                   u.id AS assignedToId, u.username AS assignedToUsername,
                   g.id AS goalId, g.title AS goalTitle
            FROM tasks t
            LEFT JOIN users u ON t.assignedTo = u.id
            LEFT JOIN goals g ON t.goalId = g.id
            WHERE t.projectId = ?
        `, [projectId]);

        // 5. Fetch associated progress updates
        const [progressUpdates] = await connection.execute(`
            SELECT pu.id, pu.description, pu.updateDate AS date, u.id AS updatedById, u.username AS updatedByUsername
            FROM progress_updates pu
            LEFT JOIN users u ON pu.updatedBy = u.id
            WHERE pu.projectId = ?
            ORDER BY pu.updateDate DESC
        `, [projectId]);

        // Transform data to match frontend _id convention and nested objects
        const formattedProject = {
            _id: project.id,
            name: project.name,
            description: project.description,
            budget: project.budget,
            startDate: project.startDate ? formatMySQLDate(project.startDate) : null,
            endDate: project.endDate ? formatMySQLDate(project.endDate) : null,
            status: project.status,
            priority: project.priority,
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
                date: pu.date ? formatMySQLDate(pu.date) : null,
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


// PUT (Update) an existing project
app.put('/api/projects/:id', async (req, res) => {
    const projectId = req.params.id;
    const { name, description, budget, startDate, endDate, status, priority, managerId, teamMemberIds, goalIds, taskIds } = req.body; // taskIds and goalIds here would be for existing goals/tasks to associate

    let connection;
    try {
        connection = await getConnection();
        await connection.beginTransaction();

        // 1. Update main project details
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

        // 2. Update team members association (delete all existing and re-insert new ones)
        await connection.execute('DELETE FROM project_team_members WHERE projectId = ?', [projectId]);
        if (teamMemberIds && teamMemberIds.length > 0) {
            const teamMemberValues = teamMemberIds.map(id => [projectId, id]);
            await connection.query('INSERT INTO project_team_members (projectId, userId) VALUES ?', [teamMemberValues]);
        }

        // 3. Update associated goals (if project_goals is still used for linking existing ones, otherwise skip if goals are directly linked)
        // If goals can be part of multiple projects and this is for linking, keep this block.
        // If goals belong to only one project (via `projectId` on `goals` table), then this part is not needed for existing goals.
        // For simplicity with `projectDetails.ejs`'s *new* goal creation, we assume goals created there are directly linked.
        // If goals are being *unlinked/relinked* to projects via a junction table from an 'edit project' form, this logic is needed.
        // Assuming for now, that goals and tasks created from this page are directly linked, and if project_goals/tasks
        // are used, it's for *existing* items. I'll omit updating project_goals/tasks junction tables here for PUT,
        // as the frontend is not sending them on project edit directly for a simplified update flow.
        // If you need to manage many-to-many associations for goals/tasks on project edit,
        // you would add similar DELETE/INSERT logic as for team members.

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

// DELETE a project
app.delete('/api/projects/:id', async (req, res) => {
    const projectId = req.params.id;
    let connection;
    try {
        connection = await getConnection();
        await connection.beginTransaction();

        // Delete associations first (assuming ON DELETE CASCADE isn't fully set up for all)
        // If your schema has CASCADE, these explicit deletes might be redundant but harmless.
        await connection.execute('DELETE FROM project_team_members WHERE projectId = ?', [projectId]);
        await connection.execute('DELETE FROM project_goals WHERE projectId = ?', [projectId]); // If still using junction for goals
        await connection.execute('DELETE FROM project_tasks WHERE projectId = ?', [projectId]); // If still using junction for tasks
        await connection.execute('DELETE FROM progress_updates WHERE projectId = ?', [projectId]);
        await connection.execute('UPDATE goals SET projectId = NULL WHERE projectId = ?', [projectId]); // Dissociate goals
        await connection.execute('UPDATE tasks SET projectId = NULL WHERE projectId = ?', [projectId]); // Dissociate tasks

        // Delete the project itself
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

// ------------------------------------
// Modified Goal API Routes (to include projectId)
// ------------------------------------

// POST a new goal (modified to accept projectId)
app.post('/api/goals', async (req, res) => {
    const { title, description, dueDate, assignedTo, status, projectId } = req.body; // Added projectId

    let connection;
    try {
        connection = await getConnection();
        await connection.beginTransaction();

        const [result] = await connection.execute(
            'INSERT INTO goals (title, description, dueDate, assignedTo, status, projectId) VALUES (?, ?, ?, ?, ?, ?)',
            [title, description, dueDate ? formatMySQLDate(dueDate) : null, assignedTo === '' ? null : assignedTo, status, projectId || null]
        );
        const goalId = result.insertId;

        // Optionally, if `project_goals` junction is *also* used for direct associations, you might insert here.
        // For simplicity, for goals created from projectDetails.ejs, we use direct projectId on the goals table.
        // If a goal can belong to multiple projects, then project_goals would be used.
        // If this goal is *new* and directly associated, a direct FK on `goals` table is simpler.

        await connection.commit();

        // Fetch the created goal to return consistent data
        const [newGoalRows] = await connection.execute(`
            SELECT g.id, g.title, g.description, g.dueDate, g.status, u.id AS assignedToId, u.username AS assignedToUsername
            FROM goals g
            LEFT JOIN users u ON g.assignedTo = u.id
            WHERE g.id = ?
        `, [goalId]);

        const newGoal = newGoalRows[0] ? {
            _id: newGoalRows[0].id,
            title: newGoalRows[0].title,
            description: newGoalRows[0].description,
            dueDate: newGoalRows[0].dueDate ? formatMySQLDate(newGoalRows[0].dueDate) : null,
            status: newGoalRows[0].status,
            assignedTo: newGoalRows[0].assignedToId ? { _id: newGoalRows[0].assignedToId, username: newGoalRows[0].assignedToUsername } : null
        } : null;

        res.status(201).json({ message: 'Goal created successfully!', goal: newGoal });

    } catch (error) {
        if (connection) await connection.rollback();
        console.error('Error creating goal:', error);
        res.status(500).json({ message: 'Error creating goal', error: error.message });
    } finally {
        if (connection) connection.release();
    }
});

// PUT (Update) an existing goal (ensure projectId is maintained or updated if needed)
app.put('/api/goals/:id', async (req, res) => {
    const goalId = req.params.id;
    const { title, description, dueDate, assignedTo, status, projectId } = req.body; // projectId might be sent to confirm association

    let connection;
    try {
        connection = await getConnection();
        await connection.beginTransaction();

        await connection.execute(
            'UPDATE goals SET title = ?, description = ?, dueDate = ?, assignedTo = ?, status = ?, projectId = ? WHERE id = ?',
            [title, description, dueDate ? formatMySQLDate(dueDate) : null, assignedTo === '' ? null : assignedTo, status, projectId || null, goalId]
        );

        await connection.commit();
        res.status(200).json({ message: 'Goal updated successfully!' });

    } catch (error) {
        if (connection) await connection.rollback();
        console.error('Error updating goal:', error);
        res.status(500).json({ message: 'Error updating goal', error: error.message });
    } finally {
        if (connection) connection.release();
    }
});

// DELETE a goal
app.delete('/api/goals/:id', async (req, res) => {
    const goalId = req.params.id;
    let connection;
    try {
        connection = await getConnection();
        await connection.beginTransaction();

        // Disassociate tasks from this goal first
        await connection.execute('UPDATE tasks SET goalId = NULL WHERE goalId = ?', [goalId]);
        // Delete from project_goals junction table if it's used
        await connection.execute('DELETE FROM project_goals WHERE goalId = ?', [goalId]);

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


// ------------------------------------
// Modified Task API Routes (to include projectId and goalId)
// ------------------------------------

// POST a new task (modified to accept projectId and goalId)
app.post('/api/tasks', async (req, res) => {
    const { title, description, dueDate, assignedTo, goalId, status, priority, projectId } = req.body; // Added projectId

    let connection;
    try {
        connection = await getConnection();
        await connection.beginTransaction();

        const [result] = await connection.execute(
            'INSERT INTO tasks (title, description, dueDate, assignedTo, goalId, status, priority, projectId) VALUES (?, ?, ?, ?, ?, ?, ?, ?)',
            [title, description, dueDate ? formatMySQLDate(dueDate) : null, assignedTo === '' ? null : assignedTo, goalId === '' ? null : goalId, status, priority, projectId || null]
        );
        const taskId = result.insertId;

        // Optionally, if `project_tasks` junction is *also* used, insert here.
        // For simplicity, for tasks created from projectDetails.ejs, we use direct projectId on the tasks table.

        await connection.commit();

        // Fetch the created task to return consistent data
        const [newTaskRows] = await connection.execute(`
            SELECT t.id, t.title, t.description, t.dueDate, t.status, t.priority,
                   u.id AS assignedToId, u.username AS assignedToUsername,
                   g.id AS goalId, g.title AS goalTitle
            FROM tasks t
            LEFT JOIN users u ON t.assignedTo = u.id
            LEFT JOIN goals g ON t.goalId = g.id
            WHERE t.id = ?
        `, [taskId]);

        const newTask = newTaskRows[0] ? {
            _id: newTaskRows[0].id,
            title: newTaskRows[0].title,
            description: newTaskRows[0].description,
            dueDate: newTaskRows[0].dueDate ? formatMySQLDate(newTaskRows[0].dueDate) : null,
            status: newTaskRows[0].status,
            priority: newTaskRows[0].priority,
            assignedTo: newTaskRows[0].assignedToId ? { _id: newTaskRows[0].assignedToId, username: newTaskRows[0].assignedToUsername } : null,
            goal: newTaskRows[0].goalId ? { _id: newTaskRows[0].goalId, title: newTaskRows[0].goalTitle } : null
        } : null;

        res.status(201).json({ message: 'Task created successfully!', task: newTask });

    } catch (error) {
        if (connection) await connection.rollback();
        console.error('Error creating task:', error);
        res.status(500).json({ message: 'Error creating task', error: error.message });
    } finally {
        if (connection) connection.release();
    }
});

// PUT (Update) an existing task
app.put('/api/tasks/:id', async (req, res) => {
    const taskId = req.params.id;
    const { title, description, dueDate, assignedTo, goalId, status, priority, projectId } = req.body; // projectId might be sent to confirm association

    let connection;
    try {
        connection = await getConnection();
        await connection.beginTransaction();

        await connection.execute(
            'UPDATE tasks SET title = ?, description = ?, dueDate = ?, assignedTo = ?, goalId = ?, status = ?, priority = ?, projectId = ? WHERE id = ?',
            [title, description, dueDate ? formatMySQLDate(dueDate) : null, assignedTo === '' ? null : assignedTo, goalId === '' ? null : goalId, status, priority, projectId || null, taskId]
        );

        await connection.commit();
        res.status(200).json({ message: 'Task updated successfully!' });

    } catch (error) {
        if (connection) await connection.rollback();
        console.error('Error updating task:', error);
        res.status(500).json({ message: 'Error updating task', error: error.message });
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

        // Delete from project_tasks junction table if it's used
        await connection.execute('DELETE FROM project_tasks WHERE taskId = ?', [taskId]);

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


// ------------------------------------
// New Progress Updates API Routes
// ------------------------------------

// POST a new progress update
app.post('/api/progress-updates', async (req, res) => {
    const { description, projectId, updatedBy } = req.body; // updatedBy should be the userId of the person making the update

    if (!projectId || !description || !updatedBy) {
        return res.status(400).json({ message: 'Missing required fields: projectId, description, updatedBy' });
    }

    let connection;
    try {
        connection = await getConnection();
        await connection.beginTransaction();

        const [result] = await connection.execute(
            'INSERT INTO progress_updates (description, projectId, updatedBy, updateDate) VALUES (?, ?, ?, NOW())',
            [description, projectId, updatedBy]
        );
        const updateId = result.insertId;

        await connection.commit();

        // Fetch the created update to return consistent data, including user info
        const [newUpdateRows] = await connection.execute(`
            SELECT pu.id, pu.description, pu.updateDate, u.id AS updatedById, u.username AS updatedByUsername
            FROM progress_updates pu
            LEFT JOIN users u ON pu.updatedBy = u.id
            WHERE pu.id = ?
        `, [updateId]);

        const newUpdate = newUpdateRows[0] ? {
            _id: newUpdateRows[0].id,
            description: newUpdateRows[0].description,
            date: newUpdateRows[0].updateDate ? formatMySQLDate(newUpdateRows[0].updateDate) : null,
            updatedBy: newUpdateRows[0].updatedById ? { _id: newUpdateRows[0].updatedById, username: newUpdateRows[0].updatedByUsername } : null
        } : null;

        res.status(201).json({ message: 'Progress update created successfully!', update: newUpdate });

    } catch (error) {
        if (connection) await connection.rollback();
        console.error('Error creating progress update:', error);
        res.status(500).json({ message: 'Error creating progress update', error: error.message });
    } finally {
        if (connection) connection.release();
    }
});

// GET a single progress update by ID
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


// PUT (Update) an existing progress update
app.put('/api/progress-updates/:id', async (req, res) => {
    const updateId = req.params.id;
    const { description, updatedBy } = req.body; // updatedBy can be updated if the 'by' person changes, or omitted if fixed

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


// DELETE a progress update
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
app.post('/api/login', async (req, res) => {
    const { username, password } = req.body;
    let connection;

    try {
        connection = await getConnection();
        const [rows] = await connection.execute('SELECT id, username, password FROM users WHERE username = ?', [username]);

        if (rows.length === 0) {
            return res.status(401).json({ message: 'Invalid username or password.' });
        }

        const user = rows[0];
        // Compare the provided password with the hashed password from the database
        const isMatch = await bcrypt.compare(password, user.password);

        if (!isMatch) {
            return res.status(401).json({ message: 'Invalid username or password.' });
        }

        // If login successful, in a real app, you'd generate a JWT token here
        // For this example, we'll just send a success message and user ID.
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

        // Check if username or email already exists
        const [existingUsers] = await connection.execute('SELECT id FROM users WHERE username = ? OR email = ?', [username, email]);
        if (existingUsers.length > 0) {
            return res.status(409).json({ message: 'Username or Email already registered.' });
        }

        // Hash the password before storing
        const salt = await bcrypt.genSalt(10); // Generate a salt
        const hashedPassword = await bcrypt.hash(password, salt); // Hash the password with the salt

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

// Task Endpoints
app.post('/tasks/new', async (req, res) => {
    let connection;
    try {
        const { title, description, projectId, goalId, primaryAssignedTo, status, priority, dueDate, assignedTo, comments, attachments } = req.body;
        if (!title || !projectId) {
            return res.status(400).json({ message: 'Task title and project ID are required.' });
        }

        connection = await getConnection();
        await connection.beginTransaction();

        // 1. Insert into tasks table
        const [taskResult] = await connection.execute(
            `INSERT INTO tasks (title, description, project_id, goal_id, primary_assigned_to_user_id, status, priority, due_date)
             VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
            [
                title,
                description || null,
                projectId,
                goalId || null,
                primaryAssignedTo || null, // primaryAssignedTo should be user ID
                status || 'To Do',
                priority || 'Medium',
                formatMySQLDate(dueDate) || null
            ]
        );
        const taskId = taskResult.insertId;

        // 2. Insert into task_assigned_users junction table for multiple assignees
        if (Array.isArray(assignedTo) && assignedTo.length > 0) {
            const assigneeValues = assignedTo.map(userId => [taskId, userId]);
            await connection.query(
                `INSERT IGNORE INTO task_assigned_users (task_id, user_id) VALUES ?`,
                [assigneeValues]
            );
        }

        // 3. Insert into task_comments table
        if (Array.isArray(comments) && comments.length > 0) {
            const commentValues = comments.map(c => [taskId, c.text, c.author]); // author should be user ID
            await connection.query(
                `INSERT INTO task_comments (task_id, comment_text, author_id) VALUES ?`,
                [commentValues]
            );
        }

        // 4. Insert into task_attachments table
        if (Array.isArray(attachments) && attachments.length > 0) {
            const attachmentValues = attachments.map(a => [taskId, a.filename, a.url]);
            await connection.query(
                `INSERT INTO task_attachments (task_id, filename, url) VALUES ?`,
                [attachmentValues]
            );
        }

        await connection.commit();

        // Fetch the newly created task with populated data for response
        const [newTaskRaw] = await connection.execute(
            `SELECT
                t.id, t.title, t.description, t.status, t.priority, t.due_date, t.created_at, t.updated_at,
                p.id AS project_id, p.name AS project_name,
                g.id AS goal_id, g.title AS goal_title,
                u.id AS primary_assigned_id, u.username AS primary_assigned_username, u.email AS primary_assigned_email
            FROM tasks AS t
            JOIN projects AS p ON t.project_id = p.id
            LEFT JOIN goals AS g ON t.goal_id = g.id
            LEFT JOIN users AS u ON t.primary_assigned_to_user_id = u.id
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
            `SELECT tc.id, tc.comment_text AS text, tc.created_at, u.id AS author_id, u.username AS author_username, u.email AS author_email
            FROM task_comments AS tc
            LEFT JOIN users AS u ON tc.author_id = u.id
            WHERE tc.task_id = ?`,
            [taskId]
        );

        const [taskAttachmentsRaw] = await connection.execute(
            `SELECT ta.id, ta.filename, ta.url, ta.uploaded_at AS createdAt
            FROM task_attachments AS ta
            WHERE ta.task_id = ?`,
            [taskId]
        );

        const newTask = {
            ...newTaskRaw[0],
            projectId: { id: newTaskRaw[0].project_id, name: newTaskRaw[0].project_name },
            goalId: newTaskRaw[0].goal_id ? { id: newTaskRaw[0].goal_id, title: newTaskRaw[0].goal_title } : null,
            assignedTo: taskAssigneesRaw, // This is the array (UserId in Mongoose schema)
            primaryAssignedTo: newTaskRaw[0].primary_assigned_id ? { // This is the single assignedTo in Mongoose schema
                id: newTaskRaw[0].primary_assigned_id,
                username: newTaskRaw[0].primary_assigned_username,
                email: newTaskRaw[0].primary_assigned_email
            } : null,
            comments: taskCommentsRaw.map(comment => ({
                id: comment.id,
                text: comment.text,
                createdAt: comment.created_at,
                author: comment.author_id ? {
                    id: comment.author_id,
                    username: comment.author_username,
                    email: comment.author_email
                } : null
            })),
            attachments: taskAttachmentsRaw
        };

        // Clean up raw fields
        delete newTask.project_id; delete newTask.project_name;
        delete newTask.goal_id; delete newTask.goal_title;
        delete newTask.primary_assigned_id; delete newTask.primary_assigned_username; delete newTask.primary_assigned_email;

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

app.get('/tasks/find', async (req, res) => {
    let connection;
    try {
        connection = await getConnection();
        const [tasksRaw] = await connection.execute(
            `SELECT
                t.id, t.title, t.description, t.status, t.priority, t.due_date, t.created_at, t.updated_at,
                p.id AS project_id, p.name AS project_name,
                g.id AS goal_id, g.title AS goal_title,
                u.id AS primary_assigned_id, u.username AS primary_assigned_username, u.email AS primary_assigned_email
            FROM tasks AS t
            JOIN projects AS p ON t.project_id = p.id
            LEFT JOIN goals AS g ON t.goal_id = g.id
            LEFT JOIN users AS u ON t.primary_assigned_to_user_id = u.id`
        );

        const tasksWithDetails = [];
        for (const task of tasksRaw) {
            // Fetch multiple assignees (UserId array)
            const [taskAssigneesRaw] = await connection.execute(
                `SELECT u.id, u.username, u.email
                FROM task_assigned_users AS tau
                JOIN users AS u ON tau.user_id = u.id
                WHERE tau.task_id = ?`,
                [task.id]
            );

            // Fetch comments
            const [taskCommentsRaw] = await connection.execute(
                `SELECT tc.id, tc.comment_text AS text, tc.created_at, u.id AS author_id, u.username AS author_username, u.email AS author_email
                FROM task_comments AS tc
                LEFT JOIN users AS u ON tc.author_id = u.id
                WHERE tc.task_id = ?`,
                [task.id]
            );

            // Fetch attachments
            const [taskAttachmentsRaw] = await connection.execute(
                `SELECT ta.id, ta.filename, ta.url, ta.uploaded_at AS createdAt
                FROM task_attachments AS ta
                WHERE ta.task_id = ?`,
                [task.id]
            );

            tasksWithDetails.push({
                id: task.id,
                title: task.title,
                description: task.description,
                status: task.status,
                priority: task.priority,
                dueDate: task.due_date,
                createdAt: task.created_at,
                updatedAt: task.updated_at,
                projectId: { id: task.project_id, name: task.project_name },
                goalId: task.goal_id ? { id: task.goal_id, title: task.goal_title } : null,
                assignedTo: taskAssigneesRaw, // This is the array (UserId in Mongoose schema)
                primaryAssignedTo: task.primary_assigned_id ? { // This is the single assignedTo in Mongoose schema
                    id: task.primary_assigned_id,
                    username: task.primary_assigned_username,
                    email: task.primary_assigned_email
                } : null,
                comments: taskCommentsRaw.map(comment => ({
                    id: comment.id,
                    text: comment.text,
                    createdAt: comment.created_at,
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
        if (projectId) { updateFields.push('project_id = ?'); updateValues.push(projectId); }
        if (goalId !== undefined) { updateFields.push('goal_id = ?'); updateValues.push(goalId); }
        if (primaryAssignedTo !== undefined) { updateFields.push('primary_assigned_to_user_id = ?'); updateValues.push(primaryAssignedTo); }
        if (status) { updateFields.push('status = ?'); updateValues.push(status); }
        if (priority) { updateFields.push('priority = ?'); updateValues.push(priority); }
        if (dueDate !== undefined) { updateFields.push('due_date = ?'); updateValues.push(formatMySQLDate(dueDate)); }

        if (updateFields.length === 0 && !assignedTo && !comments && !attachments) {
            return res.status(400).json({ message: 'No fields provided for update.' });
        }

        connection = await getConnection();
        await connection.beginTransaction();

        // Update basic task fields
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

        // Handle comments: This is tricky. For PATCH, we can only add new ones or full replace.
        // For simplicity, this example will just *add* new comments. A full solution would need comment IDs for updates/deletes.
        if (Array.isArray(comments) && comments.length > 0) {
            const newCommentsToInsert = comments.filter(c => !c.id); // Assuming new comments don't have an ID
            if (newCommentsToInsert.length > 0) {
                const commentValues = newCommentsToInsert.map(c => [taskId, c.text, c.author]);
                await connection.query(
                    `INSERT INTO task_comments (task_id, comment_text, author_id) VALUES ?`,
                    [commentValues]
                );
            }
        }

        // Handle attachments: Similar to comments, this example only adds new ones.
        if (Array.isArray(attachments) && attachments.length > 0) {
            const newAttachmentsToInsert = attachments.filter(a => !a.id); // Assuming new attachments don't have an ID
            if (newAttachmentsToInsert.length > 0) {
                const attachmentValues = newAttachmentsToInsert.map(a => [taskId, a.filename, a.url]);
                await connection.query(
                    `INSERT INTO task_attachments (task_id, filename, url) VALUES ?`,
                    [attachmentValues]
                );
            }
        }

        await connection.commit();

        // Fetch the updated task with populated data for response (similar to GET /tasks/find)
        const [updatedTaskRaw] = await connection.execute(
            `SELECT
                t.id, t.title, t.description, t.status, t.priority, t.due_date, t.created_at, t.updated_at,
                p.id AS project_id, p.name AS project_name,
                g.id AS goal_id, g.title AS goal_title,
                u.id AS primary_assigned_id, u.username AS primary_assigned_username, u.email AS primary_assigned_email
            FROM tasks AS t
            JOIN projects AS p ON t.project_id = p.id
            LEFT JOIN goals AS g ON t.goal_id = g.id
            LEFT JOIN users AS u ON t.primary_assigned_to_user_id = u.id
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
            `SELECT tc.id, tc.comment_text AS text, tc.created_at, u.id AS author_id, u.username AS author_username, u.email AS author_email
            FROM task_comments AS tc
            LEFT JOIN users AS u ON tc.author_id = u.id
            WHERE tc.task_id = ?`,
            [taskId]
        );

        const [taskAttachmentsRaw] = await connection.execute(
            `SELECT ta.id, ta.filename, ta.url, ta.uploaded_at AS createdAt
            FROM task_attachments AS ta
            WHERE ta.task_id = ?`,
            [taskId]
        );

        const updatedTask = {
            ...updatedTaskRaw[0],
            projectId: { id: updatedTaskRaw[0].project_id, name: updatedTaskRaw[0].project_name },
            goalId: updatedTaskRaw[0].goal_id ? { id: updatedTaskRaw[0].goal_id, title: updatedTaskRaw[0].goal_title } : null,
            assignedTo: taskAssigneesRaw,
            primaryAssignedTo: updatedTaskRaw[0].primary_assigned_id ? {
                id: updatedTaskRaw[0].primary_assigned_id,
                username: updatedTaskRaw[0].primary_assigned_username,
                email: updatedTaskRaw[0].primary_assigned_email
            } : null,
            comments: taskCommentsRaw.map(comment => ({
                id: comment.id,
                text: comment.text,
                createdAt: comment.created_at,
                author: comment.author_id ? {
                    id: comment.author_id,
                    username: comment.author_username,
                    email: comment.author_email
                } : null
            })),
            attachments: taskAttachmentsRaw
        };

        delete updatedTask.project_id; delete updatedTask.project_name;
        delete updatedTask.goal_id; delete updatedTask.goal_title;
        delete updatedTask.primary_assigned_id; delete updatedTask.primary_assigned_username; delete updatedTask.primary_assigned_email;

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


app.listen(port, () => {
    console.log(`Server running on http://localhost:${port}`);
});
