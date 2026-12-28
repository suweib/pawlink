"""Optional UI smoke test. Run while the local preview is active."""
from playwright.sync_api import sync_playwright
from pathlib import Path

with sync_playwright() as p:
    browser = p.chromium.launch(channel="msedge",headless=True)
    page = browser.new_page(viewport={"width": 1360, "height": 860})
    page.set_default_timeout(4500)
    errors = []
    page.on("pageerror", lambda exc: errors.append(str(exc)))
    page.goto("http://127.0.0.1:18765/")
    page.get_by_text("仅预览页面框架").click()
    page.locator(".grid a").first.wait_for()
    assert page.locator(".grid a").count() == 10
    page.screenshot(path=str(Path(__file__).resolve().parents[1] / "docs" / "管理台预览.png"),full_page=True)
    page.locator(".grid a").first.click()
    page.get_by_text("返回业务总览").wait_for()
    page.reload()
    page.locator("#login").fill("admin")
    page.locator("input[type=password]").fill("PawDemo!26")
    page.get_by_text("登录管理台").click()
    page.get_by_text("返回业务总览").wait_for()
    assert not errors, errors
    print("preview, navigation, demo login passed")
    browser.close()
