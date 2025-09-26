export type ContentDoc = {
  _id: string;
  key: string;
  kind: string;
  locale: string;
  title: string;
  data: unknown;
  isPublished: boolean;
  publishedAt: string | null;
  createdAt: string;
  updatedAt: string;
};

export type ApiListResponse<T> = {
  ok: boolean;
  data: T[];
  error?: string;
};

export type ApiItemResponse<T> = {
  ok: boolean;
  data: T;
  error?: string;
};

const BASE_URL = (import.meta as any).env?.VITE_API_URL ?? 'http://localhost:4000';

export async function getByKey(key: string, resolve: boolean = false): Promise<ContentDoc> {
  const url = new URL(`/api/texts/by-key/${encodeURIComponent(key)}`, BASE_URL);
  if (resolve) {
    url.searchParams.set('resolve', '1');
  }
  const res = await fetch(url.toString(), { method: 'GET' });
  const json: ApiItemResponse<ContentDoc> = await res.json();
  if (!json.ok) {
    const msg = json.error ? json.error : `Failed to fetch key ${key}`;
    throw new Error(msg);
  }
  return json.data;
}

export async function getManyByKeys(
  keys: string[],
  resolve: boolean = false,
): Promise<ContentDoc[]> {
  if (!Array.isArray(keys) || keys.length === 0) {
    return [];
  }
  const url = new URL(`/api/texts/keys`, BASE_URL);
  url.searchParams.set('keys', keys.join(','));
  if (resolve) {
    url.searchParams.set('resolve', '1');
  }
  const res = await fetch(url.toString(), { method: 'GET' });
  const json: ApiListResponse<ContentDoc> = await res.json();
  if (!json.ok) {
    const msg = json.error ? json.error : 'Failed to fetch keys';
    throw new Error(msg);
  }
  return json.data;
}

export async function listContent(params?: {
  q?: string;
  locale?: string;
  kind?: string;
  prefix?: string;
  published?: '0' | '1';
  resolve?: boolean;
}): Promise<ContentDoc[]> {
  const url = new URL(`/api/texts`, BASE_URL);
  if (params?.q) url.searchParams.set('q', params.q);
  if (params?.locale) url.searchParams.set('locale', params.locale);
  if (params?.kind) url.searchParams.set('kind', params.kind);
  if (params?.prefix) url.searchParams.set('prefix', params.prefix);
  if (params?.published) url.searchParams.set('published', params.published);
  if (params?.resolve) url.searchParams.set('resolve', '1');

  const res = await fetch(url.toString(), { method: 'GET' });
  const json: ApiListResponse<ContentDoc> = await res.json();
  if (!json.ok) {
    const msg = json.error ? json.error : 'Failed to list content';
    throw new Error(msg);
  }
  return json.data;
}
