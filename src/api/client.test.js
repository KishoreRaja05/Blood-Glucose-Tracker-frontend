import { afterEach, describe, expect, it, vi } from 'vitest';

async function loadClient(apiUrl) {
  vi.resetModules();
  vi.stubEnv('VITE_API_URL', apiUrl);
  return import('./client');
}

describe('API base URL normalization', () => {
  afterEach(() => {
    vi.unstubAllEnvs();
    vi.unstubAllGlobals();
  });

  it.each([
    ['http://localhost:8003/api', 'http://localhost:8003/api'],
    ['http://localhost:8003/api/', 'http://localhost:8003/api'],
    ['https://sweety-api-b7np.onrender.com', 'https://sweety-api-b7np.onrender.com/api'],
    ['https://sweety-api-b7np.onrender.com/', 'https://sweety-api-b7np.onrender.com/api'],
    ['https://sweety-api-b7np.onrender.com/api', 'https://sweety-api-b7np.onrender.com/api'],
  ])('resolves %s to %s', async (configuredUrl, expectedBase) => {
    const fetchMock = vi.fn().mockResolvedValue({
      ok: true,
      json: async () => ({}),
    });
    vi.stubGlobal('fetch', fetchMock);

    const { authApi } = await loadClient(configuredUrl);
    await authApi.me();

    expect(fetchMock).toHaveBeenCalledWith(
      `${expectedBase}/auth/me`,
      expect.anything()
    );
  });
});

describe('readingsApi.list query parameters', () => {
  afterEach(() => {
    vi.unstubAllEnvs();
    vi.unstubAllGlobals();
  });

  it('includes date range, slot, value range, and pagination filters', async () => {
    const fetchMock = vi.fn().mockResolvedValue({
      ok: true,
      json: async () => ({ readings: [], pagination: {} }),
    });
    vi.stubGlobal('fetch', fetchMock);

    const { readingsApi } = await loadClient('http://localhost:8003/api');
    await readingsApi.list({
      from: '2026-12-01',
      to: '2026-12-18',
      slot: 'After lunch',
      minValue: 100,
      maxValue: 200,
      page: 2,
      limit: 5,
    });

    const requestedUrl = fetchMock.mock.calls[0][0];
    const url = new URL(requestedUrl);
    expect(url.pathname).toBe('/api/readings');
    expect(Object.fromEntries(url.searchParams.entries())).toEqual({
      from: '2026-12-01',
      to: '2026-12-18',
      slot: 'After lunch',
      minValue: '100',
      maxValue: '200',
      page: '2',
      limit: '5',
    });
  });
});

describe('doctorApi read-only query parameters', () => {
  afterEach(() => {
    vi.unstubAllEnvs();
    vi.unstubAllGlobals();
  });

  it('sends patient and filter parameters to readings and analytics', async () => {
    const fetchMock = vi.fn().mockResolvedValue({
      ok: true,
      json: async () => ({}),
    });
    vi.stubGlobal('fetch', fetchMock);

    const { doctorApi } = await loadClient('http://localhost:8003/api');
    const params = {
      patientId: 2,
      from: '2026-12-01',
      to: '2026-12-18',
      slot: 'After lunch',
      minValue: 100,
      maxValue: 200,
    };
    await doctorApi.listReadings({ ...params, page: 1, limit: 5 });
    await doctorApi.getAnalytics(params);

    const readingsUrl = new URL(fetchMock.mock.calls[0][0]);
    const analyticsUrl = new URL(fetchMock.mock.calls[1][0]);
    expect(readingsUrl.pathname).toBe('/api/doctor/readings');
    expect(analyticsUrl.pathname).toBe('/api/doctor/analytics');
    expect(Object.fromEntries(readingsUrl.searchParams.entries())).toEqual({
      patientId: '2',
      from: '2026-12-01',
      to: '2026-12-18',
      slot: 'After lunch',
      minValue: '100',
      maxValue: '200',
      page: '1',
      limit: '5',
    });
    expect(Object.fromEntries(analyticsUrl.searchParams.entries())).toEqual({
      patientId: '2',
      from: '2026-12-01',
      to: '2026-12-18',
      slot: 'After lunch',
      minValue: '100',
      maxValue: '200',
    });
  });
});
