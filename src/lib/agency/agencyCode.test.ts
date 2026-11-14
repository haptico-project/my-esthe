import { describe, expect, it, vi } from 'vitest';

vi.mock('$app/environment', () => ({ browser: false }));
vi.mock('$app/stores', () => ({ page: { subscribe: () => () => {} } }));
vi.mock('$lib/backendAccessor', () => ({ backendAccessor: vi.fn() }));

const { resolveAgencyCode, parseSavedAgencyCode, withAgencyCode, withAgencySource, SAVED_CODE_TTL_MS } =
	await import('./agencyCode');

const NOW = Date.UTC(2026, 10, 14);

describe('resolveAgencyCode', () => {
	it('URL のコードを最優先する', () => {
		expect(resolveAgencyCode('9323', { code: '6861', savedAt: NOW }, NOW)).toEqual({ code: '9323', source: 'url' });
	});

	it('URL に無ければ覚えていたコードを使う（規約を新しいタブで開いた・ロゴで戻った等。2026-11 実害の再発防止）', () => {
		expect(resolveAgencyCode(null, { code: '9323', savedAt: NOW - 1000 }, NOW)).toEqual({
			code: '9323',
			source: 'saved'
		});
	});

	it('どちらも無ければ本店 2139', () => {
		expect(resolveAgencyCode(null, null, NOW)).toEqual({ code: '2139', source: 'default' });
		expect(resolveAgencyCode('  ', null, NOW)).toEqual({ code: '2139', source: 'default' });
	});

	it('覚えていたコードは 90 日で失効する', () => {
		const saved = { code: '9323', savedAt: NOW - SAVED_CODE_TTL_MS - 1 };
		expect(resolveAgencyCode(null, saved, NOW)).toEqual({ code: '2139', source: 'default' });
	});
});

describe('parseSavedAgencyCode', () => {
	it('壊れた値は無し扱い', () => {
		expect(parseSavedAgencyCode(null)).toBeNull();
		expect(parseSavedAgencyCode('9323')).toBeNull();
		expect(parseSavedAgencyCode('{"code":9323}')).toBeNull();
		expect(parseSavedAgencyCode('{"code":"9323","savedAt":1}')).toEqual({ code: '9323', savedAt: 1 });
	});
});

describe('withAgencyCode', () => {
	it('サイト内リンクに店舗コードを付ける', () => {
		expect(withAgencyCode('/terms_of_service', '9323')).toBe('/terms_of_service?agencyCode=9323');
		expect(withAgencyCode('/?a=1#x', '9323')).toBe('/?a=1&agencyCode=9323#x');
		expect(withAgencyCode('/', null)).toBe('/');
	});
});

describe('withAgencySource', () => {
	it('流入元に店舗コードの出どころを添える', () => {
		expect(withAgencySource('direct, landing=/9323', 'saved')).toBe('direct, landing=/9323, agency=saved');
		expect(withAgencySource(null, 'default')).toBe('agency=default');
	});
});
