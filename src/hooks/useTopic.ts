import { useQuery } from '@tanstack/react-query';
import { getTopic, getChildTopics } from '../lib/topicsApi';

export function useTopic(slug: string | undefined, parentSlug?: string) {
  return useQuery({
    queryKey: ['topic', parentSlug || null, slug],
    queryFn: () => (slug ? getTopic(slug, parentSlug) : null),
    enabled: Boolean(slug),
    staleTime: 5 * 60 * 1000,
  });
}

export function useChildTopics(parentSlug: string | undefined) {
  return useQuery({
    queryKey: ['childTopics', parentSlug],
    queryFn: () => (parentSlug ? getChildTopics(parentSlug) : []),
    enabled: Boolean(parentSlug),
    staleTime: 5 * 60 * 1000,
  });
}
