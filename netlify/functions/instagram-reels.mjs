// netlify/functions/instagram-reels.mjs

const MAX_REELS = 10;
const INSTAGRAM_ENDPOINT = 'https://graph.instagram.com/v25.0/me/media';

function unavailable(message, status = 200) {
  return Response.json(
    { ready: false, reels: [], message },
    { status, headers: { 'Cache-Control': 'no-store' } }
  );
}

function makeReel(permalink, thumbnail, caption, confirmedReel = false) {
  // Behold can identify a reel even when Instagram gives it a /p/ link.
  const match = /^https:\/\/(?:www\.)?instagram\.com\/(reel|p)\/([\w-]+)\/?(?:[?#].*)?$/
    .exec(permalink);

  if (!match || (match[1] === 'p' && !confirmedReel)) return null;
  if (typeof thumbnail !== 'string' || !thumbnail.startsWith('https://')) {
    return null;
  }

  return {
    url: `https://www.instagram.com/reel/${match[2]}/`,
    thumbnail,
    caption: typeof caption === 'string' ? caption : ''
  };
}

async function readJson(url, headers = {}) {
  const response = await fetch(url, {
    headers,
    signal: AbortSignal.timeout(8000)
  });

  if (!response.ok) throw new Error(`Feed returned HTTP ${response.status}`);
  return response.json();
}

async function fromBehold(feedUrl) {
  const url = new URL(feedUrl);
  if (url.origin !== 'https://feeds.behold.so') {
    throw new Error('Expected a Behold JSON feed URL');
  }

  const feed = await readJson(url);
  if (!Array.isArray(feed?.posts)) throw new Error('Missing Behold posts');

  return feed.posts
    .filter(post => post?.isReel === true || (
  post?.mediaType === 'VIDEO' &&
  /^https:\/\/(?:www\.)?instagram\.com\/reel\//.test(post.permalink)
))
    .map(post => makeReel(
      post.permalink,
      post.sizes?.medium?.mediaUrl || post.thumbnailUrl,
      post.caption,
      true
    ));
}

async function fromInstagram(token) {
  const url = new URL(INSTAGRAM_ENDPOINT);
  url.searchParams.set('fields', 'media_type,permalink,thumbnail_url,caption');
  url.searchParams.set('limit', '50');

  const feed = await readJson(url, { Authorization: `Bearer ${token}` });
  if (!Array.isArray(feed?.data)) throw new Error('Missing Instagram posts');

  return feed.data
    .filter(post => post?.media_type === 'VIDEO')
    .map(post => makeReel(post.permalink, post.thumbnail_url, post.caption));
}

export default async function (request) {
  if (request.method !== 'GET') {
    return new Response(null, { status: 405, headers: { Allow: 'GET' } });
  }

  const feedUrl = process.env.BEHOLD_FEED_URL?.trim();
  const token = process.env.INSTAGRAM_ACCESS_TOKEN?.trim();

  if (!feedUrl && !token) {
    return unavailable('Waiting for Instagram authorization.');
  }

  try {
    const items = feedUrl ? await fromBehold(feedUrl) : await fromInstagram(token);
    const reels = items.filter(Boolean).slice(0, MAX_REELS);

    if (!reels.length) {
      return unavailable('No recent reels with usable covers were found.');
    }

    return Response.json(
      { ready: true, reels },
      {
        headers: {
          'Cache-Control': 'public, max-age=60',
          'Netlify-CDN-Cache-Control': 'public, s-maxage=900'
        }
      }
    );
  } catch (error) {
    console.warn('Reel feed unavailable:', error.message);
    return unavailable('The reel feed is temporarily unavailable.', 502);
  }
}