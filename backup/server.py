"""
FastAPI backend server for book fetching using Open Library API
"""
from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import JSONResponse
import requests
import re
from typing import Optional, List, Dict
import time

app = FastAPI(title="Cozy Reading Corner API")

# Enable CORS
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Cache for book text
book_cache = {}

def clean_book_text(text: str) -> str:
    """Remove headers and footers from Project Gutenberg text"""
    if not text:
        return ""
    
    lines = text.split('\n')
    start_index = 0
    end_index = len(lines)
    
    # Find start
    start_patterns = [
        r'\*\*\* START',
        r'\*\*\*START',
        r'^CHAPTER',
        r'^Chapter',
    ]
    
    for i in range(min(200, len(lines))):
        line = lines[i].strip()
        if any(re.search(pattern, line, re.IGNORECASE) for pattern in start_patterns):
            start_index = i + 1
            break
    
    # Find end
    for i in range(len(lines) - 1, max(0, len(lines) - 100), -1):
        line = lines[i].strip()
        if '*** END' in line or 'End of Project' in line:
            end_index = i
            break
    
    content = '\n'.join(lines[start_index:end_index])
    return content.strip()

def split_into_pages(text: str, words_per_page: int = 350) -> List[str]:
    """Split text into pages, avoiding mid-sentence breaks"""
    if not text or len(text) < 100:
        return [text or 'No content available.']
    
    # Split by sentences first to avoid breaking mid-sentence
    sentences = re.split(r'([.!?]+\s+)', text)
    
    # Recombine sentences (split includes delimiters)
    combined_sentences = []
    for i in range(0, len(sentences) - 1, 2):
        if i + 1 < len(sentences):
            combined_sentences.append(sentences[i] + sentences[i + 1])
        else:
            combined_sentences.append(sentences[i])
    
    if not combined_sentences:
        combined_sentences = [text]
    
    pages = []
    current_page = ''
    chars_per_page = 2200  # Conservative character limit per page
    
    for sentence in combined_sentences:
        test_page = (current_page + ' ' + sentence.strip()).strip() if current_page else sentence.strip()
        
        if len(test_page) <= chars_per_page:
            current_page = test_page
        else:
            if current_page:
                pages.append(current_page)
            # If sentence is too long, split by words
            words = sentence.split()
            current_page = ''
            for word in words:
                test_text = (current_page + ' ' + word).strip() if current_page else word
                if len(test_text) <= chars_per_page:
                    current_page = test_text
                else:
                    if current_page:
                        pages.append(current_page)
                    current_page = word
    
    if current_page:
        pages.append(current_page)
    
    return pages if pages else [text[:chars_per_page]]

@app.get("/")
async def root():
    return {"message": "Cozy Reading Corner API", "status": "running"}

@app.get("/api/search")
async def search_books(q: str, limit: int = 20):
    """Search for books using Open Library API"""
    try:
        url = f"https://openlibrary.org/search.json?q={q}&limit={limit}&fields=key,title,author_name,first_publish_year,cover_i,ia,ia_collection,language"
        response = requests.get(url, timeout=10)
        response.raise_for_status()
        data = response.json()
        
        books = []
        for doc in data.get('docs', []):
            books.append({
                'id': doc.get('key', '').replace('/works/', ''),
                'title': doc.get('title', 'Unknown'),
                'author': ', '.join(doc.get('author_name', ['Unknown'])),
                'publishYear': doc.get('first_publish_year'),
                'coverId': doc.get('cover_i'),
                'iaId': doc.get('ia', [None])[0] if doc.get('ia') else None,
                'openLibraryKey': doc.get('key'),
                'description': f"Published in {doc.get('first_publish_year', 'unknown year')}"
            })
        
        return {"books": books, "total": data.get('numFound', 0)}
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Search failed: {str(e)}")

@app.get("/api/book/{book_id}")
async def get_book_details(book_id: str):
    """Get book details from Open Library"""
    try:
        url = f"https://openlibrary.org/works/{book_id}.json"
        response = requests.get(url, timeout=10)
        response.raise_for_status()
        return response.json()
    except Exception as e:
        raise HTTPException(status_code=404, detail=f"Book not found: {str(e)}")

