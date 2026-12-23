import { describe, expect, it } from 'vitest';
import { existsSync, readFileSync } from 'node:fs';
import { EMERGENCY_RESOURCES } from '@/data/clinicalResources';

const app = readFileSync('src/App.tsx', 'utf8');
const header = readFileSync('src/components/Header.tsx', 'utf8');

describe('clinical atlas navigation', () => {
  it('features the existing ultrasound lab and preserves its direct route', () => {
    expect(EMERGENCY_RESOURCES).toContainEqual(expect.objectContaining({
      title: '3D Ultrasound Lab',
      path: '/ultrasound-lab',
      featured: true,
    }));
    expect(app).toContain('path="/ultrasound-lab"');
    expect(header).toContain("href: '/ultrasound-lab'");
  });

  it('does not expose CT destinations before both required imports exist', () => {
    const assetsPresent = existsSync('public/ct-atlas/index.html') && existsSync('src/components/CtAtlas.tsx');
    if (assetsPresent) {
      expect(app).toContain('<Route path="/ct-atlas" element={<CtAtlasPage atlas="ct" />} />');
      expect(app).toContain('<Route path="/abdominal-ct-atlas" element={<CtAtlasPage atlas="abdomen" />} />');
      // Only the extensionless React routes are registered; the supplied standalone document keeps /ct-atlas/index.html.
      expect(app).not.toContain('path="/ct-atlas/"');
      const ctMenuIndex = header.match(/label: 'CT Atlases',\s*items: \[([\s\S]*?)\]/);
      expect(ctMenuIndex).not.toBeNull();
      for (const path of ['/ct-atlas', '/abdominal-ct-atlas']) {
        expect(EMERGENCY_RESOURCES.some(resource => resource.path === path)).toBe(true);
        expect(ctMenuIndex?.[1]).toContain(`href: '${path}'`);
      }
      // The supplied component is used as delivered and its credits stay in the bundle.
      expect(readFileSync('src/components/CtAtlas.tsx', 'utf8')).toContain('/ct-atlas/index.html?atlas=${atlas}');
      expect(existsSync('public/ct-atlas/vendor/three-LICENSE.txt')).toBe(true);
      expect(readFileSync('src/pages/CtAtlasPage.tsx', 'utf8')).not.toContain('noindex');
      const sitemapSource = readFileSync('scripts/generate-sitemap.ts', 'utf8');
      expect(sitemapSource).toContain('"/ct-atlas", "/abdominal-ct-atlas"');
      return;
    }
    expect(app).not.toContain('path="/ct-atlas"');
    expect(app).not.toContain('path="/abdominal-ct-atlas"');
    expect(EMERGENCY_RESOURCES.some(resource => resource.path === '/ct-atlas' || resource.path === '/abdominal-ct-atlas')).toBe(false);
    expect(header).not.toContain("href: '/ct-atlas'");
    expect(header).not.toContain("href: '/abdominal-ct-atlas'");
  });
});
