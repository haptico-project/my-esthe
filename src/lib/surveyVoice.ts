// 利用者アンケート（回答数41件・複数回答）の掲載データ。
// 「ご利用者さまの声」セクション（$lib/SurveyVoiceSection.svelte）はこの定義だけを見て描画する。
//   スマホ表示 … 全項目をグループ見出し付きで表示
//   PC 表示   … featured の付いた項目だけを、この定義の並び順で表示（デザイン指定の 63 / 44 / 39）
// 同率の項目があるため（44%：目が開きやすくなった / 疲労感が軽減…）、PC の掲載項目は
// 割合の上位から機械的に選ばず featured で明示する。

export type SurveyItem = {
	label: string;
	/** 回答者に占める割合（%） */
	percent: number;
	/** PC 表示でも出す項目 */
	featured?: boolean;
};

export type SurveyGroup = {
	title: string;
	items: SurveyItem[];
};

export const SURVEY_RESPONSES = 41;

export const SURVEY_GROUPS: SurveyGroup[] = [
	{
		title: '心の安らぎ',
		items: [
			{ label: 'リラックスした', percent: 63, featured: true },
			{ label: '気持ちが落ち着いた', percent: 34 }
		]
	},
	{
		title: '身体のケア',
		items: [
			{ label: '疲労感が軽減したように感じた', percent: 44 },
			{ label: '身体の動きが楽に感じた', percent: 29 }
		]
	},
	{
		title: '睡眠・休息',
		items: [
			{ label: 'よく眠れた', percent: 37 },
			{ label: '眠くなった', percent: 37 }
		]
	},
	{
		title: '美容',
		items: [
			{ label: '目が開きやすくなった', percent: 44, featured: true },
			{ label: '肌にハリが出た', percent: 39, featured: true }
		]
	}
];

/** PC 表示で出す項目（定義順） */
export const featuredItems = (groups: SurveyGroup[] = SURVEY_GROUPS): SurveyItem[] =>
	groups.flatMap((group) => group.items.filter((item) => item.featured));
