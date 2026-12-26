import { describe, expect, it } from 'vite-plus/test';
import { resolveBrandProfile } from './profiles';

describe('brand profiles', () => {
  it('uses the Onter profile by default and exposes the theme palette', () => {
    const profile = resolveBrandProfile();

    expect(profile.id).toBe('onter');
    expect(profile.themePalettes.blue[5]).toBe('#2563EB');
    expect(profile.themePalettes.red[5]).toBe('#DC2626');
    expect(profile.themePalettes.green[5]).toBe('#15803D');
    expect(profile.accentPalette[5]).toBe('#14B8A6');
  });

  it('rejects unknown build-time brand ids', () => {
    expect(() => resolveBrandProfile('unknown-vendor')).toThrow('Unknown brand profile');
  });
});
