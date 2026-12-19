import httpx
from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware

app = FastAPI()

app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:5173"],
    allow_methods=["*"],
    allow_headers=["*"],
)

OPEN_LIBRARY_URL = "https://openlibrary.org/search.json"


@app.get("/search")
async def search_books(q: str):
    if not q.strip():
        return []

    params = {
        "q": q,
        "limit": 10,
        "fields": "key,title,author_name,first_publish_year,cover_i",
    }
    try:
        async with httpx.AsyncClient(timeout=10) as client:
            response = await client.get(OPEN_LIBRARY_URL, params=params)
            response.raise_for_status()
    except httpx.HTTPError:
        raise HTTPException(status_code=502, detail="Book search is unavailable right now")

    results = []
    for doc in response.json().get("docs", []):
        cover_id = doc.get("cover_i")
        results.append({
            "id": doc["key"],
            "title": doc.get("title", "Unknown title"),
            "author": ", ".join(doc.get("author_name", ["Unknown author"])),
            "year": doc.get("first_publish_year"),
            "cover_url": f"https://covers.openlibrary.org/b/id/{cover_id}-M.jpg" if cover_id else None,
        })
    return results