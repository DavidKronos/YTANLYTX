// channel-data/tests/channel-api.test.js

import request from 'supertest';
import express from 'express';
import { jest } from '@jest/globals';
import * as youtube from '../src/youtube.js';
import * as db from '../src/db.js';


// Mock YouTube and DB modules
jest.mock('../src/youtube.js');
jest.mock('../src/db.js');

/* global describe, beforeEach, it, expect */

const app = express();
app.use(express.json());

// Test routes
app.get('/channel/:id', async (req, res) => {
  try {
    let channel = await db.Channel.findOne({ channelId: req.params.id });
    if (!channel) {
      const ytChannel = await youtube.getChannelInfo(req.params.id);
      if (!ytChannel) return res.status(404).json({ error: 'Not found' });
      channel = { channelId: ytChannel.id, name: ytChannel.snippet.title, subscribers: ytChannel.statistics.subscriberCount, description: ytChannel.snippet.description };
    }
    res.json(channel);
  } catch {
    res.status(500).json({ error: 'Failed to fetch channel info' });
  }
});
app.get('/channel/:id/videos', async (req, res) => {
  try {
    const vids = await youtube.getChannelVideos(req.params.id);
    res.json(vids);
  } catch {
    res.status(500).json({ error: 'Failed to fetch videos' });
  }
});
app.get('/channel/name/:name', async (req, res) => {
    try {
        const channelId = await youtube.getChannelIdByName(req.params.name);
        if (!channelId) {
            return res.status(404).json({ error: 'Channel not found' });
        }
        let channel = await db.Channel.findOne({ channelId: channelId });
        if (!channel) {
            const ytChannel = await youtube.getChannelInfo(channelId);
            if (!ytChannel) return res.status(404).json({ error: 'Not found' });
            channel = await db.Channel.create({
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
app.get('/channel/name/:name/videos', async (req, res) => {
    try {
        const channelId = await youtube.getChannelIdByName(req.params.name);
        if (!channelId) {
            return res.status(404).json({ error: 'Channel not found' });
        }
        const vids = await youtube.getChannelVideos(channelId);
        res.json(vids);
    } catch (err) {
        res.status(500).json({ error: 'Failed to fetch videos', details: err.message });
    }
});


describe('Channel Data API', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  it('should return channel info from DB if present', async () => {
    db.Channel.findOne.mockResolvedValue({ channelId: 'UC123', name: 'Test', subscribers: 100, description: 'desc' });
    const res = await request(app).get('/channel/UC123');
    expect(res.statusCode).toBe(200);
    expect(res.body.name).toBe('Test');
  });

  it('should fetch channel info from YouTube if not in DB', async () => {
    db.Channel.findOne.mockResolvedValue(null);
    youtube.getChannelInfo.mockResolvedValue({ id: 'UC999', snippet: { title: 'YT', description: 'desc' }, statistics: { subscriberCount: 42 } });
    db.Channel.create = jest.fn().mockResolvedValue({ channelId: 'UC999', name: 'YT', subscribers: 42, description: 'desc' });
    const res = await request(app).get('/channel/UC999');
    expect(res.statusCode).toBe(200);
    expect(res.body.name).toBe('YT');
  });

  it('should return 404 if YouTube returns nothing', async () => {
    db.Channel.findOne.mockResolvedValue(null);
    youtube.getChannelInfo.mockResolvedValue(null);
    const res = await request(app).get('/channel/UC404');
    expect(res.statusCode).toBe(404);
  });

  it('should return videos from YouTube', async () => {
    youtube.getChannelVideos.mockResolvedValue([{ id: 'vid1', title: 'Video 1' }]);
    const res = await request(app).get('/channel/UC123/videos');
    expect(res.statusCode).toBe(200);
    expect(res.body[0].title).toBe('Video 1');
  });

  // Tests for new endpoints
  it('should return channel info by name', async () => {
    youtube.getChannelIdByName.mockResolvedValue('UC123');
    db.Channel.findOne.mockResolvedValue({ channelId: 'UC123', name: 'Test Channel', subscribers: 1000, description: 'A test channel' });
    const res = await request(app).get('/channel/name/TestChannel');
    expect(res.statusCode).toBe(200);
    expect(res.body.name).toBe('Test Channel');
    expect(youtube.getChannelIdByName).toHaveBeenCalledWith('TestChannel');
  });

  it('should return 404 if channel name not found', async () => {
    youtube.getChannelIdByName.mockResolvedValue(null);
    const res = await request(app).get('/channel/name/NonExistentChannel');
    expect(res.statusCode).toBe(404);
  });

  it('should return videos by channel name', async () => {
    youtube.getChannelIdByName.mockResolvedValue('UC123');
    youtube.getChannelVideos.mockResolvedValue([{ id: 'vid1', title: 'Video 1' }]);
    const res = await request(app).get('/channel/name/TestChannel/videos');
    expect(res.statusCode).toBe(200);
    expect(res.body[0].title).toBe('Video 1');
    expect(youtube.getChannelIdByName).toHaveBeenCalledWith('TestChannel');
    expect(youtube.getChannelVideos).toHaveBeenCalledWith('UC123');
  });

  it('should return 404 for videos if channel name not found', async () => {
    youtube.getChannelIdByName.mockResolvedValue(null);
    const res = await request(app).get('/channel/name/NonExistentChannel/videos');
    expect(res.statusCode).toBe(404);
  });
});