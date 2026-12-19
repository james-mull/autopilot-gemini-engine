import fs from "node:fs";
import path from "node:path";

const today = new Date().toISOString().slice(0, 10);
const outDir = path.join(process.cwd(), "output", today);
fs.mkdirSync(outDir, { recursive: true });

const baseUrl = process.env.AUTOPILOT_API_URL || "http://127.0.0.1:3030";

async function main() {
  console.log(`[Autopilot] Running daily 3-engine batch for ${today}...`);

  const batch = {
    date: today,
    outreach: {
      city: process.env.DAILY_CITY || "Albuquerque",
      trade: process.env.DAILY_TRADE || "Roofing",
      count: 4,
    },
    video: {
      niche: process.env.DAILY_VIDEO_NICHE || "AI Side Hustles & Local Business Tools",
      topic:
        process.env.DAILY_VIDEO_TOPIC ||
        "How local businesses replace $399/mo review software with a $29 AI tool",
    },
    seo: {
      keyword:
        process.env.DAILY_SEO_KEYWORD || "Cost to Replace AC Unit in Albuquerque 2026",
      city: process.env.DAILY_CITY || "Albuquerque",
    },
  };

  try {
    const res = await fetch(`${baseUrl}/api/run-all`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(batch),
    });
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    const data = await res.json();

    fs.writeFileSync(
      path.join(outDir, "daily-batch.json"),
      JSON.stringify(data, null, 2)
    );
    if (data.video?.packet?.srt) {
      fs.writeFileSync(path.join(outDir, "video-captions.srt"), data.video.packet.srt);
    }
    if (data.seo?.article?.markdown) {
      fs.writeFileSync(
        path.join(outDir, `${data.seo.article.slug || "seo-article"}.md`),
        data.seo.article.markdown
      );
    }

    console.log(`[Autopilot] Success! Saved daily assets to: ${outDir}`);
  } catch (err) {
    console.log(
      `[Autopilot] Local server not running at ${baseUrl}. Start it with 'npm run dev' or call /api/run-all on your deployed Vercel URL.`
    );
    console.error(err instanceof Error ? err.message : err);
    process.exitCode = 1;
  }
}

main();
