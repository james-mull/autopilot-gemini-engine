import { GoogleGenAI, Type } from "@google/genai";

export interface OutreachItem {
  businessName: string;
  trade: string;
  city: string;
  recommendedOffer: "High Desert Trade Sites ($950)" | "StarPulse Reviews ($29/mo)";
  offerUrl: string;
  smsMessage: string;
  emailSubject: string;
  emailBody: string;
  followUpSms: string;
}

export interface VideoPacket {
  niche: string;
  title: string;
  hook: string;
  script: string;
  scenes: { timestamp: string; visualPrompt: string; overlayText: string }[];
  srt: string;
  hashtags: string[];
  pinnedCommentCta: string;
}

export interface SeoArticle {
  slug: string;
  title: string;
  metaDescription: string;
  targetKeyword: string;
  markdown: string;
  faqs: { q: string; a: string }[];
}

const CONTRACTOR_URL =
  process.env.CONTRACTOR_SITE_URL || "https://high-desert-trade-sites.vercel.app";
const STARPULSE_URL =
  process.env.STARPULSE_SITE_URL || "https://starpulse-reviews-saas.vercel.app";
const AFFILIATE_URL =
  process.env.AFFILIATE_LINK_URL || "https://starpulse-reviews-saas.vercel.app/#pricing";

export async function runOutreachEngine(params: {
  city: string;
  trade: string;
  count?: number;
  customBusinesses?: string[];
}): Promise<{ mode: "gemini-live" | "instant-preview"; items: OutreachItem[] }> {
  const city = params.city.trim() || "Albuquerque";
  const trade = params.trade.trim() || "Roofing";
  const count = Math.min(10, Math.max(1, params.count || 4));
  const names =
    params.customBusinesses && params.customBusinesses.length > 0
      ? params.customBusinesses
      : [
          `${city} Premier ${trade}`,
          `Mesa Valley ${trade} LLC`,
          `Desert Peak ${trade} & Repair`,
          `Rio Grande ${trade} Pros`,
        ].slice(0, count);

  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) {
    const items: OutreachItem[] = names.map((biz, idx) => {
      const isSiteOffer = idx % 2 === 0;
      const offer = isSiteOffer
        ? "High Desert Trade Sites ($950)"
        : "StarPulse Reviews ($29/mo)";
      const url = isSiteOffer ? CONTRACTOR_URL : STARPULSE_URL;
      return {
        businessName: biz,
        trade,
        city,
        recommendedOffer: offer,
        offerUrl: url,
        smsMessage: isSiteOffer
          ? `Hey ${biz} team — I built a quick mobile preview site + instant quote calculator for your ${city} ${trade.toLowerCase()} business. Mind if I text you the link? Zero cost to look: ${url}`
          : `Hey ${biz} — noticed you guys do great ${trade.toLowerCase()} work in ${city} but have fewer Google reviews than competitors in the Top 3. We built a $29/mo 1-tap review link & crew QR card (replaces Podium's $399/mo). Want a free QR card for your crew? ${url}`,
        emailSubject: isSiteOffer
          ? `Quick mobile preview for ${biz} (${city})`
          : `Free Google Review QR card for ${biz}`,
        emailBody: isSiteOffer
          ? `Hi ${biz} team,\n\nI was looking at ${trade.toLowerCase()} companies in ${city} and noticed your site is missing an instant ballpark quote calculator and 1-tap mobile call bar.\n\nWe launch custom contractor sites in 24 hours ($950) — and you can also bolt on AI voice receptionists or review boosters standalone.\n\nTake a look at live demos here: ${url}\n\nWant me to build a free custom preview for ${biz} today?\n\nBest,\nJames`
          : `Hi ${biz} team,\n\nHomeowners in ${city} pick the ${trade.toLowerCase()} company in the Google Maps Top 3 with the freshest 5-star reviews.\n\nWe built StarPulse ($29/mo flat, zero contracts — 92% cheaper than Podium) with 1-tap review links, printable crew QR cards, and AI Google review replies.\n\nGenerate your free QR card in 10 seconds here: ${url}/tools/google-review-link-generator\n\nBest,\nJames`,
        followUpSms: `Quick bump on this — still happy to send over a free ${
          isSiteOffer ? "custom site preview" : "printable Google Review QR card"
        } for ${biz} whenever you have 30 seconds!`,
      };
    });
    return { mode: "instant-preview", items };
  }

  const ai = new GoogleGenAI({ apiKey });
  const prompt = `You are a high-converting B2B outreach copywriter for local service businesses.
Generate personalized cold SMS, cold email, and follow-up SMS messages for these ${trade} businesses in ${city}: ${names.join(", ")}.
Alternate offers between:
1. "High Desert Trade Sites ($950)" (${CONTRACTOR_URL}) — 24-hour mobile contractor sites + instant quote calculator + AI upgrades.
2. "StarPulse Reviews ($29/mo)" (${STARPULSE_URL}) — $29/mo Google review link, crew QR cards & AI review replies (undercuts Podium's $399/mo).

Keep SMS under 260 characters, casual, human, zero spammy hype. Return strict JSON: { "items": [...] }`;

  const response = await ai.models.generateContent({
    model: "gemini-2.5-flash",
    contents: prompt,
    config: {
      responseMimeType: "application/json",
      responseSchema: {
        type: Type.OBJECT,
        properties: {
          items: {
            type: Type.ARRAY,
            items: {
              type: Type.OBJECT,
              properties: {
                businessName: { type: Type.STRING },
                trade: { type: Type.STRING },
                city: { type: Type.STRING },
                recommendedOffer: { type: Type.STRING },
                offerUrl: { type: Type.STRING },
                smsMessage: { type: Type.STRING },
                emailSubject: { type: Type.STRING },
                emailBody: { type: Type.STRING },
                followUpSms: { type: Type.STRING },
              },
              required: [
                "businessName",
                "trade",
                "city",
                "recommendedOffer",
                "offerUrl",
                "smsMessage",
                "emailSubject",
                "emailBody",
                "followUpSms",
              ],
            },
          },
        },
        required: ["items"],
      },
    },
  });

  const parsed = JSON.parse(response.text || "{}") as { items: OutreachItem[] };
  return { mode: "gemini-live", items: parsed.items || [] };
}

