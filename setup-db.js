// copy and paste the above code to sql to creaet all the needed tables in a database of your choice

// -- Disable foreign key checks temporarily to allow table creation in any order


// SET FOREIGN_KEY_CHECKS = 0;

// -- 1. `users` Table
// -- Stores information about team members, managers, etc.
// -- Assuming this table already exists from previous steps, but ensuring columns match.
// CREATE TABLE IF NOT EXISTS users (
//     id INT AUTO_INCREMENT PRIMARY KEY,
//     username VARCHAR(255) NOT NULL UNIQUE,
//     email VARCHAR(255) NOT NULL UNIQUE,
//     password VARCHAR(255) NOT NULL, -- Stores hashed passwords (e.g., from bcrypt)
//     role ENUM('admin', 'manager', 'member') DEFAULT 'member',
//     createdAt TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
//     updatedAt TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
// );

// -- 2. `projects` Table
// -- Stores details about each project.
// CREATE TABLE IF NOT EXISTS projects (
//     id INT AUTO_INCREMENT PRIMARY KEY,
//     name VARCHAR(255) NOT NULL,
//     description TEXT,
//     budget DECIMAL(10, 2),
//     startDate DATE,
//     endDate DATE,
//     status ENUM('Not Started', 'In Progress', 'On Hold', 'Completed', 'Cancelled') NOT NULL DEFAULT 'Not Started',
//     priority ENUM('Low', 'Medium', 'High', 'Critical') NOT NULL DEFAULT 'Medium',
//     managerId INT, -- Foreign Key to users.id
//     createdAt TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
//     updatedAt TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
//     CONSTRAINT fk_project_manager
//         FOREIGN KEY (managerId)
//         REFERENCES users(id)
//         ON DELETE SET NULL
// );

// -- 3. `project_team_members` Junction Table
// -- Handles the many-to-many relationship between Projects and Users (teamMembers)
// CREATE TABLE IF NOT EXISTS project_team_members (
//     projectId INT NOT NULL, -- Foreign Key to projects.id
//     userId INT NOT NULL,    -- Foreign Key to users.id
//     PRIMARY KEY (projectId, userId),
//     CONSTRAINT fk_ptm_project
//         FOREIGN KEY (projectId)
//         REFERENCES projects(id)
//         ON DELETE CASCADE,
//     CONSTRAINT fk_ptm_user
//         FOREIGN KEY (userId)
//         REFERENCES users(id)
//         ON DELETE CASCADE
// );

// -- 4. `goals` Table
// -- Stores specific goals, now directly linked to a project (one-to-many: Project has many Goals).
// -- Modified to include projectId as a direct foreign key.
// CREATE TABLE IF NOT EXISTS goals (
//     id INT AUTO_INCREMENT PRIMARY KEY,
//     title VARCHAR(255) NOT NULL,
//     description TEXT,
//     projectId INT NULL, -- Foreign Key to projects.id (NULL if not tied to a specific project yet)
//     status ENUM('Not Started', 'In Progress', 'Completed') DEFAULT 'Not Started',
//     dueDate DATE,
//     assignedTo INT, -- Foreign Key to users.id
//     createdAt TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
//     updatedAt TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
//     CONSTRAINT fk_goal_project
//         FOREIGN KEY (projectId)
//         REFERENCES projects(id)
//         ON DELETE SET NULL, -- Use SET NULL if a goal can exist without its project
//     CONSTRAINT fk_goal_assigned_to
//         FOREIGN KEY (assignedTo)
//         REFERENCES users(id)
//         ON DELETE SET NULL
// );

// -- 5. `tasks` Table
// -- Stores individual tasks, now directly linked to a project and optionally a goal.
// -- Modified to include projectId and goalId as direct foreign keys.
// CREATE TABLE IF NOT EXISTS tasks (
//     id INT AUTO_INCREMENT PRIMARY KEY,
//     title VARCHAR(255) NOT NULL,
//     description TEXT,
//     projectId INT NULL, -- Foreign Key to projects.id (NULL if not tied to a specific project yet)
//     goalId INT NULL,    -- Foreign Key to goals.id (NULL if not tied to a specific goal)
//     assignedTo INT,     -- Foreign Key to users.id
//     status ENUM('To Do', 'In Progress', 'Blocked', 'Done') DEFAULT 'To Do',
//     priority ENUM('Low', 'Medium', 'High') DEFAULT 'Medium',
//     dueDate DATE,
//     createdAt TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
//     updatedAt TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
//     CONSTRAINT fk_task_project
//         FOREIGN KEY (projectId)
//         REFERENCES projects(id)
//         ON DELETE SET NULL,
//     CONSTRAINT fk_task_goal
//         FOREIGN KEY (goalId)
//         REFERENCES goals(id)
//         ON DELETE SET NULL,
//     CONSTRAINT fk_task_assigned_to
//         FOREIGN KEY (assignedTo)
//         REFERENCES users(id)
//         ON DELETE SET NULL
// );

