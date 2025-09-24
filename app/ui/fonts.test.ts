import { kunsthausDin } from '@/app/ui/fonts';

// Mock Next.js localFont
jest.mock('next/font/local', () => {
  return jest.fn(() => ({
    className: 'mocked-kunsthaus-din-class',
    style: {
      fontFamily: 'KunsthausDIN, -apple-system, BlinkMacSystemFont, sans-serif',
    },
    variable: '--font-kunsthaus-din',
  }));
});

describe('Fonts Configuration', () => {
  describe('kunsthausDin font', () => {
    it('should be properly configured', () => {
      expect(kunsthausDin).toBeDefined();
      expect(kunsthausDin.className).toBe('mocked-kunsthaus-din-class');
      expect(kunsthausDin.style).toBeDefined();
      expect(kunsthausDin.style.fontFamily).toContain('KunsthausDIN');
    });

    it('should have all required font weight variants', async () => {
      const mockLocalFont = jest.mocked(await import('next/font/local'));
      expect(mockLocalFont).toHaveBeenCalledWith({
        src: [
          {
            path: './fonts/KunsthausDIN_OT-Bold.otf',
            weight: 'bold',
          },
          {
            path: './fonts/KunsthausDIN_OT-BoldItalic.otf',
            weight: 'bold',
            style: 'italic',
          },
          {
            path: './fonts/KunsthausDIN_OT-Light.otf',
            weight: '200',
          },
          {
            path: './fonts/KunsthausDIN_OT-LightItalic.otf',
            weight: '200',
            style: 'italic',
          },
          {
            path: './fonts/KunsthausDIN_OT-Medium.otf',
            weight: '400',
          },
          {
            path: './fonts/KunsthausDIN_OT-MediumItalic.otf',
            weight: '400',
            style: 'italic',
          },
          {
            path: './fonts/KunsthausDIN_OT-Regular.otf',
            weight: '500',
          },
          {
            path: './fonts/KunsthausDIN_OT-RegularItalic.otf',
            weight: '500',
            style: 'italic',
          },
        ],
      });
    });

    it('should export font object with expected properties', () => {
      expect(kunsthausDin).toHaveProperty('className');
      expect(kunsthausDin).toHaveProperty('style');

      expect(typeof kunsthausDin.className).toBe('string');
      expect(typeof kunsthausDin.style).toBe('object');
      expect(kunsthausDin.style).toHaveProperty('fontFamily');
    });

    it('should be usable in component className', () => {
      const className = kunsthausDin.className;
      expect(className).toBeTruthy();
      expect(typeof className).toBe('string');
      expect(className.length).toBeGreaterThan(0);
    });

    it('should be usable in CSS-in-JS', () => {
      const fontFamily = kunsthausDin.style.fontFamily;
      expect(fontFamily).toBeTruthy();
      expect(typeof fontFamily).toBe('string');
      expect(fontFamily).toContain('KunsthausDIN');
    });
  });

  describe('font configuration structure', () => {
    it('should include all weight variants', async () => {
      const mockLocalFont = jest.mocked(await import('next/font/local'));
      const callArgs = (mockLocalFont as jest.MockedFunction<any>).mock.calls[0][0];

      expect(callArgs.src).toHaveLength(8);

      const weights = callArgs.src.map((font: any) => font.weight);
      const expectedWeights = ['bold', '200', '400', '500'];

      expectedWeights.forEach(weight => {
        expect(weights).toContain(weight);
      });
    });

    it('should include italic variants', async () => {
      const mockLocalFont = jest.mocked(await import('next/font/local'));
      const callArgs = (mockLocalFont as jest.MockedFunction<any>).mock.calls[0][0];

      const italicFonts = callArgs.src.filter((font: any) => font.style === 'italic');
      expect(italicFonts).toHaveLength(4);

      const italicWeights = italicFonts.map((font: any) => font.weight);
      expect(italicWeights).toContain('bold');
      expect(italicWeights).toContain('200');
      expect(italicWeights).toContain('400');
      expect(italicWeights).toContain('500');
    });

    it('should have correct file paths', async () => {
      const mockLocalFont = jest.mocked(await import('next/font/local'));
      const callArgs = (mockLocalFont as jest.MockedFunction<any>).mock.calls[0][0];

      callArgs.src.forEach((font: any) => {
        expect(font.path).toMatch(/^\.\/fonts\/KunsthausDIN_OT-.*\.otf$/);
        expect(font.path).toContain('KunsthausDIN_OT');
        expect(font.path.endsWith('.otf')).toBe(true);
      });
    });

    it('should maintain consistent naming convention', async () => {
      const mockLocalFont = jest.mocked(await import('next/font/local'));
      const callArgs = (mockLocalFont as jest.MockedFunction<any>).mock.calls[0][0];

      const expectedFiles = [
        './fonts/KunsthausDIN_OT-Bold.otf',
        './fonts/KunsthausDIN_OT-BoldItalic.otf',
        './fonts/KunsthausDIN_OT-Light.otf',
        './fonts/KunsthausDIN_OT-LightItalic.otf',
        './fonts/KunsthausDIN_OT-Medium.otf',
        './fonts/KunsthausDIN_OT-MediumItalic.otf',
        './fonts/KunsthausDIN_OT-Regular.otf',
        './fonts/KunsthausDIN_OT-RegularItalic.otf',
      ];

      const actualFiles = callArgs.src.map((font: any) => font.path);
      expect(actualFiles.toSorted()).toEqual(expectedFiles.toSorted());
    });
  });
});
