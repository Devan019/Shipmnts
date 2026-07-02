

import express from 'express';
import type { Request, Response, Application } from 'express'
import { connectToMongoDB } from './lib/mongodb.js';
import dotenv from "dotenv"

dotenv.config();
const app: Application = express();
const PORT = process.env.PORT || 3000;

//pass body
app.use(express.json());

app.get('/', (req: Request, res: Response) => {
  res.send('Server is running!');
});


const startServer = async () => {
  try {
    
    //mongodb connection
    await connectToMongoDB();

    app.listen(PORT, () => {
      console.log(`[server]: Server is running at http://localhost:${PORT}`);
    });
  } catch (error) {
    console.error('Error starting server:', error);
  }
}

startServer();