export async function runVideoFactoryEngine(params: {
  niche: string;
  topic?: string;
  affiliateUrl?: string;
}): Promise<{ mode: "gemini-live" | "instant-preview"; packet: VideoPacket }> {
  const niche = params.niche.trim() || "AI Side Hustles & Local Business Tools";
  const topic =
    params.topic?.trim() ||
    "How local contractors are replacing $399/mo review software with a $29 AI tool";
  const ctaLink = params.affiliateUrl?.trim() || AFFILIATE_URL;

  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) {
    const packet: VideoPacket = {
      niche,
      title: `Stop Paying $399/mo For Google Reviews (Use This Instead)`,
      hook: "Local businesses are getting robbed paying $399 a month just to ask for Google reviews.",
      script: `Local businesses are getting robbed paying $399 a month just to ask for Google reviews. Here's the crazy part: 90% of companies using Podium or Birdeye only ever use ONE feature—sending a review link after a job. That's it. You don't need a 12-month contract for that. With a simple 1-tap review funnel, happy 5-star customers go straight to Google, while 1-to-3-star complaints go privately to the owner first. Plus, Gemini AI writes every Local SEO review reply in 3 seconds. Drop a printable QR card in your truck or at your front desk, and watch your Google Maps rank climb—for $29 a month. Grab the free QR generator linked in the pinned comment.`,
      scenes: [
        {
          timestamp: "00:00 - 00:04",
          visualPrompt: "Close-up of a frustrated small business owner staring at a $399 monthly invoice on a laptop, moody dark desk lighting, red highlight circling $399/mo",
          overlayText: "$399/MO FOR REVIEWS?!",
        },
        {
          timestamp: "00:04 - 00:14",
          visualPrompt: "Fast screen-recording style zoom of a smartphone receiving a 1-tap 5-star review link and tapping 5 glowing gold stars",
          overlayText: "ALL YOU ACTUALLY NEED",
        },
        {
          timestamp: "00:14 - 00:26",
          visualPrompt: "Clean motion graphic split: 4-5 stars arrow pointing to Google Maps #1 badge; 1-3 stars arrow pointing to private owner inbox shield",
          overlayText: "SMART 5-STAR ROUTING",
        },
        {
          timestamp: "00:26 - 00:36",
          visualPrompt: "Contractor handing a sleek laminated QR code card to a smiling homeowner on a sunny driveway",
          overlayText: "10-SECOND CREW QR CARD",
        },
        {
          timestamp: "00:36 - 00:45",
          visualPrompt: "Bold dark-mode pricing graphic crossing out $399/mo and revealing $29/mo with arrow pointing down to pinned comment",
          overlayText: "FREE QR TOOL IN COMMENTS ↓",
        },
      ],
      srt: `1
00:00:00,000 --> 00:00:04,000
Local businesses are getting robbed paying $399 a month just for Google reviews.

2
00:00:04,000 --> 00:00:14,000
90% of companies on Podium or Birdeye only ever use ONE feature: sending a review link.

3
00:00:14,000 --> 00:00:26,000
With a smart funnel, 5-star clients go straight to Google, and complaints go privately to you.

4
00:00:26,000 --> 00:00:36,000
Gemini AI writes every Local SEO reply in 3 seconds, and your crew gets a printable QR card.

5
00:00:36,000 --> 00:00:45,000
Try the free Google Review QR generator linked in the pinned comment.`,
      hashtags: [
        "#smallbusiness",
        "#localbusiness",
        "#contractors",
        "#googlereviews",
        "#localseo",
        "#aitools",
      ],
      pinnedCommentCta: `Try the 100% Free Google Review Link & Printable QR Generator here 👉 ${ctaLink}`,
    };
    return { mode: "instant-preview", packet };
  }

  const ai = new GoogleGenAI({ apiKey });
  const prompt = `Create a viral 45-second faceless YouTube Shorts / TikTok / Reels production packet.
Niche: ${niche}
Topic: ${topic}
Affiliate/Product Link for Pinned Comment: ${ctaLink}

Include:
- title (catchy, <65 chars)
- hook (first 3 seconds, pattern interrupt)
- script (110–130 spoken words, punchy short sentences)
- scenes (5 visual scenes with timestamp, detailed visualPrompt for AI video/stock, and short overlayText)
- srt (valid SRT subtitle text for the 45-second video)
- hashtags (6 high-reach tags)
- pinnedCommentCta (includes the link naturally)

Return strict JSON matching the schema.`;

  const response = await ai.models.generateContent({
    model: "gemini-2.5-flash",
    contents: prompt,
    config: {
      responseMimeType: "application/json",
      responseSchema: {
        type: Type.OBJECT,
        properties: {
          niche: { type: Type.STRING },
          title: { type: Type.STRING },
          hook: { type: Type.STRING },
          script: { type: Type.STRING },
          scenes: {
            type: Type.ARRAY,
            items: {
              type: Type.OBJECT,
              properties: {
                timestamp: { type: Type.STRING },
                visualPrompt: { type: Type.STRING },
                overlayText: { type: Type.STRING },
              },
              required: ["timestamp", "visualPrompt", "overlayText"],
            },
          },
          srt: { type: Type.STRING },
          hashtags: { type: Type.ARRAY, items: { type: Type.STRING } },
          pinnedCommentCta: { type: Type.STRING },
        },
        required: [
          "niche",
          "title",
          "hook",
          "script",
          "scenes",
          "srt",
          "hashtags",
          "pinnedCommentCta",
        ],
      },
    },
  });

  const packet = JSON.parse(response.text || "{}") as VideoPacket;
  return { mode: "gemini-live", packet };
}

