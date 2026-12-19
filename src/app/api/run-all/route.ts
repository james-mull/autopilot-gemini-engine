import { NextRequest, NextResponse } from "next/server";
import {
  runOutreachEngine,
  runSeoPublisherEngine,
  runVideoFactoryEngine,
} from "@/lib/engines";

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const runTarget = body.engine || "all";

    const results: Record<string, unknown> = {
      timestamp: new Date().toISOString(),
    };

    const tasks: Promise<void>[] = [];

    if (runTarget === "all" || runTarget === "outreach") {
      tasks.push(
        runOutreachEngine({
          city: body.outreach?.city || "Albuquerque",
          trade: body.outreach?.trade || "Roofing",
          count: Number(body.outreach?.count || 4),
          customBusinesses: body.outreach?.customBusinesses,
        }).then((r) => {
          results.outreach = r;
        })
      );
    }

    if (runTarget === "all" || runTarget === "video") {
      tasks.push(
        runVideoFactoryEngine({
          niche: body.video?.niche || "AI Side Hustles & Local Business Tools",
          topic: body.video?.topic,
          affiliateUrl: body.video?.affiliateUrl,
        }).then((r) => {
          results.video = r;
        })
      );
    }

    if (runTarget === "all" || runTarget === "seo") {
      tasks.push(
        runSeoPublisherEngine({
          keyword: body.seo?.keyword || "Cost to Replace AC Unit in Albuquerque 2026",
          city: body.seo?.city || body.outreach?.city || "Albuquerque",
          ctaUrl: body.seo?.ctaUrl,
        }).then((r) => {
          results.seo = r;
        })
      );
    }

    await Promise.all(tasks);
    return NextResponse.json(results);
  } catch (err) {
    console.error("Autopilot API error:", err);
    return NextResponse.json(
      { error: "Failed to run autopilot engine. Please try again." },
      { status: 500 }
    );
  }
}
