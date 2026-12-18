# AI Growth acquisition

## Holiday campaign

Use `/ai-growth` for AI discovery prospects and `/services/ai-agents-automation` for teams with a clear workflow problem. The free visibility review samples buyer queries; Discover is the deeper $299 audit. The holiday Accelerator is $1,499 for 30 days through December 31, 2026 (IST), excluding media spend. Quote automation pilots separately around one workflow. Confirm delivery capacity and final commercial terms before promoting the offer.

Start with warm Web3 relationships, active AI infrastructure and B2B SaaS teams, then agency partners with relevant clients. Qualify for a live product, a specific buyer or workflow, and a reason to act now. Research a small batch using public product pages, documentation, launch notes, and manually observed AI responses. Start with one channel per company. Review every claim and recipient, respect opt-outs, and record replies before considering a follow-up. Ask for approval before contacting anyone.

- First touch: one evidenced finding, why it matters for that buyer, and permission to share the brief.
- Discovery call: buyer, priority, access, budget, decision owner, next step.
- Proposal: scope, evidence deliverables, exclusions, fee, and acceptance criteria.
- Close: record money collected separately from the agreement value.

The landing page records the enquiry focus, page, and supplied UTM fields in the existing lead email. Use campaign URLs tagged with `utm_campaign=founding-client-holiday-2026`. Enter incoming enquiries into the local tracker, keeping email and contact details in the existing inbox.

## Local workflow

```sh
node scripts/growth.mjs lead .growth-data/lead.json
node scripts/growth.mjs pipeline
node scripts/growth.mjs audit .growth-data/prospect.json
node scripts/growth.mjs audit .growth-data/prospect.json your-installed-ollama-model
```

Lead input is a JSON object with `website`, `company`, `stage`, `source`, `offer`, and optional `nextAction` and `collectedUsd`. Use the full website URL. Stages are discovered, qualified, audited, contacted, replied, call, proposal, won, lost, and opted-out. The tracker deduplicates company domains. Log stages as they happen so cumulative counts reflect observed events. Review contacted-to-reply, calls-to-proposal, proposals-to-won, and collected revenue by source and offer weekly. Use a single operator for this file-based tracker.

Prospect input is a JSON object with `company`, `website`, `buyer`, `offer`, and an `evidence` array of objects with `url` and `observation`. Enter actual observations from public sources. Running without a model prints a review prompt for an approved AI workspace. A model argument uses an already running local Ollama instance and an installed model. Neither mode sends outreach. Model output must be checked against source material.

## ChainPot and GPU402 experiments

```sh
mkdir -p .growth-data
node scripts/growth.mjs experiment ChainPot > .growth-data/chainpot-baseline.json
node scripts/growth.mjs experiment GPU402 > .growth-data/gpu402-baseline.json
node scripts/growth.mjs compare .growth-data/chainpot-baseline.json .growth-data/chainpot-day-7.json
```

Each experiment has 12 fixed prompts across four surfaces and two fresh sessions for each combination. Save the raw response and cited URLs locally. Record the date, model or mode, region, and evidence path. Count a correct brand mention only for the intended product and an owned citation only when a primary product source was actually cited. Capture competitor names or an empty array. Record factual errors using the product documentation. Leave unrun or unavailable observations null. Freeze the prompts and capture the baseline before changing the product sites. Repeat at days 7, 14, and 30. Report the matched denominator and disclose excluded runs and changes in conditions.

Start ChainPot improvements with public availability, canonical naming, and clear savings mechanics. Start GPU402 with product identity, SDK setup, payment flow, and links to primary docs. Publish results only after evidence review. Follow [Google Search's generative AI optimization guidance](https://developers.google.com/search/docs/fundamentals/ai-optimization-guide) for crawlability and useful original content.

### Initial availability check

On December 18, 2026, a read-only HTTPS HEAD check from this workspace returned HTTP 200 for GPU402 and failed the TLS handshake for ChainPot. This is one network observation. Verify ChainPot's canonical domain and TLS from another network before attributing any discoverability issue to it. No AI answer baseline or improvement has been measured yet.
