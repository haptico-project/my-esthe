<!-- src/routes/lp/+page.svelte … Instagram 流入用 LP
     デザイン: addict/design_lp.png（393px 基準・字体 ヒラギノ明朝Pro）
     素材:     static/images/lp/（受賞マーク・ロゴ・池の写真はトップと共用）
     申込はトップと同じ申込モーダル（$lib/applyModal）、解約はトップと同じ解約カード（$lib/CancelPortal）。 -->
<script lang="ts">
	import { base } from '$app/paths';
	import { onMount } from 'svelte';
	import { fly } from 'svelte/transition';
	import { openApplyModal } from '$lib/applyModal';
	import CancelPortal from '$lib/CancelPortal.svelte';
	import SurveyVoiceSection from '$lib/SurveyVoiceSection.svelte';
	import { initPageTracking, track } from '$lib/analytics';
	import { coupon, couponCheck, discountedPrice } from '$lib/coupon';

	// キャンペーンURL（?coupon=）で来て有効と確認できたら、顔マスク付プランの価格を割引後で見せる。
	const FACE_MASK_PRICE = 5500;
	$: faceMaskPrice = $coupon ? discountedPrice($couponCheck, FACE_MASK_PRICE) : FACE_MASK_PRICE;

	// 申込ボタンは3箇所ある。どこから申し込まれたか / どこが押されないかを見るため、
	// クリック位置を付けて計測してから同じモーダルを開く。
	const applyFrom = (location: 'hero' | 'sticky' | 'subsc') => () => {
		track('cta_click', { cta_location: location });
		openApplyModal();
	};

	// ヒーローの申込ボタンがスクロールで画面の上に消えたら、同じ訴求の固定ヘッダーを出す。
	// 初期表示で画面の下にある（まだ見ていない）ときは出さない。
	let heroCta: HTMLButtonElement;
	let stickyCtaVisible = false;
	let stickyCtaDuration = 250;

	onMount(() => {
		// スクロール到達率と、data-ga-section を付けた各セクションの閲覧到達を計測する。
		const stopTracking = initPageTracking();

		if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) stickyCtaDuration = 0;

		const observer = new IntersectionObserver(([entry]) => {
			stickyCtaVisible = !entry.isIntersecting && entry.boundingClientRect.top < 0;
		});
		observer.observe(heroCta);
		return () => {
			observer.disconnect();
			stopTracking();
		};
	});
</script>

<svelte:head>
	<title>わたしのエステ｜顔に当てるだけ、月々3,300円で自宅がエステになる</title>
	<meta
		name="description"
		content="エステティシャンの手技を振動にした美顔器「わたしのエステ」。月々3,300円のサブスクで、商品到着後7日間は無料でお試しいただけます。"
	/>
</svelte:head>

