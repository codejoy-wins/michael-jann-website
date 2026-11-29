// netlify/functions/instagram-reels.mjs

const MEDIA_ENDPOINT = "https://graph.instagram.com/v25.0/me/media";
const MAX_REELS = 10;

function unavailable(message, status = 200) {
  return Response.json(
    { ready: false, reels: [], message },
    {
      status,
      headers: { "Cache-Control": "no-store" }
    }
  );
}

function readReel(item) {
  if (item?.media_type !== "VIDEO") return null;

  // Instagram also returns ordinary posts. Only keep reel permalinks.
  const match = /^https:\/\/(?:www\.)?instagram\.com\/reel\/([A-Za-z0-9_-]+)\/?(?:[?#].*)?$/
    .exec(item.permalink);

  if (!match) return null;
  if (typeof item.thumbnail_url !== "string") return null;
  if (!item.thumbnail_url.startsWith("https://")) return null;

  return {
    url: `https://www.instagram.com/reel/${match[1]}/`,
    thumbnail: item.thumbnail_url,
    caption: typeof item.caption === "string" ? item.caption : ""
  };
}

export default async function (request) {
  if (request.method !== "GET") {
    return new Response(null, {
      status: 405,
      headers: { Allow: "GET" }
    });
  }

  const token = process.env.INSTAGRAM_ACCESS_TOKEN;

  if (!token) {
    return unavailable("Waiting for Instagram authorization.");
  }

  const url = new URL(MEDIA_ENDPOINT);
  url.searchParams.set("fields", "media_type,permalink,thumbnail_url,caption");
  url.searchParams.set("limit", "50");

  try {
    const response = await fetch(url, {
      headers: { Authorization: `Bearer ${token}` },
      signal: AbortSignal.timeout(8000)
    });

    if (!response.ok) {
      // Keep the token and Instagram's raw response out of public output.
      console.warn("Instagram media request returned HTTP", response.status);
      return unavailable("Instagram could not provide the reel feed.", 502);
    }

    const payload = await response.json();

    if (!Array.isArray(payload.data)) {
      return unavailable("Instagram returned an unexpected response.", 502);
    }

    const reels = payload.data
      .map(readReel)
      .filter(Boolean)
      .slice(0, MAX_REELS);

    if (reels.length === 0) {
      return unavailable("No recent reels with usable covers were found.");
    }

    return Response.json(
      { ready: true, reels },
      {
        headers: {
          "Cache-Control": "public, max-age=60",
          "Netlify-CDN-Cache-Control": "public, s-maxage=900"
        }
      }
    );
  } catch {
    return unavailable("The Instagram request timed out or failed.", 502);
  }
}