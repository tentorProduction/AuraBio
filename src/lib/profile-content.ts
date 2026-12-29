/** Empty pages stay out of search results until their owner adds a bio or a link. */
export const hasProfileContent = (profile: { bio?: string | null; links?: unknown[] | null }) => Boolean(profile.bio?.trim() || profile.links?.length);
