import { describe, expect, it } from 'vitest';
import { SURVEY_GROUPS, SURVEY_RESPONSES, featuredItems } from './surveyVoice';

describe('利用者アンケートの掲載データ', () => {
	it('回答数は41件', () => {
		expect(SURVEY_RESPONSES).toBe(41);
	});

	it('スマホ表示は 4グループ×2項目（グループ名・項目・割合がデザインどおり）', () => {
		expect(SURVEY_GROUPS.map((g) => [g.title, g.items.map((i) => [i.label, i.percent])])).toEqual([
			[
				'心の安らぎ',
				[
					['リラックスした', 63],
					['気持ちが落ち着いた', 34]
				]
			],
			[
				'身体のケア',
				[
					['疲労感が軽減したように感じた', 44],
					['身体の動きが楽に感じた', 29]
				]
			],
			[
				'睡眠・休息',
				[
					['よく眠れた', 37],
					['眠くなった', 37]
				]
			],
			[
				'美容',
				[
					['目が開きやすくなった', 44],
					['肌にハリが出た', 39]
				]
			]
		]);
	});

	it('PC 表示は リラックスした63% / 目が開きやすくなった44% / 肌にハリが出た39% の3項目だけ', () => {
		expect(featuredItems().map((i) => [i.label, i.percent])).toEqual([
			['リラックスした', 63],
			['目が開きやすくなった', 44],
			['肌にハリが出た', 39]
		]);
	});

	it('割合はすべて 0〜100 の整数（バー幅にそのまま使う）', () => {
		for (const item of SURVEY_GROUPS.flatMap((g) => g.items)) {
			expect(Number.isInteger(item.percent)).toBe(true);
			expect(item.percent).toBeGreaterThanOrEqual(0);
			expect(item.percent).toBeLessThanOrEqual(100);
		}
	});
});
