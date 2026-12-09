<!-- 「ご利用者さまの声」… 利用者アンケートの結果を棒グラフで見せるセクション。
     データは $lib/surveyVoice の単一定義。PC（広い画面）は featured の3項目だけ、
     スマホ（狭い画面）は全項目をグループ見出し付きで出す。切り替えは CSS のメディアクエリで行い、
     静的書き出し（prerender）でも初期表示から正しい方が出るようにしている。
     デザイン（Figma 指定）：見出し 28px／ピル「利用者アンケート（回答数41件）」／白背景・モノトーン
       文字 黒・濃グレー、バー 濃グレー、トラックとピル 薄グレー（ピンクは使わない）
       棒グラフは画像ではなくコードで描画：ラベル左・％右、その下にトラック＋％幅のバー -->
<script lang="ts">
	import {
		SURVEY_GROUPS,
		SURVEY_RESPONSES,
		featuredItems,
		type SurveyItem
	} from '$lib/surveyVoice';

	const pcItems: SurveyItem[] = featuredItems(SURVEY_GROUPS);
</script>

<section id="voice" class="voice" data-ga-section="voice" aria-labelledby="voice-heading">
	<h2 id="voice-heading" class="voice-heading">ご利用者さまの声</h2>
	<p class="voice-pill">利用者アンケート（回答数{SURVEY_RESPONSES}件）</p>

	<!-- PC 表示：主要3項目 -->
	<ul class="voice-bars voice-pc" data-testid="survey-voice-pc">
		{#each pcItems as item (item.label)}
			<li class="voice-bar">
				<div class="voice-bar__row">
					<span class="voice-bar__label">{item.label}</span>
					<span class="voice-bar__percent">{item.percent}%</span>
				</div>
				<div class="voice-bar__track" aria-hidden="true">
					<div class="voice-bar__fill" style="width: {item.percent}%"></div>
				</div>
			</li>
		{/each}
	</ul>

	<!-- スマホ表示：4グループ×2項目 -->
	<div class="voice-sp" data-testid="survey-voice-sp">
		{#each SURVEY_GROUPS as group (group.title)}
			<div class="voice-group">
				<h3 class="voice-group__title">{group.title}</h3>
				<ul class="voice-bars">
					{#each group.items as item (item.label)}
						<li class="voice-bar">
							<div class="voice-bar__row">
								<span class="voice-bar__label">{item.label}</span>
								<span class="voice-bar__percent">{item.percent}%</span>
							</div>
							<div class="voice-bar__track" aria-hidden="true">
								<div class="voice-bar__fill" style="width: {item.percent}%"></div>
							</div>
						</li>
					{/each}
				</ul>
			</div>
		{/each}
	</div>

	<p class="voice-note">
		<!-- 分類の注釈はグループ表示（スマホ）のときだけ出す -->
		※複数回答のため合計は100%になりません。<span class="voice-sp-inline"
			>{' '}分類は掲載用に整理したものです。</span
		>
	</p>
</section>

<style>
	.voice {
		--ink: #000;
		--ink-sub: #4d4d4d;
		--bar: #4d4d4d;
		--track: #e6e6e6;
		padding: 56px 24px 64px;
		background-color: #fff;
		color: var(--ink);
		text-align: center;
	}

	/* LP の見出し（.heading）と同じ 28px・393px 未満では比例縮小 */
	.voice-heading {
		font-size: min(28px, 6.9vw);
		font-weight: 400;
		line-height: 1.43;
		letter-spacing: 0.02em;
	}

	.voice-pill {
		display: inline-block;
		margin-top: 16px;
		padding: 6px 16px;
		border-radius: 9999px;
		background-color: var(--track);
		color: var(--ink-sub);
		font-size: min(14px, 3.6vw);
		line-height: 1.4;
		letter-spacing: 0.02em;
	}

	.voice-bars {
		margin: 0;
		padding: 0;
		list-style: none;
		text-align: left;
	}

	.voice-bar + .voice-bar {
		margin-top: 18px;
	}

	.voice-bar__row {
		display: flex;
		align-items: baseline;
		justify-content: space-between;
		gap: 12px;
	}

	.voice-bar__label {
		font-size: min(16px, 4.1vw);
		line-height: 1.5;
		letter-spacing: 0.02em;
	}

	.voice-bar__percent {
		flex: none;
		font-size: min(18px, 4.6vw);
		line-height: 1.3;
		letter-spacing: 0.02em;
		font-variant-numeric: tabular-nums;
	}

	.voice-bar__track {
		margin-top: 6px;
		height: 10px;
		border-radius: 9999px;
		background-color: var(--track);
		overflow: hidden;
	}

	.voice-bar__fill {
		height: 100%;
		border-radius: 9999px;
		background-color: var(--bar);
	}

	/* ===== スマホ表示（グループ見出し付き・グループ間に細い横線） ===== */
	.voice-sp {
		margin-top: 28px;
	}

	.voice-group {
		padding: 20px 0;
	}

	.voice-group + .voice-group {
		border-top: 1px solid var(--track);
	}

	.voice-group__title {
		margin-bottom: 12px;
		color: var(--ink-sub);
		font-size: min(15px, 3.9vw);
		font-weight: 400;
		line-height: 1.5;
		letter-spacing: 0.06em;
		text-align: left;
	}

	.voice-note {
		margin-top: 16px;
		color: var(--ink-sub);
		font-size: min(12px, 3.1vw);
		line-height: 1.7;
		letter-spacing: 0.02em;
		text-align: left;
	}

	/* ===== PC 表示（広い画面）は主要3項目だけ ===== */
	.voice-pc {
		display: none;
		margin-top: 32px;
	}

	@media (min-width: 768px) {
		.voice-pc {
			display: block;
		}

		.voice-sp,
		.voice-sp-inline {
			display: none;
		}

		.voice-note {
			margin-top: 24px;
		}
	}
</style>
