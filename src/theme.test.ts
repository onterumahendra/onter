import { describe, expect, it } from 'vite-plus/test';
import { brand } from './branding';
import { createAppTheme } from './theme';

describe('app theme', () => {
  it('uses the configured palette for the selected primary theme', () => {
    expect(createAppTheme('blue').colors).toHaveProperty('blue', brand.themePalettes.blue);
    expect(createAppTheme('red').colors).toHaveProperty('blue', brand.themePalettes.red);
    expect(createAppTheme('red').other).toHaveProperty('btnPrimary', brand.themePalettes.red[5]);
    expect(createAppTheme('green').colors).toHaveProperty('blue', brand.themePalettes.green);
    expect(createAppTheme('green').other).toHaveProperty('btnPrimary', brand.themePalettes.green[5]);
  });
});
