"""Check the optional entry page and the real Studio on the compiled app."""
import os
from pathlib import Path
from playwright.sync_api import sync_playwright, expect

URL = os.environ.get("STUDIO_URL", "http://127.0.0.1:8787").rstrip("/")
OUT = Path("entry-results")
OUT.mkdir(exist_ok=True)

with sync_playwright() as p:
    browser = p.chromium.launch()
    try:
        for width, height in [(1440, 900), (1024, 768), (390, 844), (320, 720)]:
            context = browser.new_context(viewport={"width": width, "height": height}, reduced_motion="reduce")
            page = context.new_page()
            errors = []
            page.on("pageerror", lambda error: errors.append(str(error)))
            response = page.goto(URL + "/welcome")
            assert response and response.ok
            expect(page.get_by_role("heading", level=1)).to_have_text("Make the next lesson work.")
            expect(page.get_by_text("Local demo · No account required.", exact=False)).to_be_visible()
            assert page.evaluate("document.documentElement.scrollWidth <= innerWidth + 1"), f"Overflow at {width}px"
            assert page.locator("input[type=password]").count() == 0
            page.screenshot(path=str(OUT / f"welcome-{width}.png"), full_page=True)
            page.reload()
            expect(page.get_by_role("heading", level=1)).to_contain_text("lesson")
            page.keyboard.press("Tab")
            expect(page.get_by_role("link", name="Skip to content")).to_be_focused()
            page.keyboard.press("Enter")
            expect(page.locator("#entry-main")).to_be_focused()
            primary = page.get_by_role("link", name="Open local Studio", exact=True)
            primary.focus()
            page.keyboard.press("Enter")
            expect(page).to_have_url(URL + "/")
            expect(page.get_by_role("heading", level=1)).to_contain_text("How sensors")
            expect(page.locator(".ai-mode")).to_contain_text("Demo mode")
            assert page.request.get(URL + "/api/health").json() == {"mode": "demo"}
            assert page.request.get(URL + "/api/ai/status").json() == {"mode": "demo", "status": "not-configured"}
            page.go_back()
            expect(page.get_by_role("heading", level=1)).to_contain_text("lesson")
            assert not errors, errors
            print(f"PASS entry, keyboard, Studio, reload/back and API checks at {width}px", flush=True)
            context.close()
    finally:
        browser.close()
