import { describe, expect, it } from 'vitest';
import { schoolSlug } from '~/utils/schoolSlug';

describe('schoolSlug', () => {
  it('keeps a plain short name', () => {
    expect(schoolSlug('greenfield')).toBe('greenfield');
  });

  it('lowercases and drops characters an address cannot have', () => {
    expect(schoolSlug('  Bright Future! ')).toBe('brightfuture');
  });

  it('takes the school out of a pasted address', () => {
    expect(schoolSlug('https://greenfield.edutrack.ng/parent')).toBe('greenfield');
    expect(schoolSlug('greenfield.edutrack.ng')).toBe('greenfield');
  });

  it('trims hyphens from the ends but keeps them inside', () => {
    expect(schoolSlug('-st-annes-')).toBe('st-annes');
  });

  it('is empty when nothing usable was typed', () => {
    expect(schoolSlug('   ')).toBe('');
  });
});
