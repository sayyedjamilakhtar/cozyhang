import app from './app.ts';
import dotenv from 'dotenv';
import connectDB from "./db/db.ts";

dotenv.config(
    {
        path: '.env',
    }
);

connectDB().then(() => {
    app.listen(process.env.PORT || 8000, () => {
        console.log(`Server is running on port ${process.env.PORT}`);
    });
}).catch((error) => {
    console.error("Database connection error:", error);
    process.exit(1);
});

