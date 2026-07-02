import mongoose from 'mongoose';


//connect to mongodb
export const connectToMongoDB = async () => {
  const MONGO_URI = process.env.MONGO_URI;

  if (!MONGO_URI) {
    throw new Error('Mongodb url not defined')
  }
  await mongoose.connect(MONGO_URI, {
    maxPoolSize: 20
  })
    .then(() => {
      console.log('Connected to MongoDB');
    })
    .catch((error) => {
      console.error('Error connecting to MongoDB:', error);
    });
}