import mongoose from 'mongoose';
import { DB_NAME } from '../constants.ts';

const connectDB = async () => {
    try {
        await mongoose.connect(`${process.env.MONGO_URI}/${DB_NAME}` as string);
        console.log('MongoDB connected');
    } catch (error) {
        console.error("MongoDB connection error:", error);
        process.exit(1);
    }
}

export default connectDB;