import { writable } from 'svelte/store';
import { browser } from '$app/environment';
import { page } from '$app/stores';
import { get } from 'svelte/store';
import { backendAccessor } from '$lib/backendAccessor';

export const agencyCode = writable<string | null>(null);

/**
 * いまの店舗コードをどこから取ったか。申込時に流入元へ `agency=<source>` として添え、
 * 「本店(2139)扱いの申込が、本当に本店のお客様か」を後から確かめられるようにする。
 * - url: 代理店の入口（/XXXX, /lp/XXXX → ?agencyCode=XXXX）から来た
 * - saved: 以前に代理店の入口から来たことを覚えていた（新しいタブ・ロゴ・規約ページ経由など）
 * - default: どちらも無いので本店扱い
 */
export type AgencyCodeSource = 'url' | 'saved' | 'default';

export const DEFAULT_AGENCY_CODE = '2139';
export const agencyCodeSource = writable<AgencyCodeSource>('default');

/** 代理店コードを覚えておく期間。代理店の紹介で来た人が後日ブックマーク等から申し込んでも代理店に付ける。 */
export const SAVED_CODE_TTL_MS = 90 * 24 * 60 * 60 * 1000;

const LOCAL_KEY = 'agencyCodeSaved';
// analytics.ts が読む既存キー。いま有効なコードを入れておく。
const SESSION_KEY = 'agencyCode';

export type SavedAgencyCode = { code: string; savedAt: number };

/**
 * 使う店舗コードを決める（純関数・テスト対象）。
 * URL のコードを最優先し、無ければ覚えていたコード、それも無ければ本店。
 * 以前は URL に無いだけで本店(2139)に戻っていたため、規約を新しいタブで開いてそこから申し込む・
 * ロゴでトップへ戻る、といった操作で代理店のお客様が本店扱いになっていた（2026-11 実害）。
 */
export function resolveAgencyCode(
	urlCode: string | null,
	saved: SavedAgencyCode | null,
	now: number
): { code: string; source: AgencyCodeSource } {
	const fromUrl = urlCode?.trim();
	if (fromUrl) return { code: fromUrl, source: 'url' };
	if (saved && saved.code.trim() && now - saved.savedAt <= SAVED_CODE_TTL_MS) {
		return { code: saved.code.trim(), source: 'saved' };
	}
	return { code: DEFAULT_AGENCY_CODE, source: 'default' };
}

/** 保存値の読み出し（壊れた値は「無し」扱い）。 */
export function parseSavedAgencyCode(raw: string | null): SavedAgencyCode | null {
	if (!raw) return null;
	try {
		const value = JSON.parse(raw);
		if (typeof value?.code === 'string' && typeof value?.savedAt === 'number') return value;
	} catch {
		// 壊れた値は無視する
	}
	return null;
}

function readSaved(): SavedAgencyCode | null {
	try {
		return parseSavedAgencyCode(localStorage.getItem(LOCAL_KEY));
	} catch {
		return null;
	}
}

function remember(code: string, source: AgencyCodeSource): void {
	try {
		sessionStorage.setItem(SESSION_KEY, code);
	} catch {
		// ストレージが使えない環境でも申込は続けられるようにする
	}
	// 覚えるのは代理店の入口から来たときだけ。本店扱い（default）で上書きしない。
	if (source !== 'url') return;
	try {
		localStorage.setItem(LOCAL_KEY, JSON.stringify({ code, savedAt: Date.now() }));
	} catch {
		// 同上
	}
}

function forgetSaved(): void {
	try {
		localStorage.removeItem(LOCAL_KEY);
	} catch {
		// 同上
	}
}

function apply(code: string, source: AgencyCodeSource): void {
	backendAccessor(`/api/v1/shop/agency?code=${encodeURIComponent(code)}`, {
		method: 'GET'
	})
		.then(() => {
			remember(code, source);
			agencyCode.set(code);
			agencyCodeSource.set(source);
		})
		.catch(() => {
			if (source === 'saved') {
				// 覚えていたコードが使えなくなっていたら忘れて本店に戻す（お客様にはアラートを出さない）
				forgetSaved();
				apply(DEFAULT_AGENCY_CODE, 'default');
				return;
			}
			alert('不正な店舗コードです。');
		});
}

/**
 * ページ読み込み時に 1 回だけ呼ぶ（+layout.svelte の onMount）。
 * 優先順位: URL の ?agencyCode → 覚えていたコード（90日）→ 本店 2139
 */
export function initAgencyCode(): void {
	if (!browser) return;
	const url = get(page).url;
	const { code, source } = resolveAgencyCode(url.searchParams.get('agencyCode'), readSaved(), Date.now());
	apply(code, source);
}

/**
 * 任意の場所から設定する場合（代理店の入口と同じ扱い＝覚える）
 */
export function setAgencyCode(code: string): void {
	if (!browser) return;
	backendAccessor(`/api/v1/shop/agency?code=${encodeURIComponent(code)}`, {
		method: 'GET'
	})
		.then(() => {
			remember(code, 'url');
			agencyCode.set(code);
			agencyCodeSource.set('url');
		})
		.catch(() => {
			alert('不正な代理店コードです。');
		});
}

/**
 * サイト内ページへのリンクに、いまの店舗コードを付ける。
 * 新しいタブで開くリンク（規約）や全読み込みの遷移（ロゴ）でもコードを引き継ぐための二重の備え。
 */
export function withAgencyCode(path: string, code: string | null): string {
	if (!code) return path;
	const hashAt = path.indexOf('#');
	const main = hashAt >= 0 ? path.slice(0, hashAt) : path;
	const hash = hashAt >= 0 ? path.slice(hashAt) : '';
	const sep = main.includes('?') ? '&' : '?';
	return `${main}${sep}agencyCode=${encodeURIComponent(code)}${hash}`;
}

/** 申込時に流入元へ添える「店舗コードの出どころ」。 */
export function withAgencySource(trafficSource: string | null, source: AgencyCodeSource): string {
	const tag = `agency=${source}`;
	return trafficSource ? `${trafficSource}, ${tag}` : tag;
}
