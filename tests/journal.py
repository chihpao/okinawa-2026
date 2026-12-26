"""Run against npm run preview. Only the local Vite server receives network requests."""
import json
import os
import shutil
from pathlib import Path

from playwright.sync_api import expect, sync_playwright

ROOT = Path(__file__).resolve().parents[1]
URL = "http://127.0.0.1:4173/"
TRIP = json.loads((ROOT / "data.json").read_text(encoding="utf8"))
PHOTOS = [
    {"url": "./journal/day1.webp", "caption": "測試一", "dayIndex": 0, "ts": 1},
    {"url": "./journal/day2.webp", "caption": "測試二", "dayIndex": 1, "ts": 2},
]


def check(browser, width, height):
    mobile = width < 600
    page = browser.new_page(
        viewport={"width": width, "height": height}, is_mobile=mobile,
        has_touch=mobile, reduced_motion="reduce" if width == 412 else "no-preference",
    )
    page.set_default_timeout(4000)
    errors = []
    page.on("pageerror", lambda error: errors.append(str(error)))
    responses = [TRIP, dict(TRIP, photos=PHOTOS), {}, dict(TRIP, days=[])]
    requests = []

    def route(request):
        url = request.request.url
        if url.startswith("https://script.google.com/"):
            requests.append(request.request.method)
            request.fulfill(json=responses.pop(0), headers={"Access-Control-Allow-Origin": "*"})
        elif url.startswith(URL):
            request.continue_()
        else:
            request.abort()

    page.route("**/*", route)
    page.goto(URL, wait_until="networkidle")
    page.evaluate("document.fonts.ready")
    page.wait_for_timeout(850)
    find = page.locator
    expect(find(".strip a")).to_have_count(5)
    assert page.evaluate("document.images[0].naturalWidth") > 0

    def capture(name):
        assert page.evaluate("document.body.scrollWidth") == width
        if folder := os.getenv("SHOTS"):
            page.screenshot(path=f"{folder}/{name}-{width}.png")

    capture("home")
    if width == 412:
        assert not page.evaluate("performance.getEntriesByType('resource').some(e=>e.name.includes('gsap-'))")
    if mobile:
        find(".strip a").first.tap()
    else:
        find(".strip a").first.click()
    expect(find("article")).to_have_count(3)
    capture("day")
    for i, day in enumerate(TRIP["days"]):
        find(".tabs a").nth(i).click()
        expect(find("article")).to_have_count(len(day["activities"]))
        expect(find("h3")).to_have_text(day["subtitle"])
    find(".next").click()
    expect(find(".empty")).to_be_visible()
    find(".status button").click()
    expect(find(".grid button")).to_have_count(2)
    find("select").select_option("1")
    expect(find(".grid button")).to_have_count(1)
    find(".grid button").click()
    expect(find("dialog p")).to_have_text("測試二")
    page.keyboard.press("Escape")
    find("select").select_option("-1")
    find(".grid button").first.click()
    page.keyboard.press("ArrowRight")
    expect(find("dialog p")).to_have_text("測試一")
    if mobile:
        session = page.context.new_cdp_session(page)
        for event, points in [
            ("touchStart", [{"x": 315, "y": 345}]),
            ("touchMove", [{"x": 110, "y": 345}]),
            ("touchEnd", []),
        ]:
            session.send("Input.dispatchTouchEvent", {"type": event, "touchPoints": points})
        expect(find("dialog p")).to_have_text("測試二")
    find(".close").click()
    find(".bar .play").click()
    expect(find('[aria-label="暫停"]')).to_be_visible()
    find('[aria-label="暫停"]').click()
    expect(find('[aria-label="播放"]')).to_be_visible()
    page.keyboard.press("Escape")
    find(".filters button").last.click()
    capture("album")
    find(".filters button").nth(1).click()
    expect(find(".photo span").first).to_have_text("照片無法載入")
    find(".status button").click()
    expect(find(".status")).to_contain_text("無法更新")
    find(".filters button").first.click()
    expect(find(".grid button")).to_have_count(2)
    find(".status button").click()
    find(".bar nav a").nth(1).click()
    expect(find(".empty")).to_be_visible()
    # Fresh page with a legacy cache, malformed cloud result and a deep link.
    cached = json.dumps(dict(TRIP, photos=PHOTOS))
    page.evaluate("""data => {
      localStorage.clear()
      localStorage.setItem("okinawa-data-v5", data)
    }""", cached)
    responses.append({})
    page.goto(URL + "?legacy#day-2", wait_until="networkidle")
    expect(find("h3")).to_have_text("水族館 & 南部探索")
    expect(find(".timeline .grid button")).to_have_count(1)
    find(".timeline .grid button").click()
    expect(find("dialog p")).to_have_text("測試二")
    page.keyboard.press("Escape")
    assert page.evaluate("localStorage.getItem('okinawa-data-v5')") == cached
    assert requests == ["GET"] * 5, requests
    assert not errors, errors
    page.close()
    print(width, "passed")


with sync_playwright() as playwright:
    browser = playwright.chromium.launch(executable_path=shutil.which("chromium"))
    for size in [(390, 844), (412, 915), (1440, 900)]:
        check(browser, *size)
    browser.close()
