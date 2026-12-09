import { expect, test, type Locator } from '@playwright/test';

// /lp の「ご利用者さまの声」：PC は主要3項目、スマホは4グループ×2項目を出す。

// 注釈は innerText（表示中の文字だけ）で比べる。PC では分類の注釈を display:none で隠している。
const NOTE = '※複数回答のため合計は100%になりません。';
const CLASSIFY_NOTE = '分類は掲載用に整理したものです。';

/** 表示中のバーを [ラベル, ％表記, バー幅の割合(%)] で読み出す */
const readBars = (list: Locator) =>
	list.locator('.voice-bar').evaluateAll((bars) =>
		bars.map((bar) => {
			const track = bar.querySelector('.voice-bar__track') as HTMLElement;
			const fill = bar.querySelector('.voice-bar__fill') as HTMLElement;
			return [
				bar.querySelector('.voice-bar__label')?.textContent?.trim(),
				bar.querySelector('.voice-bar__percent')?.textContent?.trim(),
				Math.round((fill.getBoundingClientRect().width / track.getBoundingClientRect().width) * 100)
			];
		})
	);

test.describe('PC（広い画面）', () => {
	test.use({ viewport: { width: 1280, height: 900 } });

	test('主要3項目と注釈だけを出す', async ({ page }) => {
		await page.goto('/lp');
		const section = page.locator('#voice');
		await section.scrollIntoViewIfNeeded();

		await expect(
			section.getByRole('heading', { level: 2, name: 'ご利用者さまの声' })
		).toBeVisible();
		await expect(section.getByText('利用者アンケート（回答数41件）')).toBeVisible();

		const pc = page.getByTestId('survey-voice-pc');
		await expect(pc).toBeVisible();
		await expect(page.getByTestId('survey-voice-sp')).toBeHidden();
		expect(await readBars(pc)).toEqual([
			['リラックスした', '63%', 63],
			['目が開きやすくなった', '44%', 44],
			['肌にハリが出た', '39%', 39]
		]);

		await expect(section.locator('.voice-note')).toHaveText(NOTE, { useInnerText: true });
	});
});

test.describe('スマホ（狭い画面）', () => {
	test.use({ viewport: { width: 393, height: 852 } });

	test('4グループ×2項目と、分類の注釈を出す', async ({ page }) => {
		await page.goto('/lp');
		const section = page.locator('#voice');
		await section.scrollIntoViewIfNeeded();

		await expect(
			section.getByRole('heading', { level: 2, name: 'ご利用者さまの声' })
		).toBeVisible();
		await expect(section.getByText('利用者アンケート（回答数41件）')).toBeVisible();

		const sp = page.getByTestId('survey-voice-sp');
		await expect(sp).toBeVisible();
		await expect(page.getByTestId('survey-voice-pc')).toBeHidden();
		await expect(sp.getByRole('heading', { level: 3 })).toHaveText([
			'心の安らぎ',
			'身体のケア',
			'睡眠・休息',
			'美容'
		]);
		expect(await readBars(sp)).toEqual([
			['リラックスした', '63%', 63],
			['気持ちが落ち着いた', '34%', 34],
			['疲労感が軽減したように感じた', '44%', 44],
			['身体の動きが楽に感じた', '29%', 29],
			['よく眠れた', '37%', 37],
			['眠くなった', '37%', 37],
			['目が開きやすくなった', '44%', 44],
			['肌にハリが出た', '39%', 39]
		]);

		await expect(section.locator('.voice-note')).toHaveText(`${NOTE} ${CLASSIFY_NOTE}`, {
			useInnerText: true
		});
	});
});

test('「手技を振動に」と「選べる2つのプラン」のあいだに置く', async ({ page }) => {
	await page.goto('/lp');
	const order = await page
		.locator('.lp > section')
		.evaluateAll((sections) => sections.map((s) => s.id));
	const i = order.indexOf('voice');
	expect(order.slice(i - 1, i + 2)).toEqual(['technique', 'voice', 'sets']);
});