@app.get("/api/book/{book_id}/text")
async def get_book_text(book_id: str, source: Optional[str] = None):
    """Fetch full book text"""
    cache_key = f"{book_id}_{source}"
    
    # Check cache
    if cache_key in book_cache:
        return {"text": book_cache[cache_key], "cached": True}
    
    try:
        # Try Project Gutenberg first if provided (faster and more reliable)
        if source and source.startswith('gutenberg:'):
            gutenberg_id = source.replace('gutenberg:', '')
            gutenberg_urls = [
                f"https://www.gutenberg.org/files/{gutenberg_id}/{gutenberg_id}-0.txt",
                f"https://www.gutenberg.org/cache/epub/{gutenberg_id}/pg{gutenberg_id}.txt"
            ]
            
            for url in gutenberg_urls:
                try:
                    response = requests.get(url, timeout=30)
                    if response.status_code == 200:
                        text = response.text
                        if len(text) > 1000:
                            cleaned = clean_book_text(text)
                            book_cache[cache_key] = cleaned
                            return {"text": cleaned, "cached": False, "source": "gutenberg"}
                except Exception as e:
                    print(f"Gutenberg URL failed {url}: {e}")
                    continue
        
        # Try to get book details from Open Library
        try:
            # Handle different ID formats: "123", "OL123W", "/works/OL123W"
            work_id = book_id.strip()
            
            # Normalize to /works/OL123W format
            if work_id.startswith('/works/'):
                work_id = work_id.replace('/works/', '')
            
            if work_id.startswith('OL'):
                # Already in OL123W format
                pass
            else:
                # Assume it's just the number, add OL prefix and W suffix
                work_id = f"OL{work_id}W"
            
            book_url = f"https://openlibrary.org/works/{work_id}.json"
            print(f"Fetching book from: {book_url}")
            book_response = requests.get(book_url, timeout=15)
            
            if book_response.ok:
                book_data = book_response.json()
                print(f"Got book data, title: {book_data.get('title', 'Unknown')}")
                
                # Try Internet Archive
                ia_ids = book_data.get('ia', [])
                if not ia_ids and book_data.get('ia_collection'):
                    # Try to extract from ia_collection
                    for collection in book_data.get('ia_collection', []):
                        if isinstance(collection, str):
                            ia_ids.append(collection)
                
                print(f"Found {len(ia_ids)} Internet Archive IDs")
                
                # Try each IA ID
                for ia_id in ia_ids[:5]:  # Try first 5 IA IDs
                    if not ia_id:
                        continue
                    
                    print(f"Trying Internet Archive ID: {ia_id}")
                    ia_urls = [
                        f"https://archive.org/download/{ia_id}/{ia_id}.txt",
                        f"https://archive.org/stream/{ia_id}/{ia_id}_djvu.txt",
                        f"https://archive.org/download/{ia_id}/{ia_id}_archive.txt"
                    ]
                    
                    for url in ia_urls:
                        try:
                            print(f"  Trying URL: {url}")
                            response = requests.get(url, timeout=30)
                            if response.status_code == 200:
                                text = response.text
                                print(f"  Got text, length: {len(text)}")
                                if len(text) > 1000:
                                    cleaned = clean_book_text(text)
                                    book_cache[cache_key] = cleaned
                                    print(f"  Success! Returning {len(cleaned)} characters")
                                    return {"text": cleaned, "cached": False, "source": "internet_archive"}
                        except Exception as e:
                            print(f"  URL failed: {e}")
                            continue
            else:
                print(f"Open Library request failed: {book_response.status_code}")
        except Exception as e:
            print(f"Open Library lookup failed: {e}")
            import traceback
            traceback.print_exc()
        
        raise HTTPException(status_code=404, detail="Book text not available from any source")
        
    except HTTPException:
        raise
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Failed to fetch book: {str(e)}")

@app.get("/api/book/{book_id}/pages")
async def get_book_pages(book_id: str, source: Optional[str] = None, words_per_page: int = 350):
    """Get book text split into pages"""
    try:
        text_response = await get_book_text(book_id, source)
        text = text_response.get('text', '')
        
        if not text or len(text) < 100:
            raise HTTPException(status_code=404, detail="No book text available")
        
        pages = split_into_pages(text, words_per_page)
        return {
            "pages": pages,
            "totalPages": len(pages),
            "source": text_response.get('source', 'unknown')
        }
    except HTTPException:
        raise
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Failed to process pages: {str(e)}")

if __name__ == "__main__":
    import uvicorn
    uvicorn.run(app, host="0.0.0.0", port=8000)

