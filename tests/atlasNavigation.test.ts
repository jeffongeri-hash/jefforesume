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
      expect(app).toContain('path="/ct-atlas"');
      expect(app).toContain('path="/abdominal-ct-atlas"');
      return;
    }
    expect(app).not.toContain('path="/ct-atlas"');
    expect(app).not.toContain('path="/abdominal-ct-atlas"');
    expect(EMERGENCY_RESOURCES.some(resource => resource.path === '/ct-atlas' || resource.path === '/abdominal-ct-atlas')).toBe(false);
    expect(header).not.toContain("href: '/ct-atlas'");
    expect(header).not.toContain("href: '/abdominal-ct-atlas'");
  });
});
