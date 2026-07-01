# PTG Homepage — Content & SEO Review
**Site:** `6a45239335af3e4e12941d45` (PTG_CCode) · **Page:** `6a45239335af3e4e12941d37` (Home)
**Reviewed:** 2026-07-01 · **Staging:** ptg-ccode.webflow.io

---

## Section 1 — Page-Level SEO Metadata

### 1.1 Title Tag
**Current:** `ProActive Technology | Managed IT Services in New York`

**Issues:**
- "New York" is generic. Long Island is PTG's primary differentiator and a real search geography — it should appear here or in the description.
- No secondary keyword (cybersecurity, MSP) alongside "Managed IT Services."

**Recommended:** `ProActive Technology | Managed IT & Cybersecurity — NYC & Long Island`

---

### 1.2 Meta Description
**Current:** `Discover comprehensive managed IT services and IT support tailored for your business. Optimize performance with ProActive Technology.`

**Issues:**
- "Optimize performance" is generic filler with no specificity.
- Does not mention geography, differentiators (20-year tenure, response time), or a CTA.
- 130 chars — has room to add value.

**Recommended:**
> `NYC and Long Island businesses trust ProActive Technology for managed IT, cybersecurity, and 24/7 helpdesk support. 15-minute response guarantee.`

---

### 1.3 Open Graph
| Field | Status | Current value |
|---|---|---|
| OG Title | ⚠️ inconsistent | `ProActive Technology \| Your Trusted Managed IT Services Provider` |
| OG Description | ⚠️ weak | `Building Relationships, Humanizing Technology. Explore our IT consulting and support services to enhance your business efficiency.` |
| OG Image | ❌ missing | `null` |

**Issues:**
- OG title and page title are different — creates confusion and inconsistent SERP/social appearance.
- OG description leads with the brand tagline (internal positioning language) rather than a value prop a stranger would click on.
- **No OG image is set.** Social shares will either use a random page image or show a blank preview — significant missed opportunity for brand impression.

**Action required:** Set an OG image (1200×630px). The hero or a clean brand lockup over the dark/city background works well.

---

### 1.4 Semantic Heading Structure
**Issue (critical):** No `h1`–`h4` tags are set on any element — all headings use CSS class names only (`heading_hero`, `heading_primary`, `heading_small`). Webflow defaults these to `<div>` or `<p>` unless heading level is explicitly set.

**What this means:** Googlebot sees no heading hierarchy — no `<h1>` for the page. This directly hurts keyword authority and crawl quality.

**Recommended heading map:**
| Copy | Tag |
|---|---|
| `Managed IT & Cybersecurity for NYC & Long Island` (hero) | `<h1>` |
| `Real results. Real relationships.` (stats) | `<h2>` |
| `Smarter IT that moves your business forward.` (services intro) | `<h2>` |
| `We specialize in the industries New York is built on` (slider) | `<h2>` |
| `Technology that empowers your business` (core services grid) | `<h2>` |
| `Power your business. Protect your future.` (CTA) | `<h2>` |
| `Your IT questions, answered fast` (FAQ) | `<h2>` |
| FAQ question text | `<h3>` (already class-named `accordion-css__item-h3` — confirm tag) |

---

## Section 2 — Hero & Image Sequence

### 2.1 Image Sequence Copy
```
'Leading you through the fray...'
'just like your IT provider should,'
'So you & your business are exactly where it needs to be 24/7.'
```

**Issues:**
- "The fray" is abstract. A visitor arriving from a search ad won't immediately connect this to IT services.
- Third line is grammatically awkward: "where it needs to be" — "it" has no clear antecedent.
- No keyword value in this sequence — it's pure brand tone, which is fine if the `<h1>` below it carries the SEO weight.

