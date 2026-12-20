"""Synthetic teacher journey against the real built Studio and demo API."""
import json
import os
from pathlib import Path
from playwright.sync_api import sync_playwright, expect

URL = os.environ.get("STUDIO_URL", "http://127.0.0.1:8787")
OUT = Path("browser-results")
OUT.mkdir(exist_ok=True)

def viewport_check(page, width):
    assert page.evaluate("document.documentElement.scrollWidth <= window.innerWidth + 1"), f"Horizontal overflow at {width}px"

with sync_playwright() as p:
    browser = p.chromium.launch()
    desktop = browser.new_context(viewport={"width": 1440, "height": 900}, accept_downloads=True)
    page = desktop.new_page()
    errors = []
    page.on("pageerror", lambda error: errors.append(str(error)))
    try:
        response = page.goto(URL + '/studio')
        assert response and response.ok
        expect(page.locator("h1")).to_contain_text("How sensors")
        expect(page.locator(".ai-mode")).to_contain_text("Demo mode")
        viewport_check(page, 1440)
        readiness = page.request.get(f"{URL}/api/ai/status")
        assert readiness.ok and readiness.json() == {"mode": "demo", "status": "not-configured"}
        page.screenshot(path=str(OUT / "desktop.png"))
        print("PASS desktop initial render and demo provider", flush=True)

        page.get_by_role("button", name="Add grade", exact=True).click()
        expect(page.get_by_role("dialog")).to_be_visible()
        page.get_by_label("Grade name").fill("Discard this grade")
        page.keyboard.press("Escape")
        expect(page.get_by_role("dialog")).to_have_count(0)
        page.get_by_role("button", name="Add grade", exact=True).click()
        expect(page.get_by_label("Grade name")).to_have_value("")
        page.get_by_label("Grade name").fill("Acceptance grade")
        page.get_by_role("dialog").get_by_role("button", name="Add grade", exact=True).click()
        page.locator(".empty-canvas").get_by_role("button", name="Add subject").click()
        page.get_by_label("Subject name").fill("Robotics acceptance")
        page.get_by_role("dialog").get_by_role("button", name="Add subject", exact=True).click()
        page.locator(".empty-canvas").get_by_role("button", name="Create lecture").click()
        page.get_by_label("Lecture topic").fill("Acceptance robot lesson")
        page.get_by_role("dialog").get_by_role("button", name="Create lecture", exact=True).click()
        expect(page.locator("h1")).to_have_text("Acceptance robot lesson")
        print("PASS creation hierarchy and Escape/reset", flush=True)

        page.get_by_label("Jump to section").select_option(index=2)
        selected = page.locator(".lecture-section.selected-section")
        expect(selected.locator(".section-title-input")).to_have_value("Build it together")
        page.get_by_role("button", name="Previous section", exact=True).click()
        expect(selected.locator(".section-title-input")).to_have_value("Let’s explore")
        page.get_by_role("button", name="Next section", exact=True).click()
        expect(selected.locator(".section-title-input")).to_have_value("Build it together")
        selected.get_by_role("button", name="Text", exact=True).click()
        selected.get_by_label("Lecture text").last.fill("Synthetic acceptance text")
        selected.get_by_role("button", name="Heading", exact=True).click()
        selected.get_by_label("Lecture heading").last.fill("Acceptance heading")
        selected.get_by_role("button", name="Subheading", exact=True).click()
        selected.get_by_label("Lecture subheading").last.fill("Test the sensor")
        selected.locator(".layout-blocks summary").click()
        selected.get_by_role("button", name="Divider", exact=True).click()
        expect(selected.locator(".divider-block")).to_have_count(1)
        print("PASS section navigation and block creation/editing", flush=True)

        selected.get_by_role("button", name="Visual", exact=True).click()
        expect(page.get_by_role("dialog")).to_be_visible()
        expect(page.locator(".asset-destination")).to_contain_text("Build it together")
        page.screenshot(path=str(OUT / "media-library.png"))
        page.locator(".plate-card").filter(has_text="Proximity sensing").click()
        expect(page.get_by_role("dialog")).to_have_count(0, timeout=10000)
        expect(selected.locator(".media-image-wrap img")).to_have_count(1)
        assert selected.locator(".media-image-wrap img").first.evaluate("(img) => img.complete && img.naturalWidth > 0")
        selected.get_by_label("Image caption").fill("Acceptance sensor caption")
        selected.get_by_role("button", name="Visual", exact=True).click()
        page.locator(".plate-card").filter(has_text="Differential drive").click()
        expect(page.get_by_role("dialog")).to_have_count(0, timeout=10000)
        expect(selected.locator(".media-image-wrap img")).to_have_count(2)
        selected.get_by_role("button", name="Visual", exact=True).click()
        page.get_by_label("Find a saved visual").fill("proximity")
        expect(page.locator(".asset-card")).to_have_count(1)
        page.locator(".asset-card").click()
        expect(page.get_by_role("dialog")).to_have_count(0)
        expect(selected.locator(".media-image-wrap img")).to_have_count(3)
        print("PASS original plates, rasterization, caption edit, search and reuse", flush=True)

        # Exercise the expanded library in a separate lecture section to preserve earlier assertions.
        page.get_by_label("Jump to section").select_option(index=0)
        selected.get_by_role("button", name="Visual", exact=True).click()
        expect(page.locator(".plate-card")).to_have_count(35)
        page.get_by_label("Category", exact=True).select_option("Actuators")
        expect(page.locator(".plate-card")).to_have_count(3)
        page.get_by_label("Search robotics diagrams").fill("servo")
        expect(page.locator(".plate-card")).to_have_count(1)
        page.get_by_label("Search robotics diagrams").fill("no such part")
        expect(page.locator(".plate-card")).to_have_count(0)
        expect(page.get_by_text("No matching robotics diagrams.", exact=False)).to_be_visible()
        page.get_by_label("Search robotics diagrams").fill("")
        page.get_by_label("Category", exact=True).select_option("All")
        page.screenshot(path=str(OUT / "component-reference.png"))
        expect(page.locator(".plate-card img")).to_have_count(35)
        for img in page.locator(".plate-card img").all():
            expect(img).to_be_visible()
            assert img.evaluate("(img) => img.complete && img.naturalWidth > 0")
        page.get_by_role("button", name="Close asset library").click()
        for number, title in enumerate(["Chassis and structural parts", "Gears and gear ratios", "Pulleys and belts", "DC motor", "Position servo", "Stepper motor", "LED and current-limiting resistor", "Microcontroller and input/output"], start=1):
            selected.get_by_role("button", name="Visual", exact=True).click()
            page.get_by_label("Search robotics diagrams").fill(title)
            expect(page.locator(".plate-card")).to_have_count(1)
            page.locator(".plate-card").click()
            expect(page.get_by_role("dialog")).to_have_count(0, timeout=10000)
            expect(selected.locator(".media-image-wrap img")).to_have_count(number)
            assert selected.locator(".media-image-wrap img").last.evaluate("(img) => img.complete && img.naturalWidth > 0")
        print("PASS existing component library filtering and eight mechanical/electronic insertions", flush=True)
        page.get_by_label("Jump to section").select_option(index=1)
        selected.get_by_role("button", name="Visual", exact=True).click()
        page.get_by_label("Category", exact=True).select_option("Sensors")
        expect(page.locator(".plate-card")).to_have_count(9)
        page.get_by_label("Search robotics diagrams").fill("gyroscope")
        expect(page.locator(".plate-card")).to_have_count(1)
        expect(page.locator(".plate-card")).to_contain_text("Inertial measurement unit")
        page.get_by_label("Search robotics diagrams").fill("")
        page.screenshot(path=str(OUT / "sensor-reference.png"))
        page.get_by_role("button", name="Close asset library").click()
        for number, title in enumerate(["Ultrasonic range sensor","Infrared reflectance sensor","Touch switch","Light and color sensing","Rotary encoder","Inertial measurement unit","Temperature sensor","Camera and vision"], start=1):
            selected.get_by_role("button", name="Visual", exact=True).click()
            page.get_by_label("Search robotics diagrams").fill(title)
            expect(page.locator(".plate-card")).to_have_count(1)
            page.locator(".plate-card").click()
            expect(page.get_by_role("dialog")).to_have_count(0, timeout=10000)
            expect(selected.locator(".media-image-wrap img")).to_have_count(number)
            assert selected.locator(".media-image-wrap img").last.evaluate("(img) => img.complete && img.naturalWidth > 0")
        page.get_by_label("Jump to section").select_option(index=2)
        print("PASS sensor category, alias search and all eight sensor diagram insertions", flush=True)

        page.get_by_label("Draft instructions").fill("Explain the purpose of a sensor in simple words.")
        page.get_by_role("button", name="Generate draft").click()
        expect(page.get_by_role("button", name="Insert into canvas")).to_be_visible(timeout=15000)
        expect(page.locator(".demo-caption").last).to_contain_text("Demo")
        original = page.locator(".chat-message.assistant .chat-bubble p").last.inner_text()
        assert "Explain the purpose of a sensor" in original
        edited = original + " " + "sensor " * 800 + "final teacher edit"
        page.get_by_role("button", name="Edit draft").click()
        page.get_by_role("textbox", name="Edit draft").fill("  " + edited + "  ")
        page.get_by_role("button", name="Refine", exact=True).click()
        with page.expect_request("**/api/generate") as revision:
            page.get_by_role("button", name="Generate draft").click()
        sent = revision.value.post_data_json
        assert sent["context"].endswith(edited) and sent["context"].count(edited) == 1
        assert len(sent["prompt"]) <= 4000 and original not in sent["prompt"]
        expect(page.get_by_role("button", name="Insert into canvas")).to_be_visible()
        print("PASS refinement includes the previous draft for teacher review", flush=True)
        before = selected.locator(".text-block-editor").count()
        page.get_by_role("button", name="Insert into canvas").click()
        expect(selected.locator(".text-block-editor")).to_have_count(before + 1)
        # Hold a second real demo API request while the teacher changes sections.
        pending = []
        def hold_generation(route):
            pending.append(route)
        page.route("**/api/generate", hold_generation)
        page.get_by_label("Draft instructions").fill("Describe a different sensor example.")
        with page.expect_request("**/api/generate"):
            page.get_by_role("button", name="Generate draft").click()
        page.get_by_label("Jump to section").select_option(index=1)
        assert len(pending) == 1
        pending[0].fulfill(response=pending[0].fetch())
        page.unroute("**/api/generate", hold_generation)
        expect(page.get_by_role("button", name="Insert into canvas")).to_be_disabled(timeout=15000)
        expect(page.locator(".draft-target-note")).to_contain_text("Build it together")
        page.get_by_label("Jump to section").select_option(index=2)
        expect(page.get_by_role("button", name="Insert into canvas")).to_be_enabled()
        page.get_by_role("button", name="Insert into canvas").click()
        print("PASS in-flight draft remains bound to its original section", flush=True)
        expect(page.locator(".save-indicator")).to_have_class("save-indicator saved")
        page.get_by_role("button", name="Export lecture").click()
        expect(page.get_by_role("dialog", name="Review before export")).to_be_visible()
        page.get_by_role("button", name="Back to canvas").click()
        page.get_by_role("button", name="Export lecture").click()
        with page.expect_download() as event:
            page.get_by_role("button", name="Export anyway").click()
        download = event.value
        exported = json.loads(Path(download.path()).read_text())
        assert exported["appearance"]["customizable"] is False
        new_plates = exported["lecture"]["sections"][0]["blocks"]
        assert sum(b["type"] == "image" and b.get("src", "").startswith("data:image/jpeg") for b in new_plates) == 8
        sensor_plates = exported["lecture"]["sections"][1]["blocks"]
        assert sum(b["type"] == "image" and b.get("src", "").startswith("data:image/jpeg") for b in sensor_plates) == 8
        blocks = exported["lecture"]["sections"][2]["blocks"]
        assert any(b.get("content") == "Synthetic acceptance text" for b in blocks)
        assert any(b["type"] == "subheading" and b["content"] == "Test the sensor" for b in blocks)
        assert any(b.get("caption") == "Acceptance sensor caption" for b in blocks)
        assert sum(b["type"] == "image" and b.get("src", "").startswith("data:image/jpeg") for b in blocks) == 3
        print("PASS demo draft insertion and exported embedded media", flush=True)

        page.reload()
        page.get_by_role("button", name="Acceptance grade").click()
        expect(page.locator("h1")).to_have_text("Acceptance robot lesson")
        page.get_by_label("Jump to section").select_option(index=2)
        selected = page.locator(".lecture-section.selected-section")
        expect(selected.get_by_label("Lecture heading").last).to_have_value("Acceptance heading")
        expect(selected.locator(".media-image-wrap img")).to_have_count(3)
        page.get_by_label("Jump to section").select_option(index=0)
        expect(selected.locator(".media-image-wrap img")).to_have_count(8)
        page.get_by_label("Jump to section").select_option(index=1)
        expect(selected.locator(".media-image-wrap img")).to_have_count(8)
        assert not errors, errors
        print("PASS reload/persistence; no uncaught page errors", flush=True)

        # Separate synthetic workspace avoids turning this test into an accidental browser storage quota test.
        electronics = browser.new_context(viewport={"width": 1440, "height": 900}, accept_downloads=True)
        try:
            tab = electronics.new_page()
            tab.on("pageerror", lambda error: errors.append(str(error)))
            tab.goto(URL + '/studio')
            tab.get_by_label("Jump to section").select_option(index=0)
            target = tab.locator(".lecture-section.selected-section")
            initial_images = target.locator(".media-image-wrap img").count()
            target.get_by_role("button", name="Visual", exact=True).click()
            tab.get_by_label("Category", exact=True).select_option("Electronics & control")
            expect(tab.locator(".plate-card")).to_have_count(10)
            tab.get_by_label("Search robotics diagrams").fill("MOSFET")
            expect(tab.locator(".plate-card")).to_have_count(1)
            expect(tab.locator(".plate-card")).to_contain_text("Transistor switching")
            tab.get_by_label("Search robotics diagrams").fill("")
            tab.screenshot(path=str(OUT / "electronics-reference.png"))
            tab.get_by_role("button", name="Close asset library").click()
            for number, title in enumerate(["Capacitor charge storage","Diode current direction","Transistor switching","Breadboard connection groups","H-bridge motor driver","Battery and voltage regulation","Series and parallel circuits","Pulse-width modulation"], start=1):
                target.get_by_role("button", name="Visual", exact=True).click()
                tab.get_by_label("Search robotics diagrams").fill(title)
                expect(tab.locator(".plate-card")).to_have_count(1)
                tab.locator(".plate-card").click()
                expect(tab.get_by_role("dialog")).to_have_count(0, timeout=10000)
                expect(target.locator(".media-image-wrap img")).to_have_count(initial_images + number)
                assert target.locator(".media-image-wrap img").last.evaluate("(img) => img.complete && img.naturalWidth > 0")
            expect(tab.locator(".save-indicator")).to_have_class("save-indicator saved")
            with tab.expect_download() as event:
                tab.get_by_role("button", name="Export lecture").click()
            exported_electronics = json.loads(Path(event.value.path()).read_text())
            exported_blocks = exported_electronics["lecture"]["sections"][0]["blocks"]
            assert all(block["type"] == "image" and block["src"].startswith("data:image/jpeg") and block["caption"] for block in exported_blocks[-8:])
            # Verify the actual persisted content before navigating, rather than
            # relying only on a transient save indicator.
            tab.wait_for_function("(n) => { const w=JSON.parse(localStorage.getItem('codnbots-workspace-v1')||'null'); return w?.grades[0]?.subjects[0]?.lectures.find(l=>l.id==='lecture-active')?.sections[0]?.blocks.filter(b=>b.type==='image').length===n }",arg=initial_images+8)
            tab.reload()
            tab.get_by_label("Jump to section").select_option(index=0)
            expect(target.locator(".media-image-wrap img")).to_have_count(initial_images + 8)
            assert not errors, errors
            print("PASS eight electronics diagrams, alias filter, JPEG export and reload", flush=True)
        finally:
            electronics.close()

        # Programming concept plates are ordinary embedded teaching images, not executable code.
        programming = browser.new_context(viewport={"width": 1440, "height": 900}, accept_downloads=True)
        try:
            tab = programming.new_page()
            tab.on("pageerror", lambda error: errors.append(str(error)))
            tab.goto(URL + '/studio')
            tab.get_by_label("Jump to section").select_option(index=0)
            target = tab.locator(".lecture-section.selected-section")
            initial_images = target.locator(".media-image-wrap img").count()
            target.get_by_role("button", name="Visual", exact=True).click()
            tab.get_by_label("Category", exact=True).select_option("Programming & autonomy")
            expect(tab.locator(".plate-card")).to_have_count(9)
            tab.get_by_label("Search robotics diagrams").fill("truth table")
            expect(tab.locator(".plate-card")).to_have_count(1)
            expect(tab.locator(".plate-card")).to_contain_text("Boolean operators and comparisons")
            tab.get_by_label("Search robotics diagrams").fill("")
            tab.screenshot(path=str(OUT / "programming-reference.png"))
            tab.get_by_role("button", name="Close asset library").click()
            for number, title in enumerate(["Events and command sequences","Counted and conditional loops","If and else decisions","Variables and arithmetic","Functions and reusable commands","Boolean operators and comparisons","Obstacle response algorithm","Debugging with a trace table","Lists and recorded readings"], start=1):
                target.get_by_role("button", name="Visual", exact=True).click()
                tab.get_by_label("Search robotics diagrams").fill(title)
                expect(tab.locator(".plate-card")).to_have_count(1)
                tab.locator(".plate-card").click()
                expect(tab.get_by_role("dialog")).to_have_count(0, timeout=10000)
                expect(target.locator(".media-image-wrap img")).to_have_count(initial_images + number)
                assert target.locator(".media-image-wrap img").last.evaluate("(img) => img.complete && img.naturalWidth > 0")
            expect(tab.locator(".save-indicator")).to_have_class("save-indicator saved")
            with tab.expect_download() as event:
                tab.get_by_role("button", name="Export lecture").click()
            exported_programming = json.loads(Path(event.value.path()).read_text())
            blocks = exported_programming["lecture"]["sections"][0]["blocks"]
            assert all(block["type"] == "image" and block["src"].startswith("data:image/jpeg") and block["caption"] for block in blocks[-9:])
            tab.reload()
            tab.get_by_label("Jump to section").select_option(index=0)
            expect(target.locator(".media-image-wrap img")).to_have_count(initial_images + 9)
            assert not errors, errors
            print("PASS nine programming diagrams, alias filter, JPEG export and reload", flush=True)
        finally:
            programming.close()

        for width, height in [(1024, 768), (390, 844)]:
            context = browser.new_context(viewport={"width": width, "height": height}, is_mobile=False)
            tab = context.new_page()
            tab.goto(URL + '/studio')
            expect(tab.locator("h1")).to_contain_text("How sensors")
            viewport_check(tab, width)
            tab.get_by_role("button", name="Drafts", exact=True).click()
            desk = tab.get_by_role("complementary", name="Drafting desk")
            expect(desk).to_be_visible()
            viewport_check(tab, width)
            if width == 390:
                assert desk.evaluate("(el) => getComputedStyle(el).position") == "static"
                assert tab.evaluate("document.querySelector('.assistant-panel').getBoundingClientRect().top >= document.querySelector('.main-workspace').getBoundingClientRect().bottom - 1")
                expect(desk).to_be_focused()
                tab.get_by_role("button",name="Return to lecture controls").click()
                expect(tab.get_by_role("button",name="Drafts",exact=True)).to_be_focused()
                # Pointer focus need not trigger :focus-visible; verify keyboard focus separately.
                tab.keyboard.press("Tab")
                tab.keyboard.press("Shift+Tab")
                expect(tab.get_by_role("button",name="Drafts",exact=True)).to_be_focused()
                assert tab.get_by_role("button",name="Drafts",exact=True).evaluate("(el) => el.matches(':focus-visible') && getComputedStyle(el).outlineStyle !== 'none'")
                tab.screenshot(path=str(OUT / "mobile-inline-drafting.png"),full_page=True)
            tab.get_by_role("button", name="Close AI panel").click()
            tab.get_by_label("Jump to section").select_option(index=1)
            expect(tab.locator(".selected-section .section-title-input")).to_have_value("Let’s explore")
            tab.screenshot(path=str(OUT / f"viewport-{width}.png"))
            print(f"PASS {width}px viewport, drafting toggle and section selection", flush=True)
            context.close()
    except Exception:
        page.screenshot(path=str(OUT / "failure.png"))
        raise
    finally:
        browser.close()
