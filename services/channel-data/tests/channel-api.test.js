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
});