**Recommendation:** Keep the tone (it's distinctive) but fix the grammar on line 3:
> `So you & your business are always exactly where you need to be — 24/7.`

---

### 2.2 Hero Section
**Eyebrow:** `BUILDING RELATIONSHIPS · HUMANIZING TECHNOLOGY`
**Heading:** `Managed IT & Cybersecurity for NYC & Long Island`
**CTA 1:** `Get a Free IT Assessment`
**CTA 2:** `Or call us 516.876.8200`

**Assessment:** Solid. The heading is specific, geo-targeted, and service-named. The dual CTA (form + phone) covers two conversion preferences.

**Minor issue:** The eyebrow is brand positioning language, not a user benefit. Consider testing `NYC & Long Island's IT Partner Since 2005` or similar credibility signal instead.

---

## Section 3 — Social Proof / Logo Wall

### 3.1 Logo Wall CMS — BROKEN
**Current output:** `No items found.`

The CMS collection powering the logo wall is either empty or unpublished. This section is rendering a raw Webflow placeholder to live visitors.

**Action required:** Populate the CMS collection with client/partner logos, or hide the section until it's ready.

---

### 3.2 "Trusted by 2.5M+ professionals"
**Issue:** This claim reads like consumer SaaS copy (think Slack, Dropbox). PTG serves business clients — the relevant proof point is number of businesses, devices, or endpoints managed, not "professionals."

The stats section directly below has strong numbers (200K devices, 1,600+ tickets/month). The logo wall eyebrow should echo that register.

**Recommended alternative:** `Trusted by NYC and Long Island businesses` or pull in a real client count.

---

## Section 4 — Stats / Results

**Copy:**
```
200K        — Devices managed yearly
99.99%      — Guaranteed network uptime
1,600+      — Monthly Tickets Resolved in < 1 Hour
Real results. Real relationships.
Discover how our proactive IT support empowers businesses to thrive across NYC and Long Island.
```

**Assessment:** Strong section. The stats are specific and credible. "Real results. Real relationships." lands well as a bridge between data and brand.

**One issue:** "Monthly Tickets Resolved in < 1 Hour" — "in < 1 Hour" is a rendering concern. Confirm the `<` character renders correctly as a less-than sign on all browsers (not as a broken HTML entity). Consider `in under 1 hour` for safety.

---

## Section 5 — Services Overview

**Copy:**
```
Smarter IT that moves your business forward.
Fewer outages, faster answers, and security that keeps pace as you grow.
```

**Assessment:** Clean and benefit-led. "Fewer outages, faster answers" are concrete. Good.

---

## Section 6 — Industry Slider

**Eyebrow/headline:** `We specialize in the industries New York is built on`

**Industries listed:**
1. AEROSPACE / DEFENSE
2. HOSPITALITY
3. FAMILY OFFICES
4. CREATIVE / MARKETING / PR
5. ARCHITECTURE / ENGINEERING / CONSTRUCTION
6. HEALTHCARE

**Issues:**
- Six industries are shown in the slider, but the "Who we serve" section below says **"Three industries no other NY MSP leads with."** This is a direct contradiction on the same page.
- The slider count shows `01` to `04` — only four slides are visible/configured in the element dump. If six industries are named, all six need slides, or the copy needs to reflect the actual count.

**Action required:** Reconcile the messaging. Either:
- Update "Who we serve" eyebrow to `Six industries no other NY MSP leads with.` (or remove the count entirely), OR
- Reduce the slider to the three primary verticals and align both sections

---

## Section 7 — "Who We Serve" Service Cards

**Eyebrow:** `Who we serve`
**Subheading:** `Three industries no other NY MSP leads with.`

*See Section 6 for the industry count conflict.*

**Card copy:**

| Service | Headline | Body | CTA |
|---|---|---|---|
| IT Support | Reliable helpdesk assistance | Get fast, expert support for your team—minimizing downtime and keeping your business running smoothly. | Details |
| Cybersecurity | Protect your business | Safeguard your data and operations with proactive security solutions tailored to your needs. | Learn more |
| IT Consulting | Strategic technology guidance | Benefit from expert advice and planning to align your IT with business goals and industry standards. | Discover |
| Cloud Services | Flexible cloud solutions | Enhance productivity and scalability with secure, managed cloud infrastructure and migration support. | Explore |

**Issues:**
1. **CTA inconsistency:** Four cards use four different link labels — "Details," "Learn more," "Discover," "Explore." This looks unpolished and creates cognitive friction. Pick one or make them descriptive: `IT Support →`, `Cybersecurity →`, etc.
2. **"Benefit from expert advice"** (IT Consulting card) — "Benefit from" is passive and weak. Prefer active: `Get expert advice and strategic planning to align your IT with business goals.`
3. **Section label "Who we serve"** doesn't match the card content — the cards describe *services*, not industries or client types. The slider above covers "who we serve." Consider renaming this section `What we do` or `Our services`.

---

## Section 8 — Core Services Grid

**Eyebrow:** `Our core services`
**Heading:** `Technology that empowers your business`

**Grid items:**
| Service | Body |
|---|---|
| Managed IT support | Proactive monitoring and expert support to ensure seamless operations and minimize disruptions. |
| IT consulting | Strategic technology planning to align IT with your business objectives and drive growth. |
| *(no heading)* | Advanced threat protection to secure your data and maintain regulatory compliance. |
| Cloud solutions | Scalable cloud platforms for secure, efficient, and flexible business operations. |
| Network management | Reliable network optimization to maximize uptime and performance. |
| Help desk support | Responsive troubleshooting and fast resolutions to keep your team productive. |

**Issues:**
1. **Missing heading for Cybersecurity row** — one grid item has body copy (`Advanced threat protection…`) but no `heading_small` element. This will render as a card with no title, which looks broken.
2. **Overlap with "Who we serve" cards** — this grid covers the same four services (IT support, consulting, cloud, help desk) plus two more. Having near-identical service lists in two sections dilutes both. Consider making one the summary and linking to dedicated service pages, or differentiating their angle (e.g., grid = what we do; cards = who it's for).
3. **CTA is just `Contact us`** — missed opportunity to link to a services overview page.

---

## Section 9 — Testimonials

**Quote 1:**
> "ProActive Technology delivers seamless support and keeps our operations running smoothly. Their expertise is invaluable."
> — *Alex Rivera, Chief Operations Officer, Sterling & Co.*

**Quote 2:**
> "With ProActive Technology, our IT is secure and efficient. Their team is always responsive and reliable."
> — *Morgan Ellis, Director of Technology, Beacon Partners*

**Issues:**
1. **Placeholder names and companies.** "Alex Rivera," "Morgan Ellis," "Sterling & Co.," and "Beacon Partners" do not appear to be real PTG clients. The testimonials read like AI-generated copy. If these are not real clients, they need to be replaced immediately — fake testimonials are an FTC compliance risk and destroy trust if a visitor searches for the companies.
2. **Generic language.** Both quotes use stock phrases ("seamless support," "always responsive and reliable"). Real client quotes are specific — they mention a problem solved, a team member, a measurable outcome.

**Action required:** Replace with verified real client testimonials. If real clients are reluctant to go on record publicly, use initials + company type (e.g., "Director of Operations, NYC hospitality group").

---

## Section 10 — CTA Section (Dark/Inverse)

**Copy:**
```
Power your business. Protect your future.
Managed IT for the NY metro, from a Long Island team that's been here twenty years.
[zero-width joiner character — blank line]
Start now
```

**Assessment:** The headline is strong. The subheading is the best-written line on the page — specific, local, credible, and human.

**Issues:**
1. **`‍` zero-width joiner** in the subheading block — there's an invisible spacer paragraph. It renders as a blank line and adds unnecessary DOM weight. Delete it.
2. **"Start now"** is vague for a CTA. What starts? Where does it go? Prefer `Get your free IT assessment` (consistent with hero CTA) or `Talk to our team`.

---

## Section 11 — Email Newsletter

**Copy:**
```
Stay Ahead in IT  [eyebrow]
Empower Your Business. Secure Your Future.  [heading]
Subscribe for expert IT insights and updates.  [subheading]
```

**Issues:**
1. **"Empower Your Business. Secure Your Future."** is the same value prop used (in different words) in the CTA section directly above this. Two adjacent sections with the same message feel repetitive.
2. **"Subscribe for expert IT insights and updates"** gives no reason to subscribe — no content preview, no frequency, no value statement. Prefer: `Monthly IT security tips, compliance updates, and industry news for NY businesses.`
3. The email input has `inputName: "Email 3"` — confirm this is connected to a CRM or email platform and not just orphaned.

---

## Section 12 — FAQ

**Eyebrow:** `FAQs  support` *(rendered from two split text nodes — likely renders with double space or broken styling)*
**Heading:** `Your IT questions, answered fast`
**Subheading:** `Get clear, expert answers to your most common IT support questions. Stay focused on your business with reliable solutions.`
**CTA:** `Get help`

**Q&A copy:**

**Q1:** What is the difference between Managed IT and Co-Managed IT?
> Fully Managed IT means PTG acts as your complete, outsourced IT department. Co-Managed IT is designed for companies that already have an internal IT Director or team, but need external support for 24/7 help desk triage, advanced cybersecurity tools, or high-level strategic consulting.

**Q2:** How fast does PTG respond to IT support tickets?
> We guarantee a 15-minute response time for critical issues. Because we utilize live triage and a sustainable shift model, our average phone response time is under 60 seconds.

**Q3:** Does PTG support businesses outside of New York City?
> Yes. While we are headquartered in New York and heavily serve Long Island and the five boroughs, our remote Endpoint Management and Cloud Solutions allow us to securely manage distributed workforces and branch offices nationally.

**Assessment:** FAQ content is excellent — specific, honest, and differentiated (the 60-second phone response is a strong claim). This section punches above its weight for SEO (FAQ schema can generate rich results).

**Issues:**
1. **Eyebrow rendering bug:** `FAQs  support` appears to be two separate text nodes. Fix by merging into a single text element. Current copy should read `FAQs & support` or simply `FAQs`.
2. **No FAQ schema markup.** These three Q&As are prime candidates for `FAQPage` structured data — Webflow supports schema markup injection at the page level. Adding it could generate FAQ rich results in Google Search.
3. **"Get help" CTA** — where does this go? If it links to a contact form, label it `Contact support`. If it links to a knowledge base, label it `Browse help articles`.

---

## Section 13 — Image Alt Text Audit

| Alt text | Issue |
|---|---|
| `Clutch Top Hospitality & Leisure IT Provider — New York City` | ✅ Good |
| `Google rating: 4.8 stars` | ✅ Good |
| `image of diverse team brainstorming (for an ai saas company)` | ❌ Placeholder — wrong industry, not a real client |
| `image of a secure database (for a legal tech)` | ❌ Placeholder — legal tech isn't a listed PTG vertical |
| `image of an individual providing support assistance for a productivity tools business` | ❌ Placeholder |
| `image of collaborative meeting` | ⚠️ Generic — describe what's happening and who |
| `[headshot] image of customer giving a testimonial (for a ai biotech company)` | ❌ Placeholder — doesn't match testimonial names or industries |
| `[headshot] image of customer (for a home inspector)` | ❌ Placeholder — home inspectors are not a PTG vertical |
| `image of an office collaboration scene (for a mobility and transportation)` | ❌ Placeholder |

**Seven of nine content images have placeholder or incorrect alt text.** This is both an accessibility failure and an SEO problem (alt text contributes to image indexing and keyword relevance signals).

**Action required:** Replace all placeholder alts with descriptive text reflecting the actual image content and PTG's real client industries.

---

## Priority Action Summary

### 🔴 Critical (do first)
1. Set semantic heading tags (`<h1>` on hero, `<h2>` on all section headings)
2. Add OG image (1200×630px)
3. Fix or hide the broken logo wall CMS collection
4. Replace placeholder/fake testimonials with real ones
5. Replace all placeholder image alt text

### 🟠 High (do this sprint)
6. Reconcile industry count: "Three industries" vs. six slider items (Section 6)
7. Fix eyebrow rendering bug: `FAQs  support` → `FAQs & support`
8. Remove `‍` zero-width joiner from CTA section subheading
9. Add FAQ schema markup (FAQPage structured data)
10. Add cybersecurity heading to the missing core services grid card

### 🟡 Medium (next sprint)
11. Update meta description to include geography and differentiator
12. Align OG title with page title
13. Standardize service card CTAs (currently: Details / Learn more / Discover / Explore)
14. Rewrite "Trusted by 2.5M+ professionals" to match B2B register
15. Fix `< 1 Hour` stat to `under 1 hour` to avoid HTML entity risk
16. Improve newsletter section value proposition
17. Clarify "Get help" and "Start now" CTA destinations

### 🟢 Low / Nice-to-have
18. Rewrite hero eyebrow from tagline to credibility signal
19. Fix image sequence line 3 grammar
20. Differentiate the two services sections (cards vs. grid) so they don't repeat
21. Audit email form connection to CRM/ESP
