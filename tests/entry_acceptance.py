"""Check the optional entry page and the real Studio on the compiled app."""
import os
import json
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
            response = page.goto(URL + "/")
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
            expect(page).to_have_url(URL + "/studio")
            expect(page.get_by_role("heading", level=1)).to_contain_text("How sensors")
            expect(page.locator(".product-name")).to_have_text("FIELD STUDIO")
            if width < 1100:
                page.get_by_role("button", name="Drafts", exact=True).click()
            expect(page.locator(".ai-mode")).to_contain_text("Demo mode")
            if width < 1100:
                page.get_by_role("button", name="Close AI panel").click()
            assert page.request.get(URL + "/api/health").json() == {"mode": "demo"}
            assert page.request.get(URL + "/api/ai/status").json() == {"mode": "demo", "status": "not-configured"}
            page.go_back()
            expect(page.get_by_role("heading", level=1)).to_contain_text("lesson")
            page.get_by_role("link", name="Browse workspace", exact=True).click()
            expect(page.get_by_role("heading", level=1)).to_have_text("Your workspace.")
            expect(page.get_by_role("heading", name="Lecture index")).to_be_visible()
            assert page.evaluate("document.documentElement.scrollWidth <= innerWidth + 1"), f"Dashboard overflow at {width}px"
            expect(page.locator(".workspace-lecture-list li")).to_have_count(2)
            page.screenshot(path=str(OUT / f"workspace-{width}.png"), full_page=True)
            page.get_by_role("searchbox", name="Search lectures").fill("motors")
            expect(page.locator(".workspace-lecture-list li")).to_have_count(1)
            page.get_by_label("Grade", exact=True).select_option("grade-8")
            expect(page.get_by_text("No matching lectures.")).to_be_visible()
            page.get_by_role("button", name="Clear filters").click()
            expect(page.locator(".workspace-lecture-list li")).to_have_count(2)
            motor_link = page.locator(".workspace-lecture-list a").filter(has_text="Motors, motion")
            motor_link.focus()
            page.keyboard.press("Enter")
            expect(page.get_by_role("heading", level=1)).to_have_text("Motors, motion & the first robot")
            expect(page.get_by_role("button", name="Workspace dashboard")).to_be_enabled()
            page.get_by_role("button", name="Workspace dashboard").click()
            expect(page.get_by_role("heading", level=1)).to_have_text("Your workspace.")
            assert not errors, errors
            print(f"PASS entry, workspace, filters, exact lecture link and return navigation at {width}px", flush=True)
            print(f"PASS entry, keyboard, Studio, reload/back and API checks at {width}px", flush=True)
            context.close()
        context = browser.new_context(viewport={"width": 1440, "height": 900}, accept_downloads=True)
        page = context.new_page()
        page.goto(URL + "/workspace")
        page.locator(".workspace-lecture-list a").filter(has_text="Motors, motion").click()
        prompt = page.get_by_label("Draft instructions")
        prompt.fill("Unsent acceptance prompt")
        expect(page.get_by_role("button", name="Workspace dashboard")).to_be_disabled()
        prompt.fill("")
        expect(page.get_by_role("button", name="Workspace dashboard")).to_be_enabled()
        # The original editor writes updatedAt when content changes. Observe a real edit and saved state.
        text = page.get_by_label("Lecture text").first
        text.fill("Dashboard acceptance: locally edited lesson.")
        expect(page.locator(".save-indicator")).to_have_class("save-indicator saved")
        page.get_by_role("button", name="Workspace dashboard").click()
        expect(page.locator(".workspace-lecture-list li").first).to_contain_text("Motors, motion")
        before = page.evaluate("localStorage.getItem('codnbots-workspace-v1')")
        with page.expect_download() as event:
            page.get_by_role("button", name="Download workspace backup").click()
        backup = json.loads(Path(event.value.path()).read_text())
        assert event.value.suggested_filename == "codnbots-workspace-backup.json"
        assert backup["format"] == "codnbots-workspace-backup" and backup["schemaVersion"] == "1.0"
        assert backup["source"] == "browser-local" and backup["workspace"] == json.loads(before)
        assert page.evaluate("localStorage.getItem('codnbots-workspace-v1')") == before
        file_input = page.get_by_label("Choose backup file")
        file_input.set_input_files({"name": "backup.json", "mimeType": "application/json", "buffer": json.dumps(backup).encode()})
        preview = page.get_by_label("Backup preview")
        expect(preview).to_be_visible()
        expect(preview).to_contain_text("Backup structure readable")
        expect(preview).to_contain_text("2 lecture IDs overlap")
        assert page.evaluate("localStorage.getItem('codnbots-workspace-v1')") == before
        page.screenshot(path=str(OUT / "backup-preview-desktop.png"), full_page=True)
        page.set_viewport_size({"width": 320, "height": 720})
        assert page.evaluate("document.documentElement.scrollWidth <= innerWidth + 1"), "Backup preview overflow at 320px"
        page.screenshot(path=str(OUT / "backup-preview-mobile.png"), full_page=True)
        page.set_viewport_size({"width": 1440, "height": 900})
        page.get_by_role("button", name="Clear preview").click()
        expect(preview).to_have_count(0)
        backup["schemaVersion"] = "2.0"
        file_input.set_input_files({"name": "future.json", "mimeType": "application/json", "buffer": json.dumps(backup).encode()})
        expect(page.get_by_role("alert")).to_contain_text("version is not supported")
        expect(preview).to_have_count(0)
        assert page.evaluate("localStorage.getItem('codnbots-workspace-v1')") == before
        print("PASS read-only backup inspection, overlap, mobile layout, clear and unsupported version rejection", flush=True)
        page.locator(".workspace-lecture-list a").first.click()
        expect(page.get_by_label("Lecture text").first).to_have_value("Dashboard acceptance: locally edited lesson.")
        page.goto(URL + "/studio?grade=grade-8&subject=robotics&lecture=missing")
        expect(page.get_by_text("That lecture is no longer available.", exact=False)).to_be_visible()
        expect(page.get_by_role("heading", level=1)).to_contain_text("How sensors")
        print("PASS actual saved edit, recent ordering, reopen and stale-link fallback", flush=True)
        context.close()

        context = browser.new_context(accept_downloads=True)
        page = context.new_page()
        page.goto(URL + "/workspace")
        empty = '{"grades":[],"mediaAssets":[]}'
        page.evaluate("(value) => localStorage.setItem('codnbots-workspace-v1', value)", empty)
        page.reload()
        expect(page.get_by_text("No lectures yet.")).to_be_visible()
        malformed = '{"grades":[null],"mediaAssets":[]}'
        page.evaluate("(value) => localStorage.setItem('codnbots-workspace-v1', value)", malformed)
        page.reload()
        expect(page.get_by_role("alert")).to_contain_text("Workspace unavailable.")
        assert page.locator(".workspace-lecture-list a").count() == 0
        with page.expect_download() as event:
            page.get_by_role("button", name="Download raw saved data").click()
        assert event.value.suggested_filename == "codnbots-workspace-unreadable.txt"
        assert Path(event.value.path()).read_text() == malformed
        assert page.evaluate("localStorage.getItem('codnbots-workspace-v1')") == malformed
        print("PASS empty and malformed storage, exact raw backup without dashboard writes", flush=True)
        context.close()
        context = browser.new_context(viewport={"width": 1440, "height": 900}, reduced_motion="reduce")
        page = context.new_page()
        page.goto(URL + "/")
        page.get_by_role("link", name="Try block coding").click()
        expect(page.get_by_role("heading", level=1)).to_have_text("Make it move.")
        expect(page.get_by_role("img", name="Robot at column 3, row 5, heading north")).to_be_visible()
        page.get_by_role("button", name="Step", exact=True).click()
        expect(page.get_by_role("status")).to_contain_text("Repeat 4 times.")
        page.get_by_role("button", name="Step", exact=True).click()
        expect(page.get_by_role("img", name="Robot at column 3, row 4, heading north")).to_be_visible()
        page.get_by_role("button", name="Run", exact=True).click()
        expect(page.get_by_role("status")).to_contain_text("Complete", timeout=12000)
        expect(page.get_by_role("img", name="Robot at column 3, row 5, heading north")).to_be_visible()
        page.get_by_role("button", name="Remove block 4").click()
        page.get_by_role("button", name="Run", exact=True).click()
        expect(page.get_by_role("alert")).to_contain_text("close every Repeat")
        page.get_by_role("button", name="Load square example").click()
        page.screenshot(path=str(OUT / "block-lab-desktop.png"), full_page=True)
        page.set_viewport_size({"width": 390, "height": 844})
        assert page.evaluate("document.documentElement.scrollWidth <= innerWidth + 1"), "Block Lab overflow"
        page.screenshot(path=str(OUT / "block-lab-mobile.png"), full_page=True)
        print("PASS executable Block Lab, step/run, invalid group and mobile layout", flush=True)
        context.close()
        context = browser.new_context(viewport={"width": 1440, "height": 900}, accept_downloads=True)
        page = context.new_page()
        page.goto(URL + "/block-lab")
        page.get_by_label("Value for block 1").fill("3")
        expect(page.get_by_text("Unsaved changes", exact=True)).to_be_visible()
        page.get_by_role("button", name="Save program locally").click()
        expect(page.get_by_text("Program saved in this browser.")).to_be_visible()
        saved = page.evaluate("localStorage.getItem('codnbots-grid-program-v1')")
        assert json.loads(saved)["blocks"][0]["amount"] == 3
        page.reload()
        expect(page.get_by_label("Value for block 1")).to_have_value("3")
        with page.expect_download() as event:
            page.get_by_role("button", name="Download program JSON").click()
        assert json.loads(Path(event.value.path()).read_text()) == json.loads(saved)
        file = json.loads(saved)
        file["blocks"] = [{"id":"test-move","kind":"move","amount":2}]
        upload = page.get_by_label("Open program JSON")
        upload.set_input_files({"name":"program.json","mimeType":"application/json","buffer":json.dumps(file).encode()})
        expect(page.get_by_label("Program import preview")).to_be_visible()
        expect(page.get_by_label("Value for block 1")).to_have_value("3")
        page.get_by_role("button", name="Cancel import").click()
        expect(page.locator(".lab-stack li")).to_have_count(4)
        upload.set_input_files({"name":"program.json","mimeType":"application/json","buffer":json.dumps(file).encode()})
        page.get_by_role("button", name="Open in editor").click()
        expect(page.locator(".lab-stack li")).to_have_count(1)
        expect(page.get_by_label("Value for block 1")).to_have_value("2")
        assert page.evaluate("localStorage.getItem('codnbots-grid-program-v1')") == saved
        upload.set_input_files({"name":"broken.json","mimeType":"application/json","buffer":b"not json"})
        expect(page.get_by_role("alert")).to_contain_text("Invalid program JSON")
        expect(page.locator(".lab-stack li")).to_have_count(1)
        page.get_by_role("button", name="Save program locally").click()
        page.reload()
        expect(page.locator(".lab-stack li")).to_have_count(1)
        page.get_by_role("button", name="Run", exact=True).click()
        expect(page.get_by_role("status")).to_contain_text("Complete")
        expect(page.get_by_role("img", name="Robot at column 3, row 3, heading north")).to_be_visible()
        page.set_viewport_size({"width":390,"height":844})
        assert page.evaluate("document.documentElement.scrollWidth <= innerWidth + 1"), "Program files mobile overflow"
        page.screenshot(path=str(OUT / "block-lab-files.png"), full_page=True)
        print("PASS explicit local program save, reload, download, import confirmation, invalid file rejection and execution", flush=True)
        page.evaluate("localStorage.setItem('codnbots-grid-program-v1','broken original')")
        page.reload()
        expect(page.get_by_role("button", name="Save program locally")).to_be_disabled()
        with page.expect_download() as event:
            page.get_by_role("button", name="Download original saved text").click()
        assert Path(event.value.path()).read_text() == "broken original"
        assert page.evaluate("localStorage.getItem('codnbots-grid-program-v1')") == "broken original"
        print("PASS unreadable local program recovery without overwriting", flush=True)
        context.close()
        context = browser.new_context(viewport={"width":1440,"height":900}, accept_downloads=True)
        page = context.new_page()
        page.goto(URL + "/studio")
        page.get_by_label("Jump to section").select_option(index=1)
        section = page.locator(".lecture-section.selected-section")
        count = section.locator(".media-image-wrap img").count()
        section.get_by_role("button", name="Visual", exact=True).click()
        page.get_by_role("button", name="Saved Block Lab program").click()
        expect(page.get_by_role("alert")).to_contain_text("No saved Block Lab program")
        page.get_by_role("button", name="Close asset library").click()
        page.goto(URL + "/block-lab")
        page.get_by_label("Value for block 1").fill("3")
        page.get_by_role("button", name="Save program locally").click()
        expect(page.get_by_text("Program saved in this browser.")).to_be_visible()
        program = page.evaluate("localStorage.getItem('codnbots-grid-program-v1')")
        page.goto(URL + "/studio")
        page.get_by_label("Jump to section").select_option(index=1)
        section.get_by_role("button", name="Visual", exact=True).click()
        page.get_by_role("button", name="Saved Block Lab program").click()
        preview = page.get_by_label("Block Lab snapshot preview")
        expect(preview).to_be_visible()
        expect(preview.locator("img")).to_have_attribute("alt", __import__("re").compile(r"cell \(4, 5\), facing west"))
        page.screenshot(path=str(OUT / "saved-program-snapshot.png"), full_page=True)
        preview.get_by_role("button", name="Insert program snapshot").click()
        expect(page.get_by_role("dialog")).to_have_count(0)
        expect(section.locator(".media-image-wrap img")).to_have_count(count+1)
        expect(section.get_by_label("Image caption").last).to_have_value(__import__("re").compile("Block Lab snapshot"))
        expect(page.locator(".save-indicator")).to_have_class("save-indicator saved")
        with page.expect_download() as event:
            page.get_by_role("button", name="Export lecture").click()
        lecture = json.loads(Path(event.value.path()).read_text())["lecture"]
        block = lecture["sections"][1]["blocks"][-1]
        assert block["type"] == "snippet" and block["src"].startswith("data:image/jpeg") and "Block Lab snapshot" in block["caption"]
        assert page.evaluate("localStorage.getItem('codnbots-grid-program-v1')") == program
        page.reload()
        page.get_by_label("Jump to section").select_option(index=1)
        expect(section.locator(".media-image-wrap img")).to_have_count(count+1)
        print("PASS saved Block Lab program preview, section-specific snapshot insertion, JPEG export and persistence", flush=True)
        context.close()
        context = browser.new_context(viewport={"width": 1440, "height": 900}, reduced_motion="no-preference")
        page = context.new_page()
        page.goto(URL + "/")
        assert page.locator(".welcome-line>span").first.evaluate("(el) => getComputedStyle(el).animationName") == "entry-type"
        page.wait_for_timeout(1600)
        page.screenshot(path=str(OUT / "cinematic-landing.png"), full_page=True)
        print("PASS landing motion enabled when requested", flush=True)
        context.close()
    finally:
        browser.close()
