import { useState, useEffect } from 'react'
import { fetchChannelInfo, fetchChannelVideos } from './api'
import './App.css'

function App() {
  const [channelId, setChannelId] = useState('UC123');
  const [channel, setChannel] = useState(null);
  const [videos, setVideos] = useState([]);
  const [error, setError] = useState('');

  useEffect(() => {
    setError('');
    fetchChannelInfo(channelId)
      .then(setChannel)
      .catch(() => setError('Channel not found'));
    fetchChannelVideos(channelId)
      .then(setVideos)
      .catch(() => setVideos([]));
  }, [channelId]);

  return (
    <div style={{ maxWidth: 600, margin: '2rem auto', fontFamily: 'sans-serif' }}>
      <h1>YouTube Channel Analytics (Demo)</h1>
      <input
        value={channelId}
        onChange={e => setChannelId(e.target.value)}
        placeholder="Channel ID"
        style={{ padding: 8, fontSize: 16, marginBottom: 16 }}
      />
      {error && <div style={{ color: 'red' }}>{error}</div>}
      {channel && (
        <div style={{ margin: '1rem 0', padding: 16, border: '1px solid #ccc', borderRadius: 8 }}>
          <h2>{channel.name}</h2>
          <p><b>ID:</b> {channel.id}</p>
          <p><b>Subscribers:</b> {channel.subscribers}</p>
          <p>{channel.description}</p>
        </div>
      )}
      <h3>Videos</h3>
      <ul>
        {videos.map(v => (
          <li key={v.id}>
            <b>{v.title}</b> — {v.views} views ({v.published})
          </li>
        ))}
      </ul>
    </div>
  )
}

export default App
