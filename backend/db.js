
const mongoose = require('mongoose');

const MONGODB_URI = `mongodb+srv://hilalaflah:Passnow@2025@trackify.mongodb.net/project_tracker_db?retryWrites=true&w=majority`;

const connectDB = async () => {
    try {
        await mongoose.connect(MONGODB_URI);
        console.log('MongoDB Atlas connected successfully...');
    } catch (err) {
        console.error('MongoDB connection error:', err);

        process.exit(1);
    }
};

module.exports = {
    connectDB,
    mongoose
};
