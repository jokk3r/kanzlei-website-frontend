import { useQuery, UseQueryResult } from '@tanstack/react-query';
import { ContentDoc, getByKey, getManyByKeys } from '../api/content';

export function useContentByKey(
  key: string,
  resolve: boolean = true,
): UseQueryResult<ContentDoc, Error> {
  return useQuery<ContentDoc, Error>({
    queryKey: ['content', 'by-key', key, resolve ? 'resolve' : 'raw'],
    queryFn: () => getByKey(key, resolve),
  });
}

export function useContentMany(
  keys: string[],
  resolve: boolean = true,
): UseQueryResult<ContentDoc[], Error> {
  return useQuery<ContentDoc[], Error>({
    queryKey: ['content', 'many', keys.join('|'), resolve ? 'resolve' : 'raw'],
    queryFn: () => getManyByKeys(keys, resolve),
    enabled: Array.isArray(keys) && keys.length > 0,
  });
}

export function useSiteSettings(): UseQueryResult<ContentDoc, Error> {
  return useContentByKey('site.settings', false);
}

export function useHero(): UseQueryResult<ContentDoc, Error> {
  return useContentByKey('component.hero', true);
}

export function useAboutSections(): UseQueryResult<ContentDoc, Error> {
  return useContentByKey('component.about.sections', true);
}

export function useStats(): UseQueryResult<ContentDoc, Error> {
  return useContentByKey('component.stats', false);
}

export function useTeam(): UseQueryResult<ContentDoc, Error> {
  return useContentByKey('collection.team', false);
}

export function useServices(): UseQueryResult<ContentDoc, Error> {
  return useContentByKey('collection.services', false);
}

export function useFAQ(): UseQueryResult<ContentDoc, Error> {
  return useContentByKey('collection.faq', false);
}

export function useContacts(): UseQueryResult<ContentDoc, Error> {
  return useContentByKey('page.contacts', true);
}

export function useDatenschutz(): UseQueryResult<ContentDoc, Error> {
  return useContentByKey('page.datenschutz', false);
}

export function useKurioses(): UseQueryResult<ContentDoc, Error> {
  return useContentByKey('page.kurioses', false);
}

export function useImpressum(): UseQueryResult<ContentDoc, Error> {
  return useContentByKey('page.impressum', false);
}
