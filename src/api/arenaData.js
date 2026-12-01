import API from "./axios";

const PALETTE = ["#12684f", "#2f6fde", "#ff5a1f", "#d6336c", "#5146e0"];

function slugify(value = "") {
  return value.toLowerCase().trim().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
}

function iconFor(name = "") {
  const value = name.toLowerCase();
  if (value.includes("pool") || value.includes("snooker")) return "pool";
  if (value.includes("badminton")) return "badminton";
  if (value.includes("cricket")) return "box-cricket";
  if (value.includes("bowling")) return "bowling";
  if (value.includes("tennis")) return "table-tennis";
  return "console";
}

function colorFor(name = "") {
  return PALETTE[[...name].reduce((sum, char) => sum + char.charCodeAt(0), 0) % PALETTE.length];
}

function activityFor(game, games) {
  const name = game.name || "Game";
  const slug = slugify(name);
  const matchingGames = games.filter((item) => slugify(item.name) === slug);
  const prices = matchingGames.map((item) => Number(item.price)).filter(Number.isFinite);
  return {
    id: slug,
    slug,
    name,
    icon: iconFor(name),
    color: colorFor(name),
    blurb: game.description || `Find a ${name.toLowerCase()} venue and choose an available time.`,
    fromPrice: prices.length ? Math.min(...prices) : null,
    venueCount: matchingGames.length,
    resourceCount: matchingGames.length,
  };
}

function mapGame(game, games) {
  const activity = activityFor(game, games);
  const openingHour = Number(game.openingHour ?? 9);
  const closingHour = Number(game.closingHour ?? 22);
  const venueId = String(game._id);
  return {
    id: venueId,
    slug: venueId,
    name: game.name || "Venue",
    city: game.place || "Location not listed",
    tagline: game.description || `${game.name || "Game"} venue in ${game.place || "Gujarat"}.`,
    description: game.description || "",
    openNow: new Date().getHours() >= openingHour && new Date().getHours() < closingHour,
    opensAt: `${String(openingHour).padStart(2, "0")}:00`,
    closesAt: `${String(closingHour).padStart(2, "0")}:00`,
    fromPrice: Number(game.price),
    accent: colorFor(game.name),
    activities: [activity],
    resources: [{
      id: venueId,
      name: game.name || "Venue",
      capacity: Number(game.players) || 1,
      price: Number(game.price) || 0,
      slotDurationMinutes: Number(game.slotDuration) >= 15 ? Number(game.slotDuration) : 60,
    }],
    photo: game.photo || "",
    players: Number(game.players) || 1,
    place: game.place || "",
    price: Number(game.price) || 0,
    openingHour,
    closingHour,
  };
}

function uniqueActivities(games) {
  const seen = new Set();
  return games
    .filter((game) => {
      const slug = slugify(game.name);
      if (seen.has(slug)) return false;
      seen.add(slug);
      return true;
    })
    .map((game) => activityFor(game, games));
}

async function fetchGames(signal) {
  const { data } = await API.get("/games", { signal });
  if (!data.success || !Array.isArray(data.games)) {
    throw new Error(data.message || "The venue response was invalid.");
  }
  return data.games;
}

async function getHighlights(games, signal) {
  const date = new Date(Date.now() - new Date().getTimezoneOffset() * 60_000).toISOString().slice(0, 10);
  const results = await Promise.all(games.map(async (game) => {
    try {
      const { data } = await API.get(`/slots/${game._id}`, { params: { date }, signal });
      if (!data.success || !Array.isArray(data.slots)) return [];
      const venue = mapGame(game, games);
      const activity = venue.activities[0];
      return data.slots
        .filter((slot) => !slot.isBooked)
        .map((slot) => ({
          resourceId: venue.id,
          activity,
          resource: venue.name,
          venue: { slug: venue.slug, name: venue.city },
          date,
          start: slot.startTime,
          price: Number(slot.price) || 0,
        }));
    } catch (error) {
      if (error.name === "CanceledError" || error.name === "AbortError") throw error;
      console.error("Could not load highlight slots:", error);
      return [];
    }
  }));
  const nextOpen = results.flat().sort((a, b) => a.start.localeCompare(b.start)).slice(0, 5);
  return {
    stats: {
      resources: games.length,
      activities: uniqueActivities(games).length,
      openSlots: results.flat().length,
    },
    nextOpen,
  };
}

export async function getArenaData(path, query = {}, signal) {
  const games = await fetchGames(signal);
  const venues = games.map((game) => mapGame(game, games));

  if (path === "/activities") return uniqueActivities(games);
  if (path === "/meta") {
    return { cities: [...new Set(venues.map((venue) => venue.city))], demoMode: false };
  }
  if (path === "/venues") {
    return venues.filter((venue) => {
      const activityMatches = !query.activity
        || venue.activities.some((activity) => activity.slug === query.activity);
      const cityMatches = !query.city || venue.city === query.city;
      const search = (query.q || "").toLowerCase();
      const searchMatches = !search
        || `${venue.name} ${venue.city} ${venue.tagline}`.toLowerCase().includes(search);
      return activityMatches && cityMatches && searchMatches;
    });
  }
  if (path === "/highlights") return getHighlights(games, signal);
  if (path.startsWith("/venues/")) {
    const id = path.slice("/venues/".length);
    const game = games.find((item) => String(item._id) === id);
    return game ? mapGame(game, games) : null;
  }
  throw new Error(`Unsupported Arena data request: ${path}`);
}
