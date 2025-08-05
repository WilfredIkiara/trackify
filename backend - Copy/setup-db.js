// Example of a setup-db.js script
const { connectDB } = require('./db'); // Assuming db.js returns the connection

const setupDatabase = async () => {
    let connection;
    try {
        connection = await connectDB();

        const createTableSQL = `
            SET FOREIGN_KEY_CHECKS = 0;

            CREATE TABLE IF NOT EXISTS users (
                id INT AUTO_INCREMENT PRIMARY KEY,
                username VARCHAR(255) NOT NULL UNIQUE,
                email VARCHAR(255) NOT NULL UNIQUE,
                password VARCHAR(255) NOT NULL,
                project_description VARCHAR(255),
                role ENUM('admin', 'manager', 'member') DEFAULT 'member',
                created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
                updated_at DATETIME DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
            );

            CREATE TABLE IF NOT EXISTS projects (
                id INT AUTO_INCREMENT PRIMARY KEY,
                name VARCHAR(255) NOT NULL,
                description TEXT,
                budget DECIMAL(10, 2),
                start_date DATETIME DEFAULT CURRENT_TIMESTAMP,
                end_date DATETIME,
                status ENUM('Not Started', 'In Progress', 'On Hold', 'Completed', 'Cancelled') DEFAULT 'Not Started',
                priority ENUM('Low', 'Medium', 'High', 'Critical') DEFAULT 'Medium',
                manager_id INT,
                created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
                updated_at DATETIME DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
                CONSTRAINT fk_project_manager FOREIGN KEY (manager_id) REFERENCES users(id) ON DELETE SET NULL
            );

            CREATE TABLE IF NOT EXISTS project_team_members (
                project_id INT NOT NULL,
                user_id INT NOT NULL,
                PRIMARY KEY (project_id, user_id),
                CONSTRAINT fk_ptm_project FOREIGN KEY (project_id) REFERENCES projects(id) ON DELETE CASCADE,
                CONSTRAINT fk_ptm_user FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
            );

            CREATE TABLE IF NOT EXISTS goals (
                id INT AUTO_INCREMENT PRIMARY KEY,
                title VARCHAR(255) NOT NULL,
                description TEXT,
                project_id INT NOT NULL,
                status ENUM('Not Started', 'In Progress', 'Completed') DEFAULT 'Not Started',
                due_date DATETIME,
                assigned_to_user_id INT,
                created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
                updated_at DATETIME DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
                CONSTRAINT fk_goal_project FOREIGN KEY (project_id) REFERENCES projects(id) ON DELETE CASCADE,
                CONSTRAINT fk_goal_assigned_to FOREIGN KEY (assigned_to_user_id) REFERENCES users(id) ON DELETE SET NULL
            );

            CREATE TABLE IF NOT EXISTS tasks (
                id INT AUTO_INCREMENT PRIMARY KEY,
                title VARCHAR(255) NOT NULL,
                description TEXT,
                project_id INT NOT NULL,
                goal_id INT,
                primary_assigned_to_user_id INT,
                status ENUM('To Do', 'In Progress', 'Blocked', 'Done') DEFAULT 'To Do',
                priority ENUM('Low', 'Medium', 'High') DEFAULT 'Medium',
                due_date DATETIME,
                created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
                updated_at DATETIME DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
                CONSTRAINT fk_task_project FOREIGN KEY (project_id) REFERENCES projects(id) ON DELETE CASCADE,
                CONSTRAINT fk_task_goal FOREIGN KEY (goal_id) REFERENCES goals(id) ON DELETE SET NULL,
                CONSTRAINT fk_task_primary_assigned_to FOREIGN KEY (primary_assigned_to_user_id) REFERENCES users(id) ON DELETE SET NULL
            );

            CREATE TABLE IF NOT EXISTS task_assigned_users (
                task_id INT NOT NULL,
                user_id INT NOT NULL,
                PRIMARY KEY (task_id, user_id),
                CONSTRAINT fk_tau_task FOREIGN KEY (task_id) REFERENCES tasks(id) ON DELETE CASCADE,
                CONSTRAINT fk_tau_user FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
            );

            CREATE TABLE IF NOT EXISTS task_comments (
                id INT AUTO_INCREMENT PRIMARY KEY,
                task_id INT NOT NULL,
                comment_text TEXT,
                author_id INT,
                created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
                CONSTRAINT fk_comment_task FOREIGN KEY (task_id) REFERENCES tasks(id) ON DELETE CASCADE,
                CONSTRAINT fk_comment_author FOREIGN KEY (author_id) REFERENCES users(id) ON DELETE SET NULL
            );

            CREATE TABLE IF NOT EXISTS task_attachments (
                id INT AUTO_INCREMENT PRIMARY KEY,
                task_id INT NOT NULL,
                filename VARCHAR(255),
                url VARCHAR(2048),
                uploaded_at DATETIME DEFAULT CURRENT_TIMESTAMP,
                CONSTRAINT fk_attachment_task FOREIGN KEY (task_id) REFERENCES tasks(id) ON DELETE CASCADE
            );

            SET FOREIGN_KEY_CHECKS = 1;
        `;

        // Execute all the create table statements
        await connection.query(createTableSQL);
        console.log('All MySQL tables created successfully!');

    } catch (error) {
        console.error('Error setting up MySQL tables:', error);
    } finally {
        if (connection) {
            connection.end(); // Close the connection
        }
    }
};

// To run this setup script:
// node setup-db.js
// setupDatabase(); // Uncomment this line if you want to call it directly in the script.