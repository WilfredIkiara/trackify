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
// Query results operations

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


// DESCRIBE task_assigned_users;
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
// task_id
// int(11)
// NO
// MUL
// NULL
// user_id
// int(11)
// NO
// MUL
// NULL
// assigned_at
// timestamp
// NO
// current_timestamp()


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
