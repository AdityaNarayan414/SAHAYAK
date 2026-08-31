import { test, expect } from '@playwright/test';

const baseUrl = process.env.BASE_URL || 'http://localhost:3000';

const users = [
  { role: 'student', email: 'student@example.com', password: 'Password123!' },
  { role: 'staff', email: 'staff@example.com', password: 'Password123!' },
  { role: 'admin', email: 'admin@example.com', password: 'Password123!' },
];

async function login(page, email, password) {
  await page.goto(`${baseUrl}/login`);
  await page.fill('input[name="email"]', email);
  await page.fill('input[name="password"]', password);
  await page.click('button[type="submit"]');
  await page.waitForLoadState('networkidle');
}

async function collectInteractiveElements(page) {
  const selectors = ['button', 'a', '[role="link"]', '[role="button"]', '[data-testid="button"]'];
  const elements = await page.$$eval(selectors.join(','), (els) =>
    els.map((el) => ({
      tag: el.tagName.toLowerCase(),
      text: el.innerText.trim() || el.getAttribute('aria-label') || '',
      selector: el.getAttribute('data-test-id') || el.outerHTML.slice(0, 100).replace(/\n/g, ''),
    }))
  );
  return elements;
}

test.describe('SAHAYAK UI Audit', () => {
  for (const user of users) {
    test(`${user.role} role audit`, async ({ page }) => {
      // Capture console errors
      const consoleErrors: string[] = [];
      page.on('console', (msg) => {
        if (msg.type() === 'error') {
          consoleErrors.push(msg.text());
        }
      });

      // Login
      await login(page, user.email, user.password);

      // Start from dashboard
      await page.goto(`${baseUrl}/${user.role}`);
      await page.waitForLoadState('networkidle');

      // Recursive navigation: collect sidebar links (if any)
      const visited = new Set<string>();
      async function traverse(url: string) {
        if (visited.has(url)) return;
        visited.add(url);
        await page.goto(url);
        await page.waitForLoadState('networkidle');

        // Capture interactive elements on this page
        const elements = await collectInteractiveElements(page);
        // Store in test info (could be written to a JSON file later)
        test.info().attachments.push({
          name: `${user.role}-${url}-elements.json`,
          body: JSON.stringify(elements, null, 2),
          contentType: 'application/json',
        });

        // Click each button/link and record outcomes
        for (const el of elements) {
          try {
            const handle = await page.$(el.selector);
            if (handle) {
              await Promise.all([
                page.waitForNavigation({ waitUntil: 'networkidle', timeout: 5000 }).catch(() => {}),
                handle.click({ force: true }).catch(() => {}),
              ]);
            }
          } catch (e) {
            // record click failure
            test.info().attachments.push({
              name: `${user.role}-${url}-${el.text || el.tag}-click-failure.txt`,
              body: String(e),
              contentType: 'text/plain',
            });
          }
        }

        // Find sidebar links for further traversal (assumes they are <a> with href)
        const links = await page.$$eval('nav a[href]', (as) => as.map((a) => a.href));
        for (const link of links) {
          if (link.startsWith(baseUrl)) {
            await traverse(link);
          }
        }
      }

      await traverse(`${baseUrl}/${user.role}`);

      // Attach console errors
      if (consoleErrors.length) {
        test.info().attachments.push({
          name: `${user.role}-console-errors.txt`,
          body: consoleErrors.join('\n'),
          contentType: 'text/plain',
        });
      }
    });
  }
});
