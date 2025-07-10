// channel-data/src/youtube.js
import { google } from 'googleapis';
import dotenv from 'dotenv';
dotenv.config();

const youtube = google.youtube({
  version: 'v3',
  auth: process.env.YOUTUBE_API_KEY
});

export async function getChannelInfo(channelId) {
  const res = await youtube.channels.list({
    part: 'snippet,statistics',
    id: channelId
  });
  return res.data.items[0];
}

export async function getChannelVideos(channelId) {
  const res = await youtube.search.list({
    part: 'snippet',
    channelId,
    maxResults: 10,
    order: 'date'
  });
  return res.data.items;
}

export async function getChannelIdByName(channelName) {
    const res = await youtube.search.list({
        part: 'id',
        q: channelName,
        type: 'channel',
        maxResults: 1,
    });
    if (res.data.items.length > 0) {
        return res.data.items[0].id.channelId;
    }
    return null;
}
