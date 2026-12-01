"""Browser acceptance suite. Requires Python Playwright and Chromium."""
import os
from pathlib import Path
import re
import shutil
import subprocess
from urllib.request import urlopen
from playwright.sync_api import expect, sync_playwright

server = subprocess.Popen(
    ["node", "serve.mjs", "--port", "0"], stdout=subprocess.PIPE, stderr=subprocess.PIPE, text=True
)
try:
    line = server.stdout.readline()
    base = re.search(r"http://127\.0\.0\.1:\d+", line).group(0)
    with urlopen(base, timeout=5) as response:
        assert response.status == 200
    with sync_playwright() as pw:
        chromium = os.environ.get("CHROMIUM_PATH") or shutil.which("chromium")
        browser = pw.chromium.launch(executable_path=chromium)
        context = browser.new_context(viewport={"width": 1440, "height": 1160}, reduced_motion="reduce")
        page = context.new_page()
        errors = []
        page.on("pageerror", lambda error: errors.append(str(error)))
        artifacts = os.environ.get("SCREENSHOTS")
        if artifacts:
            Path(artifacts).mkdir(parents=True, exist_ok=True)

        def save(name):
            if artifacts:
                page.evaluate("window.scrollTo(0, 0)")
                page.screenshot(path=str(Path(artifacts) / name), animations="disabled")

        def node(identifier):
            return page.locator(f'[data-node="{identifier}"]')

        def expand(identifier):
            item = node(identifier)
            item.focus()
            page.keyboard.press("Enter")
            expect(item).to_have_attribute("aria-expanded", "true")
            expect(item).to_be_focused()

        page.goto(base)
        expect(page.get_by_text("Your shortlist is empty")).to_be_visible()
        page.get_by_role("navigation").get_by_text("Explorer").click()
        expect(node("product:perfume")).to_have_count(1)
        expect(node("material:patchouli-oil")).to_have_count(0)
        expand("product:perfume")
        expect(node("product:soap")).to_have_count(0)
        expand("material:patchouli-oil")
        expect(node("product:soap")).to_have_count(1)
        expect(node("processed:patchouli-feedstock")).to_have_count(1)
        expect(node("part:patchouli-leaves")).to_have_count(0)
        expand("processed:patchouli-feedstock")
        expand("part:patchouli-leaves")
        expect(node("crop:patchouli")).to_have_count(1)
        expand("material:vetiver-oil")
        expect(node("processed:vetiver-feedstock")).to_have_count(1)
        expect(node("crop:patchouli")).to_have_count(1)
        expand("product:incense-sticks")
        expect(node("material:patchouli-oil")).to_have_count(1)
        expect(page.get_by_role("status")).to_contain_text("Root: Perfume")
        svg = page.locator("#graph")
        camera = svg.get_attribute("viewBox")
        page.get_by_role("button", name="Zoom in").click()
        assert svg.get_attribute("viewBox") != camera
        svg.focus()
        camera = svg.get_attribute("viewBox")
        page.keyboard.press("ArrowRight")
        assert svg.get_attribute("viewBox") != camera
        assert page.locator(".new-wave").evaluate("(element) => getComputedStyle(element).animationName") == "none"
        page.get_by_role("button", name="Fit", exact=True).click()
        node("material:patchouli-oil").locator(".node-circle").click()
        save("explorer-perfume.png")
        page.get_by_role("button", name="Collapse wave").click()
        expect(node("product:soap")).to_have_count(0)
        expect(node("processed:vetiver-feedstock")).to_have_count(1)
        page.get_by_role("button", name="Reset").click()
        expect(page.locator("[data-node]")).to_have_count(1)
        expand("product:perfume")
        page.get_by_role("button", name="Shortlist", exact=True).click()
        page.get_by_role("navigation").get_by_text("Agriculture", exact=True).click()
        page.get_by_label("Search").fill("bamboo")
        page.get_by_label("Entity type").select_option("crop")
        expect(page.get_by_role("status")).to_have_text("1 record")
        page.get_by_role("link", name="Bamboo", exact=True).click()
        page.get_by_role("button", name="Shortlist", exact=True).click()
        page.get_by_role("link", name="Open in explorer").click()
        expand("crop:bamboo")
        expand("species:bambusa-tulda")
        expand("part:tulda-culm")
        expand("processed:bamboo-sticks")
        expand("material:bamboo-sticks")
        expect(node("product:incense-sticks")).to_have_count(1)
        expect(page.get_by_role("status")).to_contain_text("Root: Bamboo")
        page.get_by_role("button", name="Fit", exact=True).click()
        save("explorer-bamboo.png")

        page.get_by_role("navigation").get_by_role("link", name="Home", exact=True).click()
        expect(page.locator("[data-shortlist-record]")).to_have_count(2)
        expect(page.get_by_text("No agricultural production plan", exact=False)).to_be_visible()
        expect(page.get_by_text("Minimum target acreage").locator("..")).to_contain_text("10 acres")
        plan = page.locator('[data-plan="crop:bamboo"]')
        for acreage, revenue in [(5, "₹6,00,000"), (8, "₹9,60,000"), (11, "₹13,20,000"), (15, "₹18,00,000"), (20, "₹24,00,000")]:
            plan.get_by_label("Plantation acreage").fill(str(acreage))
            expect(page.locator("#portfolio td", has_text=re.compile(re.escape(revenue))).first).to_be_attached()
        plan.get_by_label("Plantation acreage").fill("15")
        page.get_by_label("Available land").fill("18")
        page.get_by_label("Available land").press("Tab")
        expect(page.get_by_text("Unallocated land").locator("..")).to_contain_text("3 acres")
        page.reload()
        expect(plan.get_by_label("Plantation acreage")).to_have_value("15")
        expect(page.get_by_label("Available land")).to_have_value("18")
        save("investment-workspace.png")
        plan.get_by_text("Harvest and cost assumptions").click()
        plan.get_by_label("Maturity (production year)").fill("6")
        expect(plan).to_contain_text("No positive per-acre contribution in the target year.")
        plan.get_by_label("Target production year").fill("6")
        expect(plan.get_by_text("Minimum target acreage").locator("..")).to_contain_text("10 acres")
        plan.get_by_label("Target basis").select_option("net")
        plan.get_by_label("Operating cost (₹ / acre / year)").fill("")
        expect(plan).to_contain_text("Complete the cost assumptions")
        expect(page.locator("#portfolio")).to_contain_text("Portfolio totals are incomplete")
        page.locator('[data-shortlist-record="product:perfume"]').get_by_role("button", name="Remove from shortlist").click()
        page.reload()
        expect(page.locator("[data-shortlist-record]")).to_have_count(1)
        page.goto(base + "/records/species/bambusa-tulda.html")
        page.get_by_role("button", name="Shortlist", exact=True).click()
        page.get_by_role("navigation").get_by_role("link", name="Home", exact=True).click()
        expect(page.locator("#portfolio")).to_contain_text("Excluded overlapping plans")
        expect(page.get_by_text("Planned land").locator("..")).to_contain_text("15 acres")
        page.goto(base + "/records/material/patchouli-oil.html")
        expect(page.get_by_text("Trade and sourcing")).to_be_visible()
        expect(page.get_by_text("FY2025-26").first).to_be_visible()
        expect(page.get_by_role("link", name="Indonesia").first).to_be_visible()

        page.set_viewport_size({"width": 390, "height": 844})
        page.goto(base + "/explorer/index.html?root=crop%3Abamboo")
        expand("crop:bamboo")
        expect(page.get_by_role("status")).to_contain_text("Root: Bamboo")
        assert page.evaluate("document.documentElement.scrollWidth <= window.innerWidth")
        assert node("crop:bamboo").locator(".node-label").bounding_box()["height"] >= 12
        page.goto(base)
        assert page.evaluate("document.documentElement.scrollWidth <= window.innerWidth")
        expect(page.get_by_text("Portfolio cash flow")).to_be_visible()
        assert not errors, errors
        browser.close()
finally:
    server.terminate()
    server.wait(timeout=5)
print("Browser checks passed: graph navigation and cross-links, keyboard, reduced motion, mobile, records, shortlist persistence, scenarios, and portfolio.")
