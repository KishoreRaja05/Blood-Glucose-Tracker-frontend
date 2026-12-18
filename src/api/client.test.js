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
