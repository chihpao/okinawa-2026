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
    page.set_default_timeout(15000)
    errors = []
    page.on("pageerror", lambda error: errors.append(str(error)))
    responses = [TRIP, dict(TRIP, photos=[dict(PHOTOS[i % 2], ts=i) for i in range(14)]), {}, TRIP]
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
    expect(find(".world")).to_be_visible()
    expect(page.get_by_text("每日行程")).to_have_count(0)
    expect(find(".dock .play")).to_be_in_viewport()
    page.wait_for_selector(".world[data-position]")
    expect(find(".world")).to_have_attribute("data-shisa", "terracotta")

    def capture(name):
        assert page.evaluate("document.body.scrollWidth") == width
        if folder := os.getenv("SHOTS"):
            page.screenshot(path=f"{folder}/{name}-{width}.png")

    capture("home")
    if width == 412:
        assert not page.evaluate("performance.getEntriesByType('resource').some(e=>e.name.includes('gsap-'))")
    def position():
        return list(map(float,find("canvas").get_attribute("data-position").split(",")))
    assert position()[2]==5
    if mobile:
        session=page.context.new_cdp_session(page)
        for event, points in [("touchStart", [{"x":70,"y":320}]),("touchMove",[{"x":265,"y":285}]),("touchEnd",[])]:
            session.send("Input.dispatchTouchEvent", {"type":event,"touchPoints":points})
        page.wait_for_function("Math.abs(+document.querySelector('canvas').dataset.yaw)>1")
        find(".reset").tap()
        expect(find("canvas")).to_have_attribute("data-yaw","0.000",timeout=15000)
        find(".boost").tap()
        expect(find("canvas")).to_have_attribute("data-running","true",timeout=15000)
        box=find(".stick").bounding_box()
        finger={"id":1,"x":box["x"]+box["width"]/2,"y":box["y"]+8}
        jump=find(".jump").bounding_box()
        session.send("Input.dispatchTouchEvent", {"type":"touchStart","touchPoints":[finger]})
        session.send("Input.dispatchTouchEvent", {"type":"touchStart","touchPoints":[finger,{"id":2,"x":jump["x"]+34,"y":jump["y"]+32}]})
    else:
        page.keyboard.down("Shift")
        expect(find("canvas")).to_have_attribute("data-running","true",timeout=15000)
        page.keyboard.down("w")
        page.keyboard.press("Space")
    page.wait_for_function("Number(document.querySelector('canvas').dataset.position.split(',')[1]) > 0.2",timeout=8000)
    expect(find(".visit")).to_be_visible(timeout=20000)
    if mobile:
        session.send("Input.dispatchTouchEvent", {"type":"touchEnd","touchPoints":[]})
    else:
        page.keyboard.up("w")
        page.keyboard.up("Shift")
    assert position()[2]<0
    find(".visit").click()
    expect(find("dialog p")).to_have_text("首里城")
    page.keyboard.press("Escape")
    find(".dock .play").click()
    expect(find('[aria-label="暫停"]')).to_be_visible()
    page.keyboard.press("Escape")
    find("nav a").last.click()
    expect(find(".grid button")).to_have_count(7)
    page.wait_for_function("Array.from(document.images).slice(0,4).every(img=>img.complete)")
    capture("album")
    find(".layout").click()
    expect(find(".compact button")).to_have_count(7)
    find(".tools button").first.click()
    expect(find(".empty")).to_be_visible()
    find(".refresh").click()
    expect(find(".grid button")).to_have_count(12)
    find(".more").click()
    expect(find(".grid button")).to_have_count(14)
    expect(find(".grid button").nth(12)).to_be_focused()
    find(".grid button").first.click()
    expect(find("dialog p")).to_have_text("測試二")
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
    find(".heading .play").click()
    expect(find('[aria-label="暫停"]')).to_be_visible()
    find('[aria-label="暫停"]').click()
    expect(find('[aria-label="播放"]')).to_be_visible()
    page.keyboard.press("Escape")
    find(".tools button").nth(2).click()
    expect(find(".photo span").first).to_have_text("照片無法載入")
    find(".refresh").click()
    expect(find(".summary")).to_contain_text("更新失敗")
    find(".tools button").first.click()
    expect(find(".grid button")).to_have_count(14)
    find(".refresh").click()
    expect(find(".empty")).to_be_visible()
    # Fresh page with a legacy cache, malformed cloud result and a deep link.
    cached = json.dumps(dict(TRIP, photos=PHOTOS))
    page.evaluate("""data => {
      localStorage.clear()
      localStorage.setItem("okinawa-data-v5", data)
    }""", cached)
    responses.append({})
    page.add_init_script("HTMLCanvasElement.prototype.getContext=()=>null")
    page.goto(URL + "?legacy#day-2", wait_until="networkidle")
    expect(find(".pin")).to_have_count(4)
    find("nav a").last.click()
    expect(find(".grid button")).to_have_count(2)
    find(".grid button").first.click()
    expect(find("dialog p")).to_have_text("測試二")
    page.keyboard.press("Escape")
    assert page.evaluate("localStorage.getItem('okinawa-data-v5')") == cached
    assert requests == ["GET"] * 5, requests
    assert not errors, errors
    page.close()
    print(width, "passed")


with sync_playwright() as playwright:
    browser = playwright.chromium.launch(executable_path=shutil.which("chromium"), args=["--enable-unsafe-swiftshader"])
    for size in [(390, 844), (412, 915), (1440, 900)]:
        check(browser, *size)
    browser.close()
