import { render, screen } from '@testing-library/react';
import { describe, it, expect } from 'vitest';
import { ProgressBar } from '../components/ProgressBar';

describe('ProgressBar Component', () => {
  it('renders percentage label when showLabel is true', () => {
    render(<ProgressBar percent={74.5} showLabel />);
    expect(screen.getByText('74.5%')).toBeInTheDocument();
    expect(screen.getByText('Utilization')).toBeInTheDocument();
  });

  it('clamps values over 100 or below 0', () => {
    const { container } = render(<ProgressBar percent={150} />);
    const bar = container.querySelector('[style*="width: 100%"]');
    expect(bar).not.toBeNull();
  });
});
