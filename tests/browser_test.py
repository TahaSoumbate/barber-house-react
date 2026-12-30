"""Run against the local preview with Python Playwright installed."""
import json
import os
from datetime import datetime, timedelta
from pathlib import Path
import sys

ROOT = Path(__file__).resolve().parents[1]
sys.path.insert(0, str(ROOT.parent / '.local/python-packages'))
from playwright.sync_api import sync_playwright, expect

BASE = os.environ.get('BARBER_TEST_URL', 'http://127.0.0.1:5173')
OUTPUT = ROOT / 'evidence'
OUTPUT.mkdir(exist_ok=True)
report = {'tested_at': datetime.now().isoformat(), 'url': BASE, 'browsers': {}}

def future_day(weekday):
    value = datetime.now() + timedelta(days=2)
    while value.weekday() != weekday:
        value += timedelta(days=1)
    return value.strftime('%Y-%m-%d')

with sync_playwright() as browser_tools:
    for engine in ['chromium', 'firefox']:
        browser = getattr(browser_tools, engine).launch(headless=True)
        page = browser.new_page(viewport={'width': 1440, 'height': 1000}, reduced_motion='reduce')
        errors = []
        failed_requests = []
        page.on('pageerror', lambda error: errors.append(str(error)))
        page.on('response', lambda response: failed_requests.append(f'{response.status} {response.url}') if response.status >= 400 else None)
        page.goto(BASE)
        page.wait_for_load_state('networkidle')
        page.evaluate('document.fonts.ready')
        expect(page.get_by_role('heading', level=1)).to_contain_text('A finer cut.')
        widths = []
        for width in [320, 390, 768, 1024, 1440]:
            page.set_viewport_size({'width': width, 'height': 1000})
            assert page.evaluate('document.documentElement.scrollWidth <= window.innerWidth'), f'Horizontal overflow at {width}'
            widths.append(width)
        # A 1440px desktop at 200% page zoom has about 720 CSS pixels available.
        page.set_viewport_size({'width': 720, 'height': 500})
        assert page.evaluate('document.documentElement.scrollWidth <= innerWidth')
        page.set_viewport_size({'width': 1440, 'height': 1000})
        for image in page.locator('img').all():
            image.scroll_into_view_if_needed()
            image.evaluate('(image) => image.decode()')
        page.locator('footer').scroll_into_view_if_needed()
        page.wait_for_load_state('networkidle')
        assert page.locator('img').evaluate_all('(images) => images.every(image => image.complete && image.naturalWidth > 0)'), 'Broken image'
        page.evaluate('window.scrollTo(0, 0)')
        page.screenshot(path=str(OUTPUT / f'{engine}-desktop.png'), full_page=True)
        page.screenshot(path=str(OUTPUT / f'{engine}-hero.png'))
        page.get_by_role('button', name='Beards', exact=True).click()
        expect(page.locator('.look')).to_have_count(1)
        page.get_by_role('button', name='Haircuts', exact=True).click()
        expect(page.locator('.look')).to_have_count(2)
        page.get_by_role('button', name='All looks', exact=True).click()
        comparison = page.get_by_role('slider', name='Compare the look')
        comparison.focus()
        comparison.press('ArrowRight')
        expect(comparison).to_have_value('51')
        expect(comparison).to_have_attribute('aria-valuetext', '51% before, 49% after')
        page.get_by_role('link', name='Make it yours — The Full Gentleman').click()
        expect(page.locator('#service')).to_have_value('full')
        page.locator('#date').fill(future_day(6))
        expect(page.get_by_text('No times available on this day.', exact=False)).to_be_visible()
        page.locator('#date').fill(future_day(0))
        expect(page.get_by_role('radio').first).to_be_visible()
        expect(page.get_by_role('radio', name='18:00', exact=True)).to_have_count(0)
        page.get_by_role('button', name='Reserve a demo appointment').click()
        expect(page.get_by_role('alert')).to_contain_text('Please choose')
        selected_time = page.get_by_role('radio').first.get_attribute('value')
        page.get_by_role('radio').first.check()
        page.get_by_role('button', name='Reserve a demo appointment').click()
        expect(page.get_by_text('DEMO APPOINTMENT SAVED', exact=True)).to_be_visible()
        saved = page.evaluate("JSON.parse(localStorage.getItem('barber-house-demo-v1'))")
        assert len(saved) == 1 and saved[0]['time'] == selected_time
        saved_date = saved[0]['date']
        page.get_by_role('link', name='Make it yours — The Beard Ritual').click()
        expect(page.locator('#service')).to_have_value('beard')
        expect(page.get_by_text('DEMO APPOINTMENT SAVED', exact=True)).not_to_be_visible()
        page.reload()
        page.locator('#service').select_option('full')
        page.locator('#date').fill(saved_date)
        expect(page.get_by_role('radio').first).to_be_visible()
        expect(page.get_by_role('radio', name=selected_time, exact=True)).to_have_count(0)
        # Storage error followed by recovery through the visible retry action.
        page.evaluate("localStorage.setItem('barber-house-demo-v1', '{broken')")
        page.reload()
        expect(page.get_by_role('button', name='Try again', exact=True)).to_be_visible()
        page.get_by_role('button', name='Clear demo reservations', exact=True).click()
        page.locator('#date').fill(future_day(0))
        expect(page.get_by_role('radio').first).to_be_visible()
        # Service changes must clear stale selected times, including equal-duration services.
        page.get_by_role('radio').first.check()
        page.get_by_role('link', name='Make it yours — The Beard Ritual').click()
        expect(page.locator('#service')).to_have_value('beard')
        expect(page.locator('input[name=time]:checked')).to_have_count(0)
        page.locator('#date').fill(future_day(0))
        expect(page.get_by_role('radio').first).to_be_visible()
        page.get_by_role('radio').first.check()
        page.get_by_role('link', name='Make it yours — The Classic Shave').click()
        expect(page.locator('input[name=time]:checked')).to_have_count(0)
        # Mobile navigation and escape focus return.
        page.set_viewport_size({'width': 390, 'height': 844})
        page.evaluate('window.scrollTo(0, 0)')
        menu = page.get_by_role('button', name='Menu', exact=False)
        menu.click()
        expect(page.get_by_role('navigation', name='Main navigation')).to_be_visible()
        page.get_by_role('link', name='Our services', exact=True).focus()
        page.keyboard.press('Escape')
        expect(page.get_by_role('button', name='Menu', exact=False)).to_be_focused()
        expect(page.get_by_role('navigation', name='Main navigation')).not_to_be_visible()
        page.screenshot(path=str(OUTPUT / f'{engine}-mobile.png'), full_page=True)
        page.add_script_tag(path=str(ROOT / 'node_modules/axe-core/axe.min.js'))
        audit = page.evaluate("async () => await axe.run(document, {runOnly: {type:'tag', values:['wcag2a','wcag2aa','wcag21a','wcag21aa','wcag22aa']}})")
        violations = [{'id': item['id'], 'impact': item['impact'], 'nodes': [node['target'] for node in item['nodes']]} for item in audit['violations']]
        page.set_viewport_size({'width': 1440, 'height': 1000})
        desktop_audit = page.evaluate("async () => await axe.run(document, {runOnly: {type:'tag', values:['wcag2a','wcag2aa','wcag21a','wcag21aa','wcag22aa']}})")
        violations += [{'id': item['id'], 'impact': item['impact'], 'nodes': [node['target'] for node in item['nodes']], 'width': 1440} for item in desktop_audit['violations']]
        report['browsers'][engine] = {'widths': widths, 'zoom_reflow_equivalent': '720 CSS px', 'booking_and_persistence': 'passed', 'recovery': 'passed', 'gallery_and_keyboard_comparison': 'passed', 'mobile_menu': 'passed', 'console_errors': errors, 'failed_responses': failed_requests, 'accessibility_audit_widths': [390,1440], 'accessibility_violations': violations}
        print(json.dumps({engine: report['browsers'][engine]}), flush=True)
        browser.close()
        assert not errors and not failed_requests and not violations
(OUTPUT / 'browser-results.json').write_text(json.dumps(report, indent=2), encoding='utf-8')
