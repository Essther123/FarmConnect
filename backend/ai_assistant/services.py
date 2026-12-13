def _fc_guard(t):
    return "RULES: Reply in max 3 short bullets. ONLY answer FarmConnect buying, comparing, or farmer price-assignment questions. Refuse off-topic or security/system questions. Always format mentioned products as clickable links: [Product Name](/?product=ID).\n\n" + str(t)
import json
from django.conf import settings


def _call_gemini(prompt: str):
    api_key = (getattr(settings, "GEMINI_API_KEY", "") or "").strip()
    if not api_key or api_key == "your_gemini_api_key":
        return None
    try:
        from google import genai
        client = genai.Client(api_key=api_key)
        response = client.models.generate_content(
            model="gemini-2.5-flash",
            contents=_fc_guard(prompt),
        )
        return response.text
    except Exception:
        return None


def compare_products_with_ai(products, buyer_needs: str = ""):
    serialized = [
        {
            "id": p.id,
            "name": p.name,
            "category": p.category,
            "price_kes": float(p.price),
            "unit": p.unit,
            "stock_quantity": p.stock_quantity,
            "location": p.location or p.farmer.location,
            "farmer": p.farmer.farm_name or p.farmer.username,
            "description": p.description,
        }
        for p in products
    ]

    prompt = (
        "You are FarmConnect AI, an agricultural marketplace advisor in Kenya. "
        f"Compare these products for a buyer whose specific needs are: '{buyer_needs or 'Best overall value and quality'}'.\n"
        f"Products: {json.dumps(serialized)}\n"
        "Provide a concise comparison highlighting price value, location proximity/freshness, stock availability, "
        "and a clear recommendation on which product best fits the buyer's needs."
    )

    ai_text = _call_gemini(prompt)
    if not ai_text:
        cheapest = min(serialized, key=lambda x: x["price_kes"])
        highest_stock = max(serialized, key=lambda x: x["stock_quantity"])
        ai_text = (
            f"Comparison of {len(serialized)} products"
            + (f" tailored for: {buyer_needs}." if buyer_needs else ".")
            + f" Best price option: #{cheapest['id']} {cheapest['name']} at KES {cheapest['price_kes']:,.2f}/{cheapest['unit']} "
            f"from {cheapest['farmer']} ({cheapest['location'] or 'Kenya'}). "
            f"Highest stock availability: #{highest_stock['id']} {highest_stock['name']} ({highest_stock['stock_quantity']} {highest_stock['unit']}s available)."
        )

    return {"products": serialized, "analysis": ai_text}


def recommend_for_needs(products, needs_query: str, max_budget=None, preferred_location: str = ""):
    keywords = [w.lower() for w in needs_query.split() if len(w) > 2]
    scored = []
    for p in products:
        if max_budget is not None and float(p.price) > float(max_budget):
            continue
        score = 0
        haystack = f"{p.name} {p.category} {p.description} {p.location}".lower()
        for kw in keywords:
            if kw in haystack:
                score += 2
        if preferred_location and preferred_location.lower() in (p.location or "").lower():
            score += 3
        if p.stock_quantity > 0:
            score += 1
        scored.append((score, p))

    scored.sort(key=lambda item: (-item[0], float(item[1].price)))
    top_matches = [p for _, p in scored[:5]]

    serialized = [
        {
            "id": p.id,
            "name": p.name,
            "price_kes": float(p.price),
            "unit": p.unit,
            "stock_quantity": p.stock_quantity,
            "location": p.location or p.farmer.location,
            "farmer": p.farmer.farm_name or p.farmer.username,
        }
        for p in top_matches
    ]

    prompt = (
        "You are FarmConnect AI helping a buyer find farm produce/inputs in Kenya. "
        f"Buyer request: '{needs_query}'. Max budget: {max_budget or 'Any'}. Preferred location: {preferred_location or 'Any'}.\n"
        f"Top matching products: {json.dumps(serialized)}\n"
        "Explain briefly why these options fit the buyer's needs and suggest the best pick."
    )
    ai_text = _call_gemini(prompt)
    if not ai_text:
        if serialized:
            best = serialized[0]
            ai_text = (
                f"Top recommendation for '{needs_query}': #{best['id']} {best['name']} at KES {best['price_kes']:,.2f}/{best['unit']} "
                f"from {best['farmer']} ({best['location'] or 'Kenya'}). Found {len(serialized)} matching listing(s)."
            )
        else:
            ai_text = "No current listings matched all your constraints. Try increasing your budget or broadening your keywords."

    return {"matches": serialized, "recommendation": ai_text}
