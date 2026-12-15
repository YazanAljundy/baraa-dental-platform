// All reads from the database (published content only).
import { supabase } from './supabase.js';

const cache = new Map();
const once = (key, fn) => {
  if (!cache.has(key)) cache.set(key, fn().catch((error) => { cache.delete(key); throw error; }));
  return cache.get(key);
};
export const clearCache = () => cache.clear();

const unwrap = ({ data, error }) => {
  if (error) throw error;
  return data;
};
const byPosition = (list) => [...(list ?? [])].sort((a, b) => (a.position ?? 0) - (b.position ?? 0));
const withSortedImages = (row) => ({ ...row, content_images: byPosition(row.content_images) });

const listPublished = (table, extra = (q) => q) =>
  once(table, async () => {
    // Always filter on status explicitly (RLS is the safety net, not the only guard).
    const query = extra(
      supabase.from(table).select('*, content_images(*)').eq('status', 'published').order('created_at', { ascending: false }),
    );
    return unwrap(await query).map(withSortedImages);
  });

export const fetchProfiles = () =>
  once('profiles', async () =>
    unwrap(await supabase.from('profiles').select('*').eq('status', 'published').order('created_at', { ascending: false })),
  );

export const fetchCases = () => listPublished('clinical_cases', (q) => q.eq('consent', true));
export const fetchPracticalWorks = () => listPublished('practical_works');
export const fetchProjects = () => listPublished('academic_projects');

export const fetchSettings = () =>
  once('settings', async () =>
    unwrap(await supabase.from('website_settings').select('*').eq('slug', 'main').eq('status', 'published').maybeSingle()),
  );

export async function fetchCaseBySlug(slug) {
  const row = unwrap(
    await supabase
      .from('clinical_cases')
      .select('*, content_images(*)')
      .eq('slug', slug)
      .eq('status', 'published')
      .eq('consent', true)
      .maybeSingle(),
  );
  return row ? withSortedImages(row) : null;
}

/** Wrap a promise so one failing section doesn't break the whole page. */
export const safe = (promise) =>
  promise.then(
    (data) => ({ ok: true, data }),
    (error) => {
      console.error(error);
      return { ok: false, data: null, error };
    },
  );

export const fetchTexts = () =>
  once('texts', async () => unwrap(await supabase.from('site_texts').select('key, value')));

/** One published practical work or academic project by slug. */
export async function fetchItemBySlug(table, slug) {
  if (!['practical_works', 'academic_projects'].includes(table)) return null;
  const row = unwrap(
    await supabase.from(table).select('*, content_images(*)').eq('slug', slug).eq('status', 'published').maybeSingle(),
  );
  return row ? withSortedImages(row) : null;
}