// -- 6. `task_comments` Table
// -- Stores comments for tasks.
// CREATE TABLE IF NOT EXISTS task_comments (
//     id INT AUTO_INCREMENT PRIMARY KEY,
//     taskId INT NOT NULL, -- Foreign Key to tasks.id
//     commentText TEXT,
//     authorId INT,        -- Foreign Key to users.id
//     createdAt TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
//     CONSTRAINT fk_comment_task
//         FOREIGN KEY (taskId)
//         REFERENCES tasks(id)
//         ON DELETE CASCADE,
//     CONSTRAINT fk_comment_author
//         FOREIGN KEY (authorId)
//         REFERENCES users(id)
//         ON DELETE SET NULL
// );

// -- 7. `task_attachments` Table
// -- Stores attachments for tasks.
// CREATE TABLE IF NOT EXISTS task_attachments (
//     id INT AUTO_INCREMENT PRIMARY KEY,
//     taskId INT NOT NULL, -- Foreign Key to tasks.id
//     filename VARCHAR(255),
//     url VARCHAR(2048),   -- For file paths/URLs
//     uploadedAt TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
//     CONSTRAINT fk_attachment_task
//         FOREIGN KEY (taskId)
//         REFERENCES tasks(id)
//         ON DELETE CASCADE
// );

// -- 8. `progress_updates` Table
// -- Stores progress updates related to a project.
// CREATE TABLE IF NOT EXISTS progress_updates (
//     id INT AUTO_INCREMENT PRIMARY KEY,
//     projectId INT NOT NULL, -- Foreign Key to projects.id
//     description TEXT NOT NULL,
//     updateDate TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
//     updatedBy INT, -- Foreign Key to users.id (User who made the update)
//     CONSTRAINT fk_progress_update_project
//         FOREIGN KEY (projectId)
//         REFERENCES projects(id)
//         ON DELETE CASCADE,
//     CONSTRAINT fk_progress_update_updated_by
//         FOREIGN KEY (updatedBy)
//         REFERENCES users(id)
//         ON DELETE SET NULL
// );

// -- Re-enable foreign key checks
// SET FOREIGN_KEY_CHECKS = 1;

// -- Sample Data Inserts
// -- Use these to populate your tables for testing purposes.
// -- Passwords will be 'password123' for the hashed entries.
// -- You MUST use bcrypt to hash passwords in your server-side code when inserting real users.
// -- For initial testing in phpMyAdmin, you can insert a pre-hashed password.
// -- Example: 'password123' hashed with bcrypt (cost 10) can be something like:
// -- $2a$10$wT0l/c.pB.a0Q.X.y/yV8uB.j4.X.y/yV8uB.j4.X.y/yV8uB.j4 (This is just an example hash!)

// -- You'll need to generate a hash for 'pass123' for 'hilal' user if you want it to work with DB auth:
// -- For 'hilal' with password 'pass123':
// -- You can run a small Node.js script:
// -- const bcrypt = require('bcryptjs');
// -- bcrypt.hash('pass123', 10).then(hash => console.log(hash));
// -- Use the output of this script for the 'hilal' user's password.
// -- For the example below, I'll use a placeholder hash.

// -- INSERT DATA INTO `users`
// INSERT INTO users (username, email, password, role) VALUES
// ('hilal', 'hilal@example.com', '$2a$10$YourGeneratedHashForPass123Here', 'admin'), -- REPLACE with actual hash!
// ('Alice Smith', 'alice.s@example.com', '$2a$10$anotherhash123', 'manager'),
// ('Bob Johnson', 'bob.j@example.com', '$2a$10$anotherhash456', 'member'),
// ('Charlie Brown', 'charlie.b@example.com', '$2a$10$anotherhash789', 'admin'),
// ('Diana Prince', 'diana.p@example.com', '$2a$10$anotherhashabc', 'member');

