import { expect, test, type Page } from '@playwright/test';

const PATH = '/secret-machine';

test.use({ contextOptions: { reducedMotion: 'reduce' } });

async function pickSecret(page: Page, index: number): Promise<string> {
  await page.getByLabel('Pick a secret number of cranks').fill(String(index));
  const cranks = await page.locator('output').innerText();
  await page.getByRole('button', { name: 'Crank it' }).click();
  return cranks;
}

const sharedLink = (page: Page, label: string) => page.getByLabel(label).inputValue();
const word = (page: Page) => page.getByRole('status').locator('p').first();

test('two browsers reach the same word through links that never contain a secret', async ({ page, browser }) => {
  await page.goto(PATH);
  const cranks = await pickSecret(page, 5);
  const outgoing = new URL(await sharedLink(page, 'Send it to a friend'));
  expect([...outgoing.searchParams.keys()]).toEqual(['from']);

  const friendContext = await browser.newContext({ reducedMotion: 'reduce' });
  const friend = await friendContext.newPage();
  await friend.goto(outgoing.href);
  await pickSecret(friend, 14);
  await friend.getByRole('button', { name: /Crank their gear/ }).click();
  const friendWord = await word(friend).textContent();
  const back = new URL(await sharedLink(friend, 'Send your gear back'));
  expect([...back.searchParams.keys()]).toEqual(['from', 'reply']);

  await page.goto(back.href);
  await page.getByLabel(/How many times did you crank/).fill(cranks);
  await page.getByRole('button', { name: 'Use this secret' }).click();
  await page.getByRole('button', { name: /Crank their gear/ }).click();
  await expect(word(page)).toHaveText(friendWord!);

  await page.getByRole('button', { name: /Crank until it reads/ }).click();
  await expect(page.getByText(/you have their word/)).toContainText(friendWord!);
  await friendContext.close();
});

test('rejects a crank count that does not match the public number', async ({ page }) => {
  await page.goto(`${PATH}?from=11&reply=17`);
  const count = page.getByLabel(/How many times did you crank/);
  await count.fill('2');
  await page.getByRole('button', { name: 'Use this secret' }).click();
  await expect(page.getByRole('alert')).toContainText('does not land on 11');
  await count.fill('1');
  await page.getByRole('button', { name: 'Use this secret' }).click();
  await expect(page.getByRole('button', { name: 'Crank their gear 1 time', exact: true })).toBeVisible();
});

test('ignores link values that cannot be gears', async ({ page }) => {
  await page.goto(`${PATH}?from=999&reply=abc`);
  await expect(page.getByLabel('Pick a secret number of cranks')).toBeVisible();
  await expect(page.getByText(/Someone sent you a gear/)).toHaveCount(0);
});

for (const width of [1280, 390]) {
  test(`solo round fits at ${width}`, async ({ page }) => {
    await page.setViewportSize({ width, height: 900 });
    await page.goto(PATH);
    await pickSecret(page, 6);
    await page.getByRole('button', { name: 'Let the machine play your friend' }).click();
    await page.getByRole('button', { name: /Crank their gear/ }).click();
    await expect(page.getByText(/Your friend put your/)).toBeVisible();
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
  });
}
