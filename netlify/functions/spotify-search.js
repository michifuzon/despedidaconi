const CLIENT_ID     = process.env.SPOTIFY_CLIENT_ID;
const CLIENT_SECRET = process.env.SPOTIFY_CLIENT_SECRET;

// Cache del token entre invocaciones calientes de la función
let _cachedToken  = null;
let _tokenExpires = 0;

async function getToken() {
  if (_cachedToken && Date.now() < _tokenExpires) return _cachedToken;

  const res = await fetch('https://accounts.spotify.com/api/token', {
    method: 'POST',
    headers: {
      'Content-Type':  'application/x-www-form-urlencoded',
      'Authorization': `Basic ${Buffer.from(`${CLIENT_ID}:${CLIENT_SECRET}`).toString('base64')}`
    },
    body: 'grant_type=client_credentials'
  });
  const data = await res.json();
  _cachedToken  = data.access_token;
  _tokenExpires = Date.now() + ((data.expires_in || 3600) - 120) * 1000; // vence 2 min antes
  return _cachedToken;
}

exports.handler = async (event) => {
  const headers = {
    'Content-Type':                 'application/json',
    'Access-Control-Allow-Origin':  '*'
  };

  const q = event.queryStringParameters && event.queryStringParameters.q;
  if (!q) return { statusCode: 400, headers, body: JSON.stringify({ error: 'Falta parámetro q' }) };

  if (!CLIENT_ID || !CLIENT_SECRET) {
    return { statusCode: 503, headers, body: JSON.stringify({ error: 'Spotify no configurado' }) };
  }

  try {
    const token = await getToken();
    const res   = await fetch(
      `https://api.spotify.com/v1/search?q=${encodeURIComponent(q)}&type=track&limit=6&market=AR`,
      { headers: { Authorization: `Bearer ${token}` } }
    );
    const data = await res.json();

    const tracks = (data.tracks && data.tracks.items || []).map(t => ({
      id:      t.id,
      name:    t.name,
      artist:  t.artists.map(a => a.name).join(', '),
      album:   t.album.name,
      cover:   (t.album.images[1] || t.album.images[0] || {}).url || '',
      uri:     t.uri,
      preview: t.preview_url
    }));

    return { statusCode: 200, headers, body: JSON.stringify(tracks) };

  } catch (err) {
    return { statusCode: 500, headers, body: JSON.stringify({ error: err.message }) };
  }
};
