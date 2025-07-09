
import express from 'express';
import cors from 'cors';
import dotenv from 'dotenv';
import { getChannelInfo, getChannelVideos } from './src/youtube.js';
import { connectDB, Channel } from './src/db.js';

dotenv.config();

const app = express();
app.use(cors());
app.use(express.json());

// Connect to MongoDB
connectDB().then(() => console.log('MongoDB connected')).catch(console.error);

// Get channel info from YouTube API and cache in DB
app.get('/channel/:id', async (req, res) => {
  try {
    let channel = await Channel.findOne({ channelId: req.params.id });
    if (!channel) {
      const ytChannel = await getChannelInfo(req.params.id);
      if (!ytChannel) return res.status(404).json({ error: 'Not found' });
      channel = await Channel.create({
        channelId: ytChannel.id,
        name: ytChannel.snippet.title,
        subscribers: ytChannel.statistics.subscriberCount,
        description: ytChannel.snippet.description
      });
    }
    res.json(channel);
  } catch (err) {
    res.status(500).json({ error: 'Failed to fetch channel info', details: err.message });
  }
});

// Get channel videos from YouTube API
app.get('/channel/:id/videos', async (req, res) => {
  try {
    const vids = await getChannelVideos(req.params.id);
    res.json(vids);
  } catch (err) {
    res.status(500).json({ error: 'Failed to fetch videos', details: err.message });
  }
});

app.get('/health', (req, res) => res.send('OK'));

const PORT = process.env.PORT || 4002;
app.listen(PORT, () => console.log(`Channel data service running on port ${PORT}`));
