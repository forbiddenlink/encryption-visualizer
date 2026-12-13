import { describe, it, expect } from 'vitest';
import { render, screen, waitFor } from '@testing-library/react';
import { EcbImageDemo } from './EcbImageDemo';
import { fitWithin, makePadlockImage } from './ecbImageSample';

describe('EcbImageDemo', () => {
  it('renders the three labeled panels', () => {
    render(<EcbImageDemo />);
    for (const name of ['Original', 'ECB', 'CBC']) {
      expect(screen.getByRole('figure', { name: new RegExp(`^${name}`) })).toBeInTheDocument();
      expect(screen.getByRole('img', { name: `${name} image` })).toBeInTheDocument();
    }
  });

  it('offers a key button, an image upload, and the local-only note', () => {
    const { container } = render(<EcbImageDemo />);
    expect(screen.getByRole('button', { name: /new key/i })).toBeInTheDocument();
    const input = container.querySelector('input[type="file"]');
    expect(input).toHaveAttribute('accept', 'image/*');
    expect(screen.getByText(/stays in your browser/i)).toBeInTheDocument();
  });

  it('changes the demo key when New key is clicked', async () => {
    render(<EcbImageDemo />);
    const before = screen.getByText(/Demo key:/).textContent;
    screen.getByRole('button', { name: /new key/i }).click();
    await waitFor(() => expect(screen.getByText(/Demo key:/).textContent).not.toBe(before));
  });
});

describe('ecbImageSample', () => {
  it('draws a 128x128 opaque padlock with a few flat colors', () => {
    const img = makePadlockImage();
    expect(img.width).toBe(128);
    expect(img.data).toHaveLength(128 * 128 * 4);
    const colors = new Set<string>();
    for (let i = 0; i < img.data.length; i += 4) {
      expect(img.data[i + 3]).toBe(255);
      colors.add(`${img.data[i]},${img.data[i + 1]},${img.data[i + 2]}`);
    }
    expect(colors.size).toBeLessThanOrEqual(4);
  });

  it('downscales to at most 160px on the long side and never upscales', () => {
    expect(fitWithin(800, 400)).toEqual({ width: 160, height: 80 });
    expect(fitWithin(100, 50)).toEqual({ width: 100, height: 50 });
  });
});
