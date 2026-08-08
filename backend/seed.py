"""Seed the database with ~6 months of realistic synthetic GEO analytics data.

Populates 3 brands (1 primary + 2 competitors, same industry), 4 LLM engines,
~18 prompts across a handful of categories, and daily-cadence llm_responses
rows for each (prompt x engine) pair over the last 180 days.

Usage (inside the api container):
    python seed.py
"""

import asyncio
import random
from datetime import datetime, timedelta, timezone

from faker import Faker
from sqlalchemy import delete, select

from app.core.db import async_session_factory, engine
from app.models import Brand, LlmEngine, LlmResponse, Prompt

fake = Faker()
random.seed(42)

BRAND_NAMES = ["Northwind CRM", "Salesforce", "HubSpot"]
INDUSTRY = "CRM / Sales Software"
PRIMARY_BRAND = "Northwind CRM"  # the brand this dashboard is tracking

ENGINE_NAMES = ["GPT-4o", "Claude 3.5", "Perplexity", "Gemini"]

PROMPT_CATEGORIES = {
    "comparison": [
        "What is the best CRM for small business?",
        "Salesforce vs HubSpot vs Northwind CRM: which should I choose?",
        "What's the most affordable CRM with good automation features?",
        "Which CRM integrates best with email marketing tools?",
        "Compare the top CRM platforms for startups.",
    ],
    "recommendation": [
        "Recommend a CRM for a 20-person sales team.",
        "What CRM do you recommend for e-commerce businesses?",
        "Suggest a CRM with the best mobile app experience.",
        "What's a good CRM for freelancers and solo consultants?",
        "Recommend a CRM with strong customer support.",
    ],
    "feature-question": [
        "Does Northwind CRM support custom pipelines?",
        "What reporting features does HubSpot CRM offer?",
        "Can Salesforce integrate with Slack?",
        "Which CRMs offer AI-powered lead scoring?",
        "What CRM has the best API for developers?",
    ],
    "pricing": [
        "How much does Northwind CRM cost per user?",
        "What is the cheapest CRM with a free tier?",
        "Compare CRM pricing plans for growing teams.",
    ],
}

# Engines differ in how often they get queried and how likely they are to
# mention any given brand, to make the "mentions by engine" chart interesting.
ENGINE_PROFILES = {
    "GPT-4o": {"daily_queries": (2, 5), "mention_rate": 0.62},
    "Claude 3.5": {"daily_queries": (1, 4), "mention_rate": 0.55},
    "Perplexity": {"daily_queries": (2, 6), "mention_rate": 0.70},
    "Gemini": {"daily_queries": (1, 3), "mention_rate": 0.48},
}

DAYS_OF_HISTORY = 180


def make_snippet(brand_name: str, sentiment: float) -> str:
    if sentiment > 0.2:
        templates = [
            f"{brand_name} stands out for its ease of use and responsive support team, making it a favorite among growing teams.",
            f"Users consistently praise {brand_name} for its intuitive interface and fast onboarding process.",
            f"{brand_name} offers excellent value with strong automation features and reliable uptime.",
        ]
    elif sentiment < -0.2:
        templates = [
            f"{brand_name} has faced criticism for its steep learning curve and inconsistent customer support.",
            f"Some users report that {brand_name} pricing scales poorly for larger teams.",
            f"{brand_name} lacks a few key integrations that competitors offer out of the box.",
        ]
    else:
        templates = [
            f"{brand_name} is a solid, if unremarkable, choice for teams needing standard CRM functionality.",
            f"{brand_name} offers a comparable feature set to other mid-market CRMs.",
            f"{brand_name} may be worth considering depending on your team's specific workflow needs.",
        ]
    return random.choice(templates)


async def seed() -> None:
    async with async_session_factory() as session:
        # Idempotency: wipe existing rows so re-running seed.py is safe.
        await session.execute(delete(LlmResponse))
        await session.execute(delete(Prompt))
        await session.execute(delete(LlmEngine))
        await session.execute(delete(Brand))
        await session.commit()

        brands = [Brand(name=name, industry=INDUSTRY) for name in BRAND_NAMES]
        session.add_all(brands)

        engines = [LlmEngine(engine_name=name) for name in ENGINE_NAMES]
        session.add_all(engines)

        prompts: list[Prompt] = []
        for category, texts in PROMPT_CATEGORIES.items():
            for text in texts:
                prompts.append(Prompt(query_text=text, category=category))
        session.add_all(prompts)

        await session.flush()  # assign IDs without committing yet

        brand_by_name = {b.name: b for b in brands}
        target_brand = brand_by_name[PRIMARY_BRAND]
        competitor_names = [n for n in BRAND_NAMES if n != PRIMARY_BRAND]

        responses: list[LlmResponse] = []
        start_date = datetime.now(timezone.utc) - timedelta(days=DAYS_OF_HISTORY)

        for day_offset in range(DAYS_OF_HISTORY):
            day = start_date + timedelta(days=day_offset)
            for engine_obj in engines:
                profile = ENGINE_PROFILES[engine_obj.engine_name]
                n_queries = random.randint(*profile["daily_queries"])
                for _ in range(n_queries):
                    prompt = random.choice(prompts)
                    mentioned = random.random() < profile["mention_rate"]

                    if mentioned:
                        # Sentiment skews mildly positive overall (typical of
                        # an established SaaS brand), with some spread.
                        sentiment = max(-1.0, min(1.0, random.gauss(0.25, 0.4)))
                        position = random.randint(1, 400)
                    else:
                        sentiment = 0.0
                        position = 0

                    competitor_mentions = {
                        comp: random.random() < 0.5 for comp in competitor_names
                    }

                    snippet = (
                        make_snippet(PRIMARY_BRAND, sentiment)
                        if mentioned
                        else f"The response discussed CRM options without referencing {PRIMARY_BRAND} directly."
                    )

                    responses.append(
                        LlmResponse(
                            timestamp=day
                            + timedelta(
                                hours=random.randint(0, 23),
                                minutes=random.randint(0, 59),
                            ),
                            engine_id=engine_obj.id,
                            prompt_id=prompt.id,
                            target_brand_id=target_brand.id,
                            mentioned=mentioned,
                            sentiment_score=round(sentiment, 3),
                            position_in_text=position,
                            competitor_mentions=competitor_mentions,
                            raw_response_snippet=snippet,
                        )
                    )

        session.add_all(responses)
        await session.commit()

        print(
            f"Seeded {len(brands)} brands, {len(engines)} engines, "
            f"{len(prompts)} prompts, {len(responses)} llm_responses "
            f"across {DAYS_OF_HISTORY} days."
        )

    await engine.dispose()


if __name__ == "__main__":
    asyncio.run(seed())