<div class="lp">
	<!-- ================= HERO ================= -->
	<section id="hero" class="hero" data-ga-section="hero">
		<div class="hero-frame">
			<img class="hero-img" src={`${base}/images/lp/hero.png`} alt="" />
			<img class="hero-badge" src={`${base}/images/logo.png`} alt="わたしのエステ" />

			<div class="hero-caption">
				<!-- 約3/4がほとんどスクロールせず離脱していたため、ファーストビューだけで
				     「何の商品か」が分かる一行を見出しの上に置く（2026-09 デザイン更新） -->
				<p class="hero-tagline">エステの手技を再現した振動ケア</p>
				<h1 class="hero-title">
					顔に当てるだけ<br />
					月々<em>3,300</em><span class="pink">円〜</span>で<br />
					自宅が<em>エステ</em>になる
				</h1>
			</div>
		</div>

		<!-- ヒーロー下端にまたがる申込ボタン -->
		<button type="button" class="hero-cta" bind:this={heroCta} on:click={applyFrom('hero')}>
			まずは<em>7日間無料</em>お試し
		</button>
	</section>

	<!-- ================= 使い方 ================= -->
	<section id="usage" class="usage" data-ga-section="usage">
		<h2 class="heading">使い方は簡単、<br />顔に当てるだけ。</h2>
		<ol class="usage-steps">
			<li><span>1.</span>「わたしのエステ」を気になる部分に当てる</li>
			<li><span>2.</span>3〜10分、そのままリラックス</li>
			<li><span>3.</span>全顔をケアしたい方は、<br />専用フェイスマスク(オプション)にセット</li>
		</ol>
		<div class="usage-video">
			<!-- playsinline=1: iPhone Safari でページ内再生させる。rel=0: 停止後の関連動画を自チャンネルに限定する。 -->
			<iframe
				src="https://www.youtube.com/embed/ub9Tioc4RMo?playsinline=1&rel=0"
				title="わたしのエステ 使い方動画"
				frameborder="0"
				allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
				referrerpolicy="strict-origin-when-cross-origin"
				allowfullscreen
			></iframe>
		</div>
	</section>

	<!-- ================= 導入事例 ================= -->
	<section id="clients" class="clients" data-ga-section="clients">
		<h2 class="heading">
			<em>企業の福利厚生、介護施設</em>で<br />
			「わたしのエステ」を<br />
			ご活用いただいています。
		</h2>
		<div class="clients-photos">
			<figure>
				<img src={`${base}/images/lp/clients/kaga-electronics.png`} alt="加賀電子株式会社様の導入風景" loading="lazy" />
				<figcaption>加賀電子株式会社様</figcaption>
			</figure>
			<figure>
				<img src={`${base}/images/lp/clients/alsok-joylife.png`} alt="ALSOKジョイライフ様の導入風景" loading="lazy" />
				<figcaption>ALSOKジョイライフ<br />株式会社様</figcaption>
			</figure>
		</div>
	</section>

	<!-- ================= 手技を振動に ================= -->
	<section id="technique" class="technique" data-ga-section="technique">
		<h2 class="heading">エステティシャンの手技を<br />振動にしました。</h2>
		<img
			class="technique-img"
			src={`${base}/images/lp/technique/hand-to-vibration.png`}
			alt="エステティシャンの手技を振動の波形として解析し、振動器で再現するイメージ"
			loading="lazy"
		/>
		<ol class="technique-flow">
			<li>エステティシャンの<br />手の動き・圧・リズム</li>
			<li>触覚の技術を解析</li>
			<li>振動として再現</li>
			<li>自宅でエステティシャンの手技を体感</li>
		</ol>
	</section>

	<!-- ================= ご利用者さまの声（利用者アンケート） =================
	     「手技を振動に」と「選べる2つのプラン」のあいだ。PC は主要3項目・スマホは全項目（$lib/SurveyVoiceSection） -->
	<SurveyVoiceSection />

	<!-- ================= 選べる2つのプラン =================
	     申込モーダルにしかなかった「何が届くのか」をここに出す（モーダルを短くするため・2026-09） -->
	<section id="sets" class="sets" data-ga-section="sets">
		<h2 class="heading">選べる2つのプラン</h2>

		<div class="plan">
			<div class="set">
				<div class="set-head">
					<h3 class="set-name">通常プラン</h3>
					<p class="set-price"><span>3,300</span><small>円/月</small></p>
				</div>
				<p class="set-desc">気になる部分に振動を当ててアプローチ</p>
				<img class="set-img" src={`${base}/images/lp/sets/basic.png`} alt="通常プランの振動器を頬にあてる様子" loading="lazy" />
			</div>

			<div class="set-contents">
				<h4 class="set-contents__title">&lt;セット内容&gt;</h4>
				<img
					class="set-contents__img"
					src={`${base}/images/lp/sets/contents-basic.png`}
					alt="USB電源アダプター・USBケーブル・振動機本体・振動パッド・サラシ・振動機接続コード"
					loading="lazy"
				/>
			</div>
		</div>

		<div class="plan">
			<div class="set">
				<div class="set-head">
					<h3 class="set-name">顔マスク付<br />プラン</h3>
					<p class="set-price">
						{#if faceMaskPrice < FACE_MASK_PRICE}<s class="set-price__was">{FACE_MASK_PRICE.toLocaleString()}円</s>{/if}<span
							>{faceMaskPrice.toLocaleString()}</span
						><small>円/月</small>
					</p>
				</div>
				<p class="set-desc">透明の顔マスク付き<br />お顔の集中ケアがしたい方に</p>
				<img class="set-img" src={`${base}/images/lp/sets/face-mask.png`} alt="顔マスク付プランを装着した様子" loading="lazy" />
			</div>

			<div class="set-contents">
				<h4 class="set-contents__title">&lt;セット内容&gt;</h4>
				<div class="set-contents__base">
					<img
						class="set-contents__img"
						src={`${base}/images/lp/sets/contents-basic.png`}
						alt="USB電源アダプター・USBケーブル・振動機本体・振動パッド・サラシ・振動機接続コード"
						loading="lazy"
					/>
					<span class="set-contents__badge">通常プラン<br />セット</span>
				</div>
				<p class="set-contents__plus" aria-hidden="true">＋</p>
				<img
					class="set-contents__img set-contents__img--extra"
					src={`${base}/images/lp/sets/contents-facemask.png`}
					alt="顔マスク・顔タオル"
					loading="lazy"
				/>
				<p class="set-contents__note">※顔マスク、顔タオルは<b>12ヶ月買い切り</b>です。</p>
			</div>
		</div>
	</section>

	<!-- ================= ご利用の流れ ================= -->
	<section id="flow" class="flow" data-ga-section="flow">
		<h2 class="heading">ご利用の流れ</h2>
		<ol class="flow-steps">
			<li class="flow-step">
				<div class="flow-card">
					<span class="flow-num" aria-hidden="true">1</span>
					<div class="flow-text">
						<h3 class="flow-title">お申し込み</h3>
						<p class="flow-body">3〜5日でご自宅に商品をお届けします。</p>
					</div>
				</div>
			</li>
			<li class="flow-step">
				<div class="flow-card">
					<span class="flow-num" aria-hidden="true">2</span>
					<div class="flow-text">
						<h3 class="flow-title">到着後7日間の無料体験</h3>
						<p class="flow-body">ご自宅で毎日のセルフエステをお試しください。</p>
					</div>
				</div>
			</li>
			<li class="flow-step">
				<div class="flow-card">
					<span class="flow-num" aria-hidden="true">3</span>
					<div class="flow-text">
						<h3 class="flow-title">解約/継続</h3>
						<p class="flow-body">
							無料使用期間終了後も継続される場合は、そのままご利用いただけます。<br />
							ご利用を終了される場合は、<a href="#cancel-portal">解約手続き</a>のうえ商品をご返送ください。
						</p>
					</div>
				</div>
			</li>
		</ol>
	</section>

	<!-- ================= エステのサブスク ================= -->
	<section id="subsc" class="subsc" data-ga-section="subsc">
		<img class="subsc-bg" src={`${base}/images/subscription/pond.png`} alt="" aria-hidden="true" loading="lazy" />
		<div class="subsc-content">
			<h2 class="heading">エステのサブスク</h2>

			<p class="subsc-copy">
				ミストのように繊細な振動は、<br />
				一つひとつ職人の手で調整された<br />
				装置から生まれます。
			</p>
			<p class="subsc-copy">
				高価な機器を、気軽に毎日の生活へ。<br />
				月3,300円のサブスクリプションで、<br />
				“感じる美容”を叶えます。
			</p>
			<p class="subsc-copy">まずは１週間、試してみませんか？</p>

			<button type="button" class="cta" on:click={applyFrom('subsc')}>お申しこみはこちら</button>
		</div>
	</section>

	<!-- ================= 解約（デザイン外・トップと同じ機能） ================= -->
	<section id="cancel" class="cancel" data-ga-section="cancel">
		<CancelPortal />
	</section>

	<!-- ヒーローの申込ボタンが画面上に消えている間だけ出る固定ヘッダー（バナー全体が申込ボタン） -->
	{#if stickyCtaVisible}
		<button
			type="button"
			class="sticky-cta"
			transition:fly={{ y: -72, duration: stickyCtaDuration }}
			on:click={applyFrom('sticky')}
		>
			<img class="sticky-cta__logo" src={`${base}/images/logo.png`} alt="" />
			<span class="sticky-cta__label">まずは<em>7日間無料</em>お試し</span>
			<span class="sticky-cta__pill">お申込み</span>
		</button>
	{/if}
</div>

<style>
	/* ===== デザイントークン（addict/design_lp.png の指示） =====
	   ピンク: #FF7C7C / 淡ピンク: #FFC4C4 / ボタン・濃背景: #415356 / 淡背景: #EDEFEE
	   見出し 28px・行間 40px / 本文 16px・行間 28px（393px 基準） */
	.lp {
		--pink: #ff7c7c;
		--pink-soft: #ffc4c4;
		--dark: #415356;
		--light: #edefee;
		background-color: #fff;
		color: #000;
		text-align: center;
	}

	/* 幅393px 未満の端末では行が崩れないよう比例縮小する（デザインの見出しは字送りほぼ0）。
	   最長の「エステティシャンの手技を」(12文字) が 320px 幅でも 1 行に収まるサイズ */
	.heading {
		font-size: min(28px, 6.9vw);
		font-weight: 400;
		line-height: 1.43;
		letter-spacing: 0.02em;
	}

	.heading em {
		font-style: normal;
		color: var(--pink);
	}

	.usage-steps,
	.clients-photos figcaption,
	.technique-flow,
	.set-desc,
	.flow-body,
	.subsc-copy {
		font-size: min(16px, 4.1vw);
		line-height: 1.75;
		letter-spacing: 0.03em;
	}

	/* ===== HERO ===== */
	.hero {
		container-type: inline-size;
	}

	/* 背の低い画面（Instagram 内ブラウザ等）でも申込ボタンが最初の画面に収まるよう、
	   ヒーローの高さを「画面の高さ − ボタンのはみ出し分(14.2cqw = 56px) − 余白 12px」までに抑える。
	   縮んだ分は写真の上下が切れ、見出しは下端基準なのでボタンとの位置関係は変わらない。 */
	/* width を明示しないと、max-height が効いたとき aspect-ratio に引っぱられて幅まで縮む */
	.hero-frame {
		position: relative;
		width: 100%;
		aspect-ratio: 393 / 610;
		max-height: calc(100vh - 14.2cqw - 12px);
		max-height: calc(100svh - 14.2cqw - 12px);
	}

	.hero-img {
		position: absolute;
		inset: 0;
		width: 100%;
		height: 100%;
		object-fit: cover;
		/* 高さが抑えられたときは上側（髪）だけを切る。下端基準の見出しと振動器の位置関係を保ち、重ならないようにする */
		object-position: center bottom;
	}

	/* 左上のロゴバッジ（トップのヘッダーロゴと同じ画像）。
	   受賞マークは 2026-10 のデザイン更新でヒーローから外した（Figma ではフレーム外に退避） */
	.hero-badge {
		position: absolute;
		top: 2.5cqw;
		left: 1.5cqw;
		width: 15.8cqw;
		height: auto;
	}

	.hero-caption {
		position: absolute;
		right: 3.6cqw;
		/* デザイン実測（393px 基準）: ピル上端 378px・見出し下端 570px（ヒーロー下端 610px から 40px）。
		   これより上に置くと写真の振動器に見出しが重なる */
		bottom: 10.2cqw;
		text-align: right;
		color: #fff;
	}

	/* 見出しの上に置く一行（デザイン: 16px・背景 #EEB5B5・角 20px） */
	.hero-tagline {
		display: inline-block;
		margin-bottom: 0;
		padding: 1.3cqw 2.3cqw;
		border-radius: 5.1cqw;
		background-color: #eeb5b5;
		font-size: 4.1cqw;
		line-height: 1.1;
		white-space: nowrap;
	}

	/* 見出し 35px（ピンク部分 45px）・行間 55px（2026-10 デザイン更新。旧 60px では写真の振動器に重なった）。
	   行間は長さ（cqw）で指定し、em（3,300 / エステ）の大きい行も含め3行とも同じ 55px 送りにそろえる。 */
	.hero-title {
		font-size: 8.9cqw;
		font-weight: 400;
		line-height: 14cqw;
		letter-spacing: 0.04em;
	}

	/* line-height: 1 … 大きい文字が行の高さを押し広げないようにし、3行を 55px×3 = 165px に収める */
	.hero-title em {
		font-style: normal;
		font-size: 1.286em;
		line-height: 1;
		color: var(--pink-soft);
	}

	/* 「円〜」はピンクだが本文と同じ大きさ */
	.hero-title .pink {
		color: var(--pink-soft);
	}

	/* 352×92px のピル。デザインどおり上 36px をヒーロー画像に重ねる */
	.hero-cta {
		position: relative;
		z-index: 1;
		display: block;
		width: 89.6cqw;
		height: 23.4cqw;
		margin: -9.2cqw auto 0;
		border-radius: 9999px;
		background-color: var(--dark);
		color: #fff;
		font-family: inherit;
		font-size: 7.6cqw;
		letter-spacing: 0.03em;
		white-space: nowrap;
		box-shadow: 0 10px 24px rgba(65, 83, 86, 0.25);
		transition: opacity 0.2s ease;
	}

	.hero-cta:hover {
		opacity: 0.92;
	}

	.hero-cta em {
		font-style: normal;
		color: var(--pink-soft);
	}

	/* ===== 使い方 ===== */
	.usage {
		padding: 40px 20px 0;
	}

	.usage-steps {
		display: inline-block;
		margin-top: 13px;
		padding: 0;
		list-style: none;
		text-align: left;
	}

	/* 番号を左に固定し、2行目（3. の「専用フェイスマスク…」）を本文の頭にそろえる。
	   最長の手順1（20文字）がデザインどおり1行に収まるよう、字送りは 0 にする */
	.usage-steps li {
		display: flex;
		letter-spacing: 0;
	}

	.usage-steps li span {
		flex: none;
		width: 1.2em;
	}

	/* スマホで小さすぎるとプレーヤー上部のチャンネル名帯を誤タップして
	   YouTube側へ遷移しやすいため、再生ボタンが十分大きくなる幅にする */
	.usage-video {
		position: relative;
		width: min(86%, 420px);
		aspect-ratio: 16 / 9;
		margin: 30px auto 0;
	}

	.usage-video iframe {
		position: absolute;
		inset: 0;
		width: 100%;
		height: 100%;
	}

	/* ===== 導入事例 ===== */
	/* 「企業の福利厚生、介護施設で」(13文字) を 1 行に収めるため、余白を詰めて字送り 0 にする */
	.clients {
		padding: 43px 16px 0;
	}

	.clients .heading {
		letter-spacing: 0;
	}

	/* デザイン: 写真 2 枚（各 164px）・左右余白 約 23px・間隔 17px（393px 基準） */
	.clients-photos {
		display: flex;
		justify-content: center;
		gap: 4.3%;
		margin-top: 47px;
		padding: 0 2%;
	}

	/* min-width: 0 … キャプション（nowrap）の幅で figure の幅が変わらないよう、2枚を必ず同じ幅にする */
	.clients-photos figure {
		flex: 1 1 0;
		min-width: 0;
		margin: 0;
	}

	.clients-photos img {
		display: block;
		width: 100%;
		height: auto;
	}

	/* デザインではキャプション幅≒写真幅（16px・字送り0・行送り 25px）。狭い端末では写真幅に合わせて縮める */
	.clients-photos figcaption {
		margin-top: 7px;
		font-size: min(16px, 4vw);
		line-height: 1.56;
		letter-spacing: 0;
		white-space: nowrap;
	}

	/* ===== 手技を振動に ===== */
	.technique {
		margin-top: 26px;
		padding: 40px 20px 76px;
		background-color: var(--dark);
		color: #fff;
	}

	/* 354×74（手技→波形→振動器）。デザイン実測: 見出し下 38px・幅 347px（左右余白 23px）・下の説明まで 72px（393px 基準） */
	.technique-img {
		display: block;
		width: 98.3%;
		height: auto;
		margin: 38px auto 0;
	}

	.technique-flow {
		margin: 72px 0 0;
		padding: 0;
		list-style: none;
	}

	.technique-flow li + li::before {
		content: '↓';
		display: block;
		color: var(--pink-soft);
	}

	/* ===== 選べる2つのプラン ===== */
	.sets {
		padding: 49px 20px 0;
	}

	.plan + .plan {
		margin-top: 58px;
	}

	/* 393px で幅 279px。狭い端末ではセット名と価格が折り返さないよう 280px を下限にする */
	.set {
		width: 71%;
		min-width: min(100%, 280px);
		max-width: 300px;
		margin: 15px auto 0;
	}

	.set-head {
		display: flex;
		align-items: flex-end;
		justify-content: space-between;
		gap: 12px;
		padding-bottom: 4px;
		border-bottom: 1px solid #000;
		text-align: left;
	}

	.set-name {
		font-size: min(24px, 6.1vw);
		font-weight: 400;
		line-height: 1.2;
		letter-spacing: 0.05em;
		white-space: nowrap;
	}

	.set-price {
		color: var(--pink);
		font-size: min(28px, 7.1vw);
		line-height: 1;
		letter-spacing: 0.02em;
		white-space: nowrap;
	}

	.set-price small {
		font-size: min(16px, 4.1vw);
	}

	/* キャンペーン適用時の定価（取り消し線）。申込モーダルの .plan-price__was と同じ色味 */
	.set-price__was {
		display: block;
		margin-bottom: 4px;
		font-size: min(14px, 3.6vw);
		color: #b8a3ac;
		text-align: right;
	}

	/* デザイン実測（393px で 18 文字が幅 279px に収まる＝約 15.4px・字送りなし）に合わせる */
	.set-desc {
		margin-top: 8px;
		font-size: min(15.3px, 3.9vw);
		letter-spacing: 0;
	}

	.set-img {
		display: block;
		width: 100%;
		height: auto;
		margin-top: 10px;
	}

	/* ===== セット内容（プランごとの同梱品） =====
	   カード（279px）より広い 320px の一覧画像を使うため .set の外に出している */
	.set-contents {
		margin-top: 22px;
	}

	.set-contents__title {
		font-size: min(24px, 6.1vw);
		font-weight: 400;
		line-height: 1.4;
		letter-spacing: 0.02em;
	}

	.set-contents__img {
		display: block;
		width: 90.7%;
		max-width: 322px;
		height: auto;
		margin: 10px auto 0;
	}

	/* 顔マスク付プランは「通常プランセット ＋ 顔マスク・顔タオル」であることを枠で示す */
	.set-contents__base {
		position: relative;
		width: 93.8%;
		max-width: 333px;
		margin: 8px auto 0;
		padding: 4px 5px 7px;
		border: 1px solid var(--pink);
		border-radius: 20px;
	}

	.set-contents__base .set-contents__img {
		width: 100%;
		margin-top: 0;
	}

	/* 枠の左下の角にまたがるラベル */
	.set-contents__badge {
		position: absolute;
		left: 8px;
		bottom: -20px;
		padding: 10px 15px;
		border-radius: 14px;
		background-color: var(--pink);
		color: #fff;
		font-size: 13px;
		line-height: 1.25;
		letter-spacing: 0;
	}

	.set-contents__plus {
		margin-top: 8px;
		color: var(--pink);
		font-size: 24px;
		line-height: 1;
	}

	/* 顔マスク・顔タオルは素材が 213px 幅の等倍。実寸どおりに置く */
	.set-contents__img--extra {
		width: 60.3%;
		max-width: 213px;
		margin-top: 2px;
	}

	.set-contents__note {
		margin-top: 20px;
		font-size: min(16px, 4.1vw);
		line-height: 1.5;
		letter-spacing: 0;
	}

	.set-contents__note b {
		font-weight: 700;
	}

	/* ===== ご利用の流れ ===== */
	.flow {
		padding: 82px 22px 70px;
	}

	.flow-steps {
		margin: 27px 0 0;
		padding: 0;
		list-style: none;
	}

	/* カード間の灰色の下向き三角 */
	.flow-step + .flow-step::before {
		content: '';
		display: block;
		width: 44px;
		height: 18px;
		margin: 7px auto 6px;
		background-color: #d9d9d9;
		clip-path: polygon(0 0, 100% 0, 50% 100%);
	}

	.flow-card {
		display: flex;
		align-items: flex-start;
		gap: 14px;
		padding: 14px 14px 14px 12px;
		border: 1.5px solid var(--pink);
		border-radius: 22px;
		text-align: left;
	}

	.flow-num {
		flex: none;
		display: flex;
		align-items: center;
		justify-content: center;
		width: 33px;
		height: 33px;
		border-radius: 50%;
		background-color: var(--pink);
		color: #fff;
		font-size: 22px;
		line-height: 1;
	}

	.flow-text {
		flex: 1 1 0;
		min-width: 0;
	}

	/* 「到着後7日間の無料体験」が 360px 幅でも1行に収まるサイズ */
	.flow-title {
		font-size: min(24px, 6vw);
		font-weight: 400;
		line-height: 33px;
		letter-spacing: 0.02em;
		color: var(--pink);
	}

	.flow-body {
		margin-top: 4px;
	}

	.flow-body a {
		text-decoration: underline;
		text-underline-offset: 3px;
	}

	/* ===== エステのサブスク ===== */
	.subsc {
		position: relative;
		overflow: hidden;
		background-color: var(--light);
	}

	.subsc-bg {
		position: absolute;
		left: 0;
		right: 0;
		bottom: 0;
		width: 100%;
		height: auto;
		-webkit-mask-image: linear-gradient(to bottom, transparent 0%, #000 35%);
		mask-image: linear-gradient(to bottom, transparent 0%, #000 35%);
	}

	.subsc-content {
		position: relative;
		z-index: 1;
		padding: 76px 28px 115px;
	}

	.subsc-copy {
		margin-top: 52px;
	}

	.subsc-content .subsc-copy:first-of-type {
		margin-top: 45px;
	}

	/* ボタン文字: #415356 / ボタン背景: #FFFFFF(透過度80%) */
	.cta {
		display: block;
		width: 55%;
		max-width: 260px;
		margin: 92px auto 0;
		padding: 14px 0;
		border-radius: 9999px;
		background-color: rgba(255, 255, 255, 0.8);
		color: var(--dark);
		font-family: inherit;
		font-size: min(18px, 4.6vw);
		letter-spacing: 0.1em;
		transition: background-color 0.2s ease;
	}

	.cta:hover {
		background-color: rgba(255, 255, 255, 0.95);
	}

	/* ===== 解約 ===== */
	.cancel {
		padding: 56px 24px 32px;
	}

	/* #セクション名 や「解約手続き」リンクで飛んだとき、固定ヘッダーの下に見出しが隠れないようにする */
	section[id],
	.cancel :global(#cancel-portal) {
		scroll-margin-top: 72px;
	}

	/* ===== 固定ヘッダー（申込バナー） =====
	   LP カラム（max-width 480px）と同じ幅で上端に固定。申込モーダル（z-20）より下に置く。 */
	.sticky-cta {
		position: fixed;
		top: 0;
		left: 0;
		right: 0;
		z-index: 10;
		display: flex;
		align-items: center;
		gap: 12px;
		width: 100%;
		max-width: 480px;
		margin: 0 auto;
		padding: 10px 14px 10px 12px;
		padding-top: calc(10px + env(safe-area-inset-top, 0px));
		background-color: rgba(65, 83, 86, 0.96);
		backdrop-filter: blur(8px);
		-webkit-backdrop-filter: blur(8px);
		color: #fff;
		font-family: inherit;
		box-shadow: 0 6px 20px rgba(65, 83, 86, 0.28);
		transition: opacity 0.2s ease;
	}

	.sticky-cta:hover {
		opacity: 0.94;
	}

	.sticky-cta__logo {
		flex: none;
		width: 36px;
		height: 36px;
		border-radius: 50%;
	}

	.sticky-cta__label {
		flex: 1 1 0;
		font-size: min(18px, 4.6vw);
		letter-spacing: 0.04em;
		white-space: nowrap;
		text-align: center;
	}

	.sticky-cta__label em {
		font-style: normal;
		color: var(--pink-soft);
	}

	.sticky-cta__pill {
		flex: none;
		padding: 8px 14px;
		border-radius: 9999px;
		background-color: var(--pink-soft);
		color: var(--dark);
		font-size: 12px;
		letter-spacing: 0.08em;
		white-space: nowrap;
	}
</style>