// -- INSERT DATA INTO `projects`
// INSERT INTO projects (name, description, budget, startDate, endDate, status, priority, managerId) VALUES
// ('Website Redesign', 'Complete overhaul of the company website for better UX.', 15000.00, '2024-06-01', '2024-09-30', 'In Progress', 'High', 2), -- managerId 2 for Alice Smith
// ('Mobile App Development', 'Develop a native mobile application for iOS and Android.', 25000.00, '2024-07-01', '2025-01-31', 'Not Started', 'Critical', 4), -- managerId 4 for Charlie Brown
// ('Internal Tool Automation', 'Automate manual data entry processes using scripting.', 5000.00, '2024-04-01', '2024-05-15', 'Completed', 'Low', 2); -- managerId 2 for Alice Smith

// -- INSERT DATA INTO `project_team_members`
// INSERT INTO project_team_members (projectId, userId) VALUES
// (1, 3), -- Website Redesign: Bob Johnson
// (1, 5), -- Website Redesign: Diana Prince
// (2, 3), -- Mobile App: Bob Johnson
// (3, 3); -- Internal Tool: Bob Johnson

// -- INSERT DATA INTO `goals`
// INSERT INTO goals (title, description, projectId, status, dueDate, assignedTo) VALUES
// ('Complete UI/UX Design', 'Finalize all user interface and user experience designs for the new website.', 1, 'In Progress', '2024-07-30', 2), -- Project 1, Alice Smith
// ('Develop Frontend Core', 'Build the foundational frontend components and integrate with mock APIs.', 1, 'Not Started', '2024-08-31', 3), -- Project 1, Bob Johnson
// ('Set up Backend Infrastructure', 'Configure server, database, and authentication services.', 1, 'Completed', '2024-06-25', 4), -- Project 1, Charlie Brown
// ('Integrate Payment Gateway', 'Implement secure payment gateway integration for the mobile app.', 2, 'Not Started', '2024-09-15', 5), -- Project 2, Diana Prince
// ('Deploy Automation Script', 'Finalize and deploy the new automation script.', 3, 'Completed', '2024-05-10', 3); -- Project 3, Bob Johnson

// -- INSERT DATA INTO `tasks`
// INSERT INTO tasks (title, description, projectId, goalId, assignedTo, status, priority, dueDate) VALUES
// ('Wireframe Homepage', 'Create initial wireframes for the website homepage layout.', 1, 1, 5, 'Done', 'High', '2024-06-10'), -- Project 1, Goal 1, Diana Prince
// ('Design Color Palette', 'Select and finalize the primary and secondary color palettes.', 1, 1, 2, 'In Progress', 'Medium', '2024-07-20'), -- Project 1, Goal 1, Alice Smith
// ('Implement User Reg Form', 'Develop the frontend HTML/CSS/JS for user registration.', 1, 2, 3, 'To Do', 'High', '2024-08-05'), -- Project 1, Goal 2, Bob Johnson
// ('Database Schema Design', 'Design the database schema for the mobile application.', 2, NULL, 4, 'To Do', 'Critical', '2024-07-25'), -- Project 2, Charlie Brown (no specific goal yet for this)
// ('API Endpoint Development', 'Develop REST API endpoints for user authentication.', 2, NULL, 4, 'In Progress', 'High', '2024-08-10'); -- Project 2, Charlie Brown

// -- INSERT DATA INTO `task_comments`
// INSERT INTO task_comments (taskId, commentText, authorId) VALUES
// (1, 'Great work on the wireframes, looks very clean!', 2), -- Task 1, Alice Smith
// (1, 'Thanks! Will start high-fidelity mockups next.', 5), -- Task 1, Diana Prince
// (3, 'Need clarification on error handling for the registration form.', 3); -- Task 3, Bob Johnson

// -- INSERT DATA INTO `task_attachments` (example URLs)
// INSERT INTO task_attachments (taskId, filename, url) VALUES
// (1, 'homepage_wireframe_v1.png', 'https://example.com/assets/homepage_wireframe_v1.png'),
// (2, 'color_palette_draft.pdf', 'https://example.com/assets/color_palette_draft.pdf');

// -- INSERT DATA INTO `progress_updates`
// INSERT INTO progress_updates (projectId, description, updatedBy, updateDate) VALUES
// (1, 'Weekly sync. UI/UX designs are 60% complete, on track for review next week.', 2, '2024-07-08'), -- Project 1, Alice Smith
// (1, 'Backend API for user authentication is stable. Frontend integration is next.', 4, '2024-07-15'), -- Project 1, Charlie Brown
// (2, 'Started initial setup for mobile development environment. Researching payment SDKs.', 5, '2024-07-10'); -- Project 2, Diana Prince