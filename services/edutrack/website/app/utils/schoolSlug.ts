/** What a visitor typed as their school's address, reduced to the slug part (`greenfield`). */
export function schoolSlug(input: string): string {
  let s = input.trim().toLowerCase();
  s = s.replace(/^https?:\/\//, '').split(/[/?#]/)[0] ?? '';
  s = s.split('.')[0] ?? '';
  return s.replace(/[^a-z0-9-]/g, '').replace(/^-+|-+$/g, '');
}
