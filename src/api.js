// src/api.js
export async function fetchChannelInfo(channelId) {
  const res = await fetch(`http://localhost:4002/channel/${channelId}`);
  if (!res.ok) throw new Error('Channel not found');
  return res.json();
}

export async function fetchChannelVideos(channelId) {
  const res = await fetch(`http://localhost:4002/channel/${channelId}/videos`);
  if (!res.ok) throw new Error('Videos not found');
  return res.json();
}
