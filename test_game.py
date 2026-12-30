from pathlib import Path

import pytest
from playwright.sync_api import sync_playwright


@pytest.fixture
def browser():
    with sync_playwright() as p:
        instance = p.chromium.launch()
        yield instance
        instance.close()


@pytest.fixture
def page(browser):
    page = browser.new_page()
    errors = []
    page.on("pageerror", lambda exc: errors.append(str(exc)))
    page.goto(Path(__file__).with_name("public").joinpath("index.html").resolve().as_uri())
    yield page
    page.close()
    assert not errors


def test_archive(page):
    assert page.evaluate("matches('2017', ['peak']).length") == 24
    assert page.evaluate("matches('2017', ['peak','change'])") == ["2017", "2020"]
    assert page.evaluate("matches('2017', ['peak','change','wide'])") == ["2017"]
    assert page.evaluate("years.every(y => matches(y,Object.keys(clues)).length === 1)")
    assert page.evaluate("years.every(y => observations[y].length === 12 && stats[y].change > 0)")
    assert page.evaluate("years.every(y => observations[y].every(n => n-observations[y][0] >= -300 && n-observations[y][0] <= 600))")
    assert page.locator(".a circle title").last.text_content() == "Dec · 0.64 ppm from January · 414.23 ppm monthly mean"
    assert len(set(page.locator(".a .grid").evaluate_all("els => els.map(e => e.getAttribute('d'))"))) == 4


def tab_to(page, selector):
    for _ in range(20):
        if page.locator(selector).evaluate("el => el === document.activeElement"):
            return
        page.keyboard.press("Tab")
    pytest.fail("Unreachable with Tab: " + selector)


@pytest.mark.parametrize("choice", ["one", "two", "both"])
def test_keyboard(page, choice):
    page.set_viewport_size({"width": 390, "height": 844})
    tab_to(page, "summary")
    page.keyboard.press("Enter")
    assert page.locator("tbody tr").count() == 12
    assert page.locator("tbody tr").first.inner_text().split() == ["Jan", "413.59", "406.36"]
    tab_to(page, "#" + choice)
    page.keyboard.press("Enter")
    assert page.inner_text("h1") == "Both fit."
    assert page.locator("section h2").all_text_contents() == ["Graph A · 2020", "Graph B · 2017"]
    tab_to(page, "#revise")
    page.keyboard.press("Enter")
    tab_to(page, "[value=wide]")
    page.keyboard.press("Space")
    assert "1 of 26" in page.inner_text("#counter")
    tab_to(page, "#send")
    page.keyboard.press("Enter")
    tab_to(page, "#one")
    page.keyboard.press("Enter")
    assert "at most" in page.inner_text("#feedback")
    assert page.eval_on_selector("#feedback", "el => el.getBoundingClientRect().bottom <= innerHeight + 1")
    tab_to(page, "#two")
    page.keyboard.press("Enter")
    assert page.inner_text("h1") == "Only 2017 fits."
    assert page.locator("section h2").all_text_contents() == ["Graph A · 2020", "Graph B · 2017"]
    assert page.locator(".trials td:last-child").all_text_contents() == ["2", "1"]
    assert "Without it, 2 years fit." in page.inner_text("ul")
    assert page.evaluate("document.documentElement.scrollWidth <= innerWidth")


def test_pair(page):
    page.click("#start")
    for turn in [1, 2]:
        assert str(turn) in page.inner_text(".role")
        assert page.is_disabled("#send")
        page.select_option("#record", str(turn))
        page.check("[value=peak]")
        page.click("#send")
        assert not page.locator("svg.plot, .plots, fieldset").count()
        page.click("#open")
        assert str(3-turn) in page.inner_text(".role")
        page.click("#both")
        assert page.inner_text("h1") == "Both fit."
        page.click("#revise")
        page.check("[value=change]")
        page.click("#send")
        page.click("#open")
        page.click("#one" if page.evaluate("pair[0] === target") else "#two")
        assert page.inner_text("h1") == f"Only {2000+turn} fits."
        if turn == 1:
            page.click("#next")
    assert page.inner_text(".role") == "Both turns complete"
    page.click("#start")
    page.click("#solo")
    assert page.inner_text("h1") == "Which graph fits?"


def test_pair_history_after_reshuffle(page):
    page.set_viewport_size({"width": 320, "height": 640})
    page.click("#start")
    page.select_option("#record", "17")
    page.check("[value=peak]")
    page.evaluate("Math.random = () => 0.01")
    for choice in ("one", "both"):
        page.click("#send")
        page.click("#open")
        assert page.evaluate("pair") == ["2001", "2017"]
        page.click("#" + choice)
        page.click("#revise")
    page.check("[value=change]")
    page.check("[value=wide]")
    page.click("#send")
    page.click("#open")
    assert page.evaluate("pair") == ["2000", "2017"]
    page.click("#two")
    picks = page.locator(".trials td:nth-child(3)").all_text_contents()
    assert "2001" in picks[0] and "2017" not in picks[0]
    assert "2001" in picks[1] and "2017" in picks[1]
    assert page.evaluate("document.documentElement.scrollWidth <= innerWidth")


def test_other_match_outside_the_pair(page):
    page.click("#both")
    page.click("#revise")
    page.uncheck("[value=change]")
    page.check("[value=wide]")
    assert "10 of 26" in page.inner_text("#counter")
    page.click("#send")
    page.click("#two")
    assert page.inner_text("h1") == "Another year fits."
    assert page.inner_text(".b h2") == "Graph B · 2017"
    label = page.inner_text(".a h2")
    year = label.removeprefix("Graph A · ")
    assert year not in {"2017", "2020"}
    assert year in page.evaluate("matches('2017', ['peak','wide'])")
    assert page.locator(".a svg").get_attribute("aria-label").startswith(label + ",")


def test_public_directory_only():
    import asyncio
    import httpx
    from app import app

    async def check():
        async with httpx.AsyncClient(transport=httpx.ASGITransport(app), base_url="http://test") as client:
            assert (await client.get("/")).status_code == 200
            assert (await client.get("/app.py")).status_code == 404

    asyncio.run(check())
