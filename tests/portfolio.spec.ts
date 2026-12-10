import { test, expect, type Page } from '@playwright/test';

// Smoke tests for the editor-shell portfolio. Run with `npm test` (desktop + mobile projects).
const SECTIONS = ['hero', 'history', 'ai-lab', 'projects', 'expertise', 'credentials', 'contact'];
// Matches the 768px breakpoint in _variables.scss (`isMobile` is false for viewport-only projects).
const isPhone = (page: Page) => (page.viewportSize()?.width ?? 1440) <= 768;

test.describe('Portfolio', () => {
  let errors: string[];

  test.beforeEach(async ({ page }) => {
    errors = [];
    page.on('pageerror', (e) => errors.push(String(e)));
    page.on('console', (m) => { if (m.type() === 'error') errors.push(m.text()); });
    await page.goto('/');
  });

  test.afterEach(() => {
    expect(errors, 'console / page errors').toEqual([]);
  });

  test('renders every section with content and the name heading', async ({ page }) => {
    await expect(page.getByRole('heading', { level: 1 })).toContainText('José');
    for (const id of SECTIONS) await expect(page.locator(`#${id}`)).toBeAttached();
    await expect(page.locator('.project-card')).toHaveCount(8);
    await expect(page.locator('.ai-lab-cell')).toHaveCount(8);
  });

  test('section content is visible without scrolling animations', async ({ page }) => {
    const card = page.locator('.project-card').first();
    await card.scrollIntoViewIfNeeded();
    await expect(card).toBeVisible();
    expect(await card.evaluate((el) => getComputedStyle(el).opacity)).toBe('1');
  });

  test('a file tab / dock item scrolls to its section and becomes active', async ({ page }) => {
    const nav = page.locator(isPhone(page) ? '.ide-dock' : '.ide-tabs');
    await nav.getByRole('link', { name: /projects/ }).click();
    await expect(nav.locator('[aria-current="page"]')).toContainText('projects', { timeout: 5000 });
  });

  test('git log: selecting a commit updates the diff', async ({ page }) => {
    test.skip(isPhone(page), 'mobile uses accordions instead of the diff panel');
    await page.locator('#history').scrollIntoViewIfNeeded();
    await page.getByRole('button', { name: /Pixel Productions/ }).click();
    await expect(page.locator('#experience-diff')).toContainText('Pixel Productions');
  });

  test('terminal runs commands', async ({ page }) => {
    const input = page.getByLabel('Terminal command');
    await input.fill('help');
    await input.press('Enter');
    await expect(page.getByRole('log', { name: 'Terminal output' })).toContainText('whoami');
  });

  test('Ctrl+K opens the command palette and filters', async ({ page }) => {
    const search = page.getByRole('combobox', { name: 'Search commands' });
    // Retry: the shortcut listener attaches in an effect just after first paint.
    await expect(async () => {
      await page.keyboard.press('Control+k');
      await expect(search).toBeFocused({ timeout: 500 });
    }).toPass({ timeout: 5000 });
    await search.fill('stack');
    await expect(page.getByRole('option', { name: /stack\.json/ })).toBeVisible();
    await page.keyboard.press('Escape');
    await expect(search).toBeHidden();
  });

  test('theme follows the system until a toggle choice survives reload', async ({ page }) => {
    const root = page.locator('html');
    const themeColor = page.locator('meta[name="theme-color"]');
    await page.emulateMedia({ colorScheme: 'light' });
    await expect(root).not.toHaveAttribute('data-theme');
    await expect(themeColor).toHaveAttribute('content', '#f4f7fb');

    await page.getByRole('button', { name: 'Switch to dark theme' }).click();
    await expect(root).toHaveAttribute('data-theme', 'dark');
    await expect(themeColor).toHaveAttribute('content', '#0a0e14');
    await page.reload();
    await expect(root).toHaveAttribute('data-theme', 'dark');
    await expect(page.getByRole('button', { name: 'Switch to light theme' })).toBeVisible();
    await expect(page.locator('body')).toHaveCSS('background-color', 'rgb(10, 14, 20)');

    await page.getByRole('button', { name: 'Open command palette' }).click();
    await page.getByRole('combobox', { name: 'Search commands' }).fill('toggle theme');
    await page.getByRole('option', { name: 'Toggle theme' }).click();
    await expect(root).toHaveAttribute('data-theme', 'light');
    await expect(page.locator('body')).toHaveCSS('background-color', 'rgb(244, 247, 251)');
  });
});
