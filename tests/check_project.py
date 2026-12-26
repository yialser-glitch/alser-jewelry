"""اختبارات المشروع: python3 tests/check_project.py (يتطلب Playwright)."""
import asyncio
import re
from pathlib import Path
from playwright.async_api import async_playwright, expect

ROOT = Path(__file__).resolve().parents[1]
SHOTS = Path('/tmp/browser/jewelry/screenshots')
SHOTS.mkdir(parents=True, exist_ok=True)

async def main():
    for filename in ['index.html', 'products.html', 'contact.html']:
        html = (ROOT / filename).read_text()
        for tag in ['header', 'nav', 'main', 'section', 'footer']:
            assert re.search(r'<' + tag + r'\b', html), (filename, tag)
        assert 'style=' not in html and '<style' not in html
        assert 'href="css/style.css"' in html
        assert 'src="js/script.js"' in html
        for target in ['index.html', 'products.html', 'contact.html']:
            assert 'href="' + target + '"' in html
    css = (ROOT / 'css/style.css').read_text()
    assert '@media (max-width: 768px)' in css
    assert 'display: grid' in css and 'display: flex' in css
    assert '--gold:' in css and ':hover' in css and 'transition:' in css
    print('check 1 ok: three semantic pages, external CSS/JS, Flexbox, Grid, media queries')
    async with async_playwright() as p:
        browser = await p.chromium.launch(headless=True)
        page = await browser.new_page(viewport={'width': 1280, 'height': 1800})
        errors = []
        page.on('pageerror', lambda e: errors.append(str(e)))
        page.on('console', lambda m: m.type == 'error' and errors.append(m.text))
        try:
            for name in ['index', 'products', 'contact']:
                await page.goto((ROOT / (name + '.html')).as_uri(), wait_until='domcontentloaded')
                await expect(page.get_by_role('navigation')).to_be_visible()
                assert await page.locator('img').evaluate_all('(imgs) => imgs.every(i => i.complete && i.naturalWidth > 0)')
                await page.screenshot(path=str(SHOTS / (name + '-desktop.png')))
            await page.get_by_role('navigation').get_by_role('link', name='المنتجات', exact=True).click()
            await expect(page.get_by_role('heading', name='قطع صغيرة. حضور استثنائي.')).to_be_visible()
            await expect(page.locator('.product-card:visible')).to_have_count(6)
            await page.get_by_role('button', name='الخواتم', exact=True).click()
            await expect(page.locator('.product-card:visible')).to_have_count(2)
            await expect(page.locator('#product-count')).to_have_text('2 قطع في المجموعة')
            await page.get_by_role('button', name='الكل', exact=True).click()
            await expect(page.locator('.product-card:visible')).to_have_count(6)
            await page.goto((ROOT / 'products.html').as_uri() + '?category=necklaces')
            await expect(page.locator('.product-card:visible')).to_have_count(1)
            await page.goto((ROOT / 'products.html').as_uri() + '?category=invalid')
            await expect(page.locator('.product-card:visible')).to_have_count(6)
            print('check 2 ok: navigation, category filters and URL allowlist')
            await page.goto((ROOT / 'contact.html').as_uri())
            await page.get_by_role('button', name='تحقّقي من الرسالة').click()
            await expect(page.locator('#form-status')).to_be_empty()
            await page.get_by_label('الاسم الكامل').fill('اسم تجريبي')
            await page.get_by_label('البريد الإلكتروني').fill('invalid')
            await page.locator('#message').fill('هذه رسالة تعليمية لاختبار النموذج.')
            await page.get_by_role('button', name='تحقّقي من الرسالة').click()
            await expect(page.locator('#form-status')).to_be_empty()
            assert not await page.locator('#email').evaluate('(el) => el.validity.valid')
            await page.get_by_label('البريد الإلكتروني').fill('student@example.com')
            await page.locator('#message').fill('          ')
            await page.get_by_role('button', name='تحقّقي من الرسالة').click()
            await expect(page.locator('#form-status')).to_be_empty()
            assert not await page.locator('#message').evaluate('(el) => el.validity.valid')
            await page.locator('#message').fill('هذه رسالة تعليمية لاختبار النموذج.')
            await page.get_by_role('button', name='تحقّقي من الرسالة').click()
            await expect(page.locator('#form-status')).to_contain_text('لم تُرسل الرسالة')
            await expect(page.locator('#email')).to_have_value('')
            print('check 3 ok: required fields, invalid email, whitespace rejection, valid demo and reset')
            for width in [768, 390, 320]:
                await page.set_viewport_size({'width': width, 'height': 900})
                for name in ['index', 'products', 'contact']:
                    await page.goto((ROOT / (name + '.html')).as_uri())
                    await expect(page.get_by_role('button', name='القائمة')).to_be_visible()
                    assert await page.evaluate('document.documentElement.scrollWidth <= window.innerWidth'), (name, width)
                    if width == 390:
                        await page.screenshot(path=str(SHOTS / (name + '-mobile.png')))
                await page.get_by_role('button', name='القائمة').click()
                await expect(page.get_by_role('navigation')).to_be_visible()
                await expect(page.get_by_role('button', name='القائمة')).to_have_attribute('aria-expanded', 'true')
                await page.keyboard.press('Escape')
                await expect(page.get_by_role('navigation')).to_be_hidden()
            assert not errors, errors
            print('check 4 ok: mobile menu, Escape, no horizontal overflow at 768/390/320, no browser errors')
        except Exception:
            print('FAILED at', page.url)
            print(await page.locator('body').aria_snapshot())
            await page.screenshot(path=str(SHOTS / 'failure.png'))
            raise
        await browser.close()

asyncio.run(main())
