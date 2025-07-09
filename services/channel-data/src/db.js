// channel-data/src/db.js
import mongoose from 'mongoose';
import dotenv from 'dotenv';
dotenv.config();

const MONGO_URI = process.env.MONGO_URI || 'mongodb://localhost:27017/ytanlytx';

export async function connectDB() {
  await mongoose.connect(MONGO_URI, {
    useNewUrlParser: true,
    useUnifiedTopology: true
  });
}

const ChannelSchema = new mongoose.Schema({
  channelId: String,
  name: String,
  subscribers: Number,
  description: String
});

export const Channel = mongoose.model('Channel', ChannelSchema);
