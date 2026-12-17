const COURSES = {
  "ai-product": "ai-product",
  "design-engineering": "design-engineering",
  "AI-продукт с нуля": "ai-product",
  "Design Engineering с AI": "design-engineering",
};

const TIERS = {
  early: "early",
  standard: "standard",
  cohort: "cohort",
  workshop: "workshop",
  "Ранний доступ": "early",
  "Стандарт": "standard",
  "Поток с разборами": "cohort",
  "Воркшоп для команд": "workshop",
};

const ORIGINS = new Set([
  "https://antoshkin.tech",
  "https://www.antoshkin.tech",
  "http://127.0.0.1:8765",
  "http://localhost:8765",
  "http://localhost:8080",
]);

function headersFor(origin) {
  const allow = ORIGINS.has(origin) ? origin : "https://antoshkin.tech";
  return {
    "access-control-allow-origin": allow,
    "access-control-allow-methods": "GET, POST, OPTIONS",
    "access-control-allow-headers": "content-type",
    vary: "Origin",
    "content-type": "application/json; charset=utf-8",
  };
}

function reply(body, status, origin) {
  return new Response(JSON.stringify(body), { status, headers: headersFor(origin) });
}

async function insertSignup(name, email, course, tier) {
  const uri = process.env.COURSES_DATABASE_URL;
  const host = uri.split("@")[1].split("/")[0];
  const res = await fetch("https://" + host + "/sql", {
    method: "POST",
    headers: {
      "content-type": "application/json",
      "neon-connection-string": uri,
    },
    body: JSON.stringify({
      query: "insert into course_signups (name, email, course, tier) values ($1, $2, $3, $4)",
      params: [name, email, course, tier],
    }),
  });
  if (!res.ok) throw new Error("db");
}

const EARLY_LIMIT = 50;

// Returns only the number of sign-ups for one course. No names or emails leave the database.
async function countSignups(course) {
  const uri = process.env.COURSES_DATABASE_URL;
  const host = uri.split("@")[1].split("/")[0];
  const res = await fetch("https://" + host + "/sql", {
    method: "POST",
    headers: {
      "content-type": "application/json",
      "neon-connection-string": uri,
    },
    body: JSON.stringify({
      query: "select count(*)::int as n from course_signups where course = $1",
      params: [course],
    }),
  });
  if (!res.ok) throw new Error("db");
  const data = await res.json();
  const row = (data.rows || [])[0] || {};
  return Number(row.n) || 0;
}

export default {
  async fetch(request) {
    const origin = request.headers.get("origin") || "";
    if (request.method === "OPTIONS") {
      return new Response(null, { status: 204, headers: headersFor(origin) });
    }
    if (!process.env.COURSES_DATABASE_URL) return reply({ ok: false }, 500, origin);

    if (request.method === "GET") {
      const url = new URL(request.url);
      const course = COURSES[url.searchParams.get("course") || ""] || "";
      if (!course) return reply({ ok: false }, 400, origin);
      try {
        const count = await countSignups(course);
        return reply({ ok: true, course, count, limit: EARLY_LIMIT }, 200, origin);
      } catch {
        return reply({ ok: false }, 502, origin);
      }
    }

    if (request.method !== "POST") return reply({ ok: false }, 405, origin);

    let data;
    try {
      data = await request.json();
    } catch {
      return reply({ ok: false }, 400, origin);
    }

    if (data._honey || data.company) return reply({ ok: true }, 200, origin);

    const name = String(data.name || "").trim().replace(/\s+/g, " ");
    const email = String(data.email || "").trim().toLowerCase();
    const course = COURSES[String(data.course || data["Курс"] || "")] || "";
    const tier = TIERS[String(data.tier || data["Тариф"] || "")] || "";

    if (name.length < 2 || name.length > 80) return reply({ ok: false }, 400, origin);
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) || email.length > 120) {
      return reply({ ok: false }, 400, origin);
    }
    if (!course || !tier) return reply({ ok: false }, 400, origin);

    try {
      await insertSignup(name, email, course, tier);
    } catch {
      return reply({ ok: false }, 502, origin);
    }
    return reply({ ok: true }, 201, origin);
  },
};
