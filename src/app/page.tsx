"use client";

import React, { useState } from "react";
import {
  Rocket,
  Send,
  Film,
  FileText,
  Copy,
  Check,
  Download,
  Loader2,
  Sparkles,
  ExternalLink,
} from "lucide-react";
import type { OutreachItem, SeoArticle, VideoPacket } from "@/lib/engines";

interface RunResponse {
  timestamp: string;
  outreach?: { mode: string; items: OutreachItem[] };
  video?: { mode: string; packet: VideoPacket };
  seo?: { mode: string; article: SeoArticle };
}

export default function AutopilotDashboardPage() {
  const [city, setCity] = useState("Albuquerque");
  const [trade, setTrade] = useState("Roofing");
  const [customBusinesses, setCustomBusinesses] = useState("");
  const [videoNiche, setVideoNiche] = useState("AI Side Hustles & Local Business Tools");
  const [videoTopic, setVideoTopic] = useState(
    "How local contractors replace $399/mo review software with a $29 AI tool"
  );
  const [seoKeyword, setSeoKeyword] = useState(
    "Cost to Replace AC Unit in Albuquerque 2026"
  );

  const [activeTab, setActiveTab] = useState<"outreach" | "video" | "seo">("outreach");
  const [loading, setLoading] = useState(false);
  const [data, setData] = useState<RunResponse | null>(null);
  const [copiedKey, setCopiedKey] = useState<string | null>(null);

  async function runEngines(engine: "all" | "outreach" | "video" | "seo") {
    setLoading(true);
    try {
      const bizList = customBusinesses
        .split("\n")
        .map((s) => s.trim())
        .filter(Boolean);
      const res = await fetch("/api/run-all", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          engine,
          outreach: { city, trade, count: 4, customBusinesses: bizList },
          video: { niche: videoNiche, topic: videoTopic },
          seo: { keyword: seoKeyword, city },
        }),
      });
      const json = (await res.json()) as RunResponse;
      setData((prev) => ({
        timestamp: json.timestamp,
        outreach: json.outreach ?? prev?.outreach,
        video: json.video ?? prev?.video,
        seo: json.seo ?? prev?.seo,
      }));
      if (engine !== "all") setActiveTab(engine);
    } finally {
      setLoading(false);
    }
  }

  async function copyText(text: string, key: string) {
    await navigator.clipboard.writeText(text);
    setCopiedKey(key);
    setTimeout(() => setCopiedKey(null), 1800);
  }

  function downloadFile(filename: string, content: string, mime = "text/plain") {
    const blob = new Blob([content], { type: mime });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = filename;
    a.click();
    URL.revokeObjectURL(url);
  }

  function exportOutreachCsv() {
    if (!data?.outreach?.items.length) return;
    const header = [
      "BusinessName",
      "Trade",
      "City",
      "Offer",
      "OfferURL",
      "SMS",
      "EmailSubject",
      "EmailBody",
      "FollowUpSMS",
    ];
    const escape = (s: string) => `"${(s || "").replace(/"/g, '""')}"`;
    const rows = data.outreach.items.map((i) =>
      [
        i.businessName,
        i.trade,
        i.city,
        i.recommendedOffer,
        i.offerUrl,
        i.smsMessage,
        i.emailSubject,
        i.emailBody,
        i.followUpSms,
      ]
        .map(escape)
        .join(",")
    );
    downloadFile(
      `outreach-${city.toLowerCase()}-${trade.toLowerCase()}.csv`,
      [header.join(","), ...rows].join("\n"),
      "text/csv"
    );
  }

  return (
    <div className="min-h-screen bg-zinc-950 text-zinc-100">
      <header className="border-b border-zinc-800/80 bg-zinc-950/90 backdrop-blur sticky top-0 z-30">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-4">
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-xl bg-emerald-500 text-zinc-950 flex items-center justify-center font-black">
              <Rocket className="w-5 h-5" />
            </div>
            <div>
              <div className="font-black text-sm sm:text-base text-white">
                Gemini Autopilot Engine
              </div>
              <div className="text-[11px] text-zinc-400">
                3 Automated Revenue Engines in 1 Command Center
              </div>
            </div>
          </div>

          <div className="hidden md:flex items-center gap-3 text-xs">
            <a
              href="https://high-desert-trade-sites.vercel.app"
              target="_blank"
              rel="noreferrer"
              className="text-zinc-400 hover:text-amber-300 inline-flex items-center gap-1"
            >
              Contractor Sites <ExternalLink className="w-3 h-3" />
            </a>
            <a
              href="https://starpulse-reviews-saas.vercel.app"
              target="_blank"
              rel="noreferrer"
              className="text-zinc-400 hover:text-emerald-300 inline-flex items-center gap-1"
            >
              StarPulse ($29/mo) <ExternalLink className="w-3 h-3" />
            </a>
            <a
              href="https://shieldscan-seo-tools.vercel.app"
              target="_blank"
              rel="noreferrer"
              className="text-zinc-400 hover:text-sky-300 inline-flex items-center gap-1"
            >
              ShieldScan SEO <ExternalLink className="w-3 h-3" />
            </a>
          </div>
        </div>
      </header>

      <main className="max-w-6xl mx-auto px-4 sm:px-6 py-10 space-y-10">
        {/* Control Panel for All 3 Engines */}
        <section className="rounded-3xl bg-zinc-900 border border-zinc-800 p-6 sm:p-8 space-y-6">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div>
              <span className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-emerald-400">
                <Sparkles className="w-3.5 h-3.5" />
                Daily Autopilot Controls
              </span>
              <h1 className="text-2xl sm:text-3xl font-black text-white mt-1">
                Generate Today&apos;s Outreach, Video &amp; SEO Batch
              </h1>
            </div>
            <button
              type="button"
              disabled={loading}
              onClick={() => runEngines("all")}
              className="inline-flex items-center justify-center gap-2 px-6 py-3.5 rounded-xl bg-emerald-500 hover:bg-emerald-400 disabled:opacity-60 text-zinc-950 font-black text-sm transition cursor-pointer shadow-lg shadow-emerald-500/20"
            >
              {loading ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin" />
                  Running All 3 Engines...
                </>
              ) : (
                <>
                  <Rocket className="w-4 h-4" />
                  Run All 3 Engines Now
                </>
              )}
            </button>
          </div>

          <div className="grid md:grid-cols-3 gap-4">
            {/* Engine 1 Inputs */}
            <div className="rounded-2xl bg-zinc-950 border border-zinc-800 p-4 space-y-3">
              <div className="flex items-center justify-between">
                <span className="text-xs font-extrabold text-amber-400 flex items-center gap-1.5">
                  <Send className="w-3.5 h-3.5" />
                  1. Local B2B Outreach
                </span>
                <button
                  type="button"
                  disabled={loading}
                  onClick={() => runEngines("outreach")}
                  className="text-[11px] font-bold text-zinc-400 hover:text-white cursor-pointer"
                >
                  Run Solo →
                </button>
              </div>
              <input
                type="text"
                value={city}
                onChange={(e) => setCity(e.target.value)}
                placeholder="Target City (e.g. Albuquerque)"
                className="w-full px-3 py-2 rounded-lg bg-zinc-900 border border-zinc-800 text-xs text-white"
              />
              <input
                type="text"
                value={trade}
                onChange={(e) => setTrade(e.target.value)}
                placeholder="Trade (e.g. Roofing, HVAC, Dental)"
                className="w-full px-3 py-2 rounded-lg bg-zinc-900 border border-zinc-800 text-xs text-white"
              />
              <textarea
                rows={2}
                value={customBusinesses}
                onChange={(e) => setCustomBusinesses(e.target.value)}
                placeholder="Optional: paste real business names (1 per line)"
                className="w-full px-3 py-2 rounded-lg bg-zinc-900 border border-zinc-800 text-xs text-white"
              />
            </div>

            {/* Engine 2 Inputs */}
            <div className="rounded-2xl bg-zinc-950 border border-zinc-800 p-4 space-y-3">
              <div className="flex items-center justify-between">
                <span className="text-xs font-extrabold text-purple-400 flex items-center gap-1.5">
                  <Film className="w-3.5 h-3.5" />
                  2. Faceless Video Factory
                </span>
                <button
                  type="button"
                  disabled={loading}
                  onClick={() => runEngines("video")}
                  className="text-[11px] font-bold text-zinc-400 hover:text-white cursor-pointer"
                >
                  Run Solo →
                </button>
              </div>
              <input
                type="text"
                value={videoNiche}
                onChange={(e) => setVideoNiche(e.target.value)}
                placeholder="Channel Niche"
                className="w-full px-3 py-2 rounded-lg bg-zinc-900 border border-zinc-800 text-xs text-white"
              />
              <textarea
                rows={4}
                value={videoTopic}
                onChange={(e) => setVideoTopic(e.target.value)}
                placeholder="Video Topic / Viral Angle"
                className="w-full px-3 py-2 rounded-lg bg-zinc-900 border border-zinc-800 text-xs text-white"
              />
            </div>

            {/* Engine 3 Inputs */}
            <div className="rounded-2xl bg-zinc-950 border border-zinc-800 p-4 space-y-3">
              <div className="flex items-center justify-between">
                <span className="text-xs font-extrabold text-sky-400 flex items-center gap-1.5">
                  <FileText className="w-3.5 h-3.5" />
                  3. SEO Auto-Publisher
                </span>
                <button
                  type="button"
                  disabled={loading}
                  onClick={() => runEngines("seo")}
                  className="text-[11px] font-bold text-zinc-400 hover:text-white cursor-pointer"
                >
                  Run Solo →
                </button>
              </div>
              <textarea
                rows={5}
                value={seoKeyword}
                onChange={(e) => setSeoKeyword(e.target.value)}
                placeholder="Target Long-Tail SEO Keyword"
                className="w-full px-3 py-2 rounded-lg bg-zinc-900 border border-zinc-800 text-xs text-white"
              />
            </div>
          </div>
        </section>

        {/* Output Tabs */}
        {data && (
          <section className="space-y-6">
            <div className="flex flex-wrap items-center gap-2">
              {[
                { id: "outreach" as const, label: `1. Outreach Batch (${data.outreach?.items.length || 0})` },
                { id: "video" as const, label: "2. Video Script + SRT + Scenes" },
                { id: "seo" as const, label: "3. SEO Article + FAQs" },
              ].map((t) => (
                <button
                  key={t.id}
                  type="button"
                  onClick={() => setActiveTab(t.id)}
                  className={`px-4 py-2.5 rounded-xl text-xs font-extrabold transition cursor-pointer ${
                    activeTab === t.id
                      ? "bg-white text-zinc-950"
                      : "bg-zinc-900 border border-zinc-800 text-zinc-300 hover:border-zinc-600"
                  }`}
                >
                  {t.label}
                </button>
              ))}
            </div>

            {/* Tab 1: Outreach */}
            {activeTab === "outreach" && data.outreach && (
              <div className="space-y-4">
                <div className="flex items-center justify-between">
                  <div className="text-xs font-bold text-zinc-400">
                    Mode: <span className="text-emerald-400">{data.outreach.mode}</span>
                  </div>
                  <button
                    type="button"
                    onClick={exportOutreachCsv}
                    className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-amber-400 hover:bg-amber-300 text-zinc-950 font-bold text-xs cursor-pointer"
                  >
                    <Download className="w-3.5 h-3.5" />
                    Export Outreach CSV
                  </button>
                </div>
                <div className="grid md:grid-cols-2 gap-4">
                  {data.outreach.items.map((item, idx) => (
                    <div
                      key={`${item.businessName}-${idx}`}
                      className="rounded-2xl bg-zinc-900 border border-zinc-800 p-5 space-y-3"
                    >
                      <div className="flex items-center justify-between gap-2">
                        <h3 className="font-extrabold text-white text-base">
                          {item.businessName}
                        </h3>
                        <span className="text-[10px] font-bold px-2.5 py-1 rounded-full bg-emerald-500/15 text-emerald-300">
                          {item.recommendedOffer}
                        </span>
                      </div>

                      <div className="rounded-xl bg-zinc-950 border border-zinc-800 p-3 space-y-1.5">
                        <div className="flex items-center justify-between">
                          <span className="text-[10px] font-bold uppercase text-amber-400">
                            Cold SMS
                          </span>
                          <button
                            type="button"
                            onClick={() => copyText(item.smsMessage, `sms-${idx}`)}
                            className="text-[11px] font-bold text-zinc-300 hover:text-white inline-flex items-center gap-1 cursor-pointer"
                          >
                            {copiedKey === `sms-${idx}` ? <Check className="w-3 h-3 text-emerald-400" /> : <Copy className="w-3 h-3" />}
                            Copy
                          </button>
                        </div>
                        <p className="text-xs text-zinc-300 leading-relaxed">{item.smsMessage}</p>
                      </div>

                      <div className="rounded-xl bg-zinc-950 border border-zinc-800 p-3 space-y-1.5">
                        <div className="flex items-center justify-between">
                          <span className="text-[10px] font-bold uppercase text-sky-400">
                            Email: {item.emailSubject}
                          </span>
                          <button
                            type="button"
                            onClick={() =>
                              copyText(`Subject: ${item.emailSubject}\n\n${item.emailBody}`, `email-${idx}`)
                            }
                            className="text-[11px] font-bold text-zinc-300 hover:text-white inline-flex items-center gap-1 cursor-pointer"
                          >
                            {copiedKey === `email-${idx}` ? <Check className="w-3 h-3 text-emerald-400" /> : <Copy className="w-3 h-3" />}
                            Copy
                          </button>
                        </div>
                        <p className="text-xs text-zinc-400 whitespace-pre-line leading-relaxed">
                          {item.emailBody}
                        </p>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Tab 2: Video Factory */}
            {activeTab === "video" && data.video && (
              <div className="rounded-3xl bg-zinc-900 border border-zinc-800 p-6 space-y-6">
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div>
                    <span className="text-xs font-bold uppercase text-purple-400">
                      {data.video.packet.niche}
                    </span>
                    <h2 className="text-xl font-black text-white mt-0.5">
                      {data.video.packet.title}
                    </h2>
                  </div>
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => copyText(data.video!.packet.script, "vscript")}
                      className="px-3.5 py-2 rounded-xl bg-zinc-800 hover:bg-zinc-700 text-xs font-bold text-white inline-flex items-center gap-1.5 cursor-pointer"
                    >
                      {copiedKey === "vscript" ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5" />}
                      Copy Voiceover Script
                    </button>
                    <button
                      type="button"
                      onClick={() =>
                        downloadFile("captions.srt", data.video!.packet.srt)
                      }
                      className="px-3.5 py-2 rounded-xl bg-purple-500 hover:bg-purple-400 text-zinc-950 text-xs font-extrabold inline-flex items-center gap-1.5 cursor-pointer"
                    >
                      <Download className="w-3.5 h-3.5" />
                      Download .SRT
                    </button>
                  </div>
                </div>

                <div className="rounded-2xl bg-zinc-950 border border-zinc-800 p-4 space-y-1.5">
                  <div className="text-[11px] font-bold uppercase text-amber-400">
                    Spoken Voiceover Script (45s)
                  </div>
                  <p className="text-sm text-zinc-200 leading-relaxed">
                    {data.video.packet.script}
                  </p>
                </div>

                <div className="space-y-2.5">
                  <div className="text-xs font-bold uppercase text-zinc-400">
                    Scene-by-Scene Visual Prompts (Kling / Veo / Stock)
                  </div>
                  <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-3">
                    {data.video.packet.scenes.map((s) => (
                      <div
                        key={s.timestamp}
                        className="rounded-xl bg-zinc-950 border border-zinc-800 p-3.5 space-y-1.5"
                      >
                        <div className="flex items-center justify-between text-[11px]">
                          <span className="font-mono text-purple-300">{s.timestamp}</span>
                          <span className="font-black text-amber-300">{s.overlayText}</span>
                        </div>
                        <p className="text-xs text-zinc-400 leading-relaxed">{s.visualPrompt}</p>
                      </div>
                    ))}
                  </div>
                </div>

                <div className="rounded-2xl bg-emerald-500/10 border border-emerald-500/30 p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                  <div className="text-xs text-emerald-200">
                    <strong>Pinned Comment CTA:</strong> {data.video.packet.pinnedCommentCta}
                  </div>
                  <div className="text-[11px] text-zinc-400">
                    {data.video.packet.hashtags.join(" ")}
                  </div>
                </div>
              </div>
            )}

            {/* Tab 3: SEO Article */}
            {activeTab === "seo" && data.seo && (
              <div className="rounded-3xl bg-zinc-900 border border-zinc-800 p-6 space-y-5">
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div>
                    <span className="text-xs font-bold uppercase text-sky-400">
                      /{data.seo.article.slug}
                    </span>
                    <h2 className="text-xl font-black text-white mt-0.5">
                      {data.seo.article.title}
                    </h2>
                    <p className="text-xs text-zinc-400 mt-1">
                      {data.seo.article.metaDescription}
                    </p>
                  </div>
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => copyText(data.seo!.article.markdown, "seomd")}
                      className="px-3.5 py-2 rounded-xl bg-zinc-800 hover:bg-zinc-700 text-xs font-bold text-white inline-flex items-center gap-1.5 cursor-pointer"
                    >
                      {copiedKey === "seomd" ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5" />}
                      Copy Markdown
                    </button>
                    <button
                      type="button"
                      onClick={() =>
                        downloadFile(
                          `${data.seo!.article.slug}.md`,
                          data.seo!.article.markdown,
                          "text/markdown"
                        )
                      }
                      className="px-3.5 py-2 rounded-xl bg-sky-400 hover:bg-sky-300 text-zinc-950 text-xs font-extrabold inline-flex items-center gap-1.5 cursor-pointer"
                    >
                      <Download className="w-3.5 h-3.5" />
                      Download .MD
                    </button>
                  </div>
                </div>

                <pre className="rounded-2xl bg-zinc-950 border border-zinc-800 p-5 text-xs sm:text-sm text-zinc-200 font-mono whitespace-pre-wrap leading-relaxed overflow-x-auto">
                  {data.seo.article.markdown}
                </pre>
              </div>
            )}
          </section>
        )}
      </main>
    </div>
  );
}