export async function runSeoPublisherEngine(params: {
  keyword: string;
  city?: string;
  ctaUrl?: string;
}): Promise<{ mode: "gemini-live" | "instant-preview"; article: SeoArticle }> {
  const keyword = params.keyword.trim() || "Cost to Replace AC Unit in Albuquerque 2026";
  const city = params.city?.trim() || "Albuquerque";
  const ctaUrl = params.ctaUrl?.trim() || CONTRACTOR_URL;
  const slug = keyword
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/(^-|-$)/g, "");

  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) {
    const article: SeoArticle = {
      slug,
      title: `${keyword} — Complete Price Breakdown & Savings Guide`,
      metaDescription: `Planning ${keyword}? See real 2026 pricing, hidden contractor markups, local permit notes for ${city}, and how to get an instant ballpark quote.`,
      targetKeyword: keyword,
      markdown: `# ${keyword}: Real 2026 Cost Breakdown

If you're budgeting for **${keyword}**, quotes in **${city}** can swing by thousands of dollars depending on equipment tier, labor season, and contractor overhead.

## Typical Price Ranges in ${city} (2026)
- **Economy / Standard Tier:** $4,800 – $6,900
- **Mid-Range High-Efficiency:** $7,000 – $10,500
- **Premium / Full System Upgrade:** $11,000 – $15,500+

## 3 Ways Homeowners Overpay
1. **Not comparing itemized line items** — Always ask for equipment model numbers, permit fees, and warranty terms in writing.
2. **Waiting for peak summer/winter emergency pricing** — Off-season installs routinely save 10%–18%.
3. **Skipping utility & federal rebates** — High-efficiency upgrades frequently qualify for $600–$2,000+ in energy credits.

## Get an Instant Ballpark Quote
Want a fast local estimate or a high-converting contractor website/review system? Check out our live tools here: [Get Started](${ctaUrl}).`,
      faqs: [
        {
          q: `How much does ${keyword} usually take to complete?`,
          a: `Most residential projects in ${city} are completed in 1 to 3 days once permits and materials are staged.`,
        },
        {
          q: "How many contractor quotes should I get?",
          a: "Always compare at least 3 itemized quotes from licensed, insured local contractors with strong recent Google reviews.",
        },
      ],
    };
    return { mode: "instant-preview", article };
  }

  const ai = new GoogleGenAI({ apiKey });
  const prompt = `Write a high-converting, original, helpful SEO guide targeting the exact keyword: "${keyword}" (City/Region: ${city}).
Include realistic 2026 pricing tables/bullets, practical homeowner/buyer tips, a natural CTA linking to ${ctaUrl}, and 3 FAQs.
Return strict JSON: { "slug", "title", "metaDescription", "targetKeyword", "markdown", "faqs": [{ "q", "a" }] }`;

  const response = await ai.models.generateContent({
    model: "gemini-2.5-flash",
    contents: prompt,
    config: {
      responseMimeType: "application/json",
      responseSchema: {
        type: Type.OBJECT,
        properties: {
          slug: { type: Type.STRING },
          title: { type: Type.STRING },
          metaDescription: { type: Type.STRING },
          targetKeyword: { type: Type.STRING },
          markdown: { type: Type.STRING },
          faqs: {
            type: Type.ARRAY,
            items: {
              type: Type.OBJECT,
              properties: {
                q: { type: Type.STRING },
                a: { type: Type.STRING },
              },
              required: ["q", "a"],
            },
          },
        },
        required: ["slug", "title", "metaDescription", "targetKeyword", "markdown", "faqs"],
      },
    },
  });

  const article = JSON.parse(response.text || "{}") as SeoArticle;
  return { mode: "gemini-live", article };
}
