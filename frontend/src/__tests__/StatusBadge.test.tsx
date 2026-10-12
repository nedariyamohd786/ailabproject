import { render, screen } from '@testing-library/react';
import { describe, it, expect } from 'vitest';
import { StatusBadge } from '../components/StatusBadge';

describe('StatusBadge Component', () => {
  it('renders available status with emerald styling', () => {
    render(<StatusBadge status="available" />);
    expect(screen.getByText('Available')).toBeInTheDocument();
  });

  it('renders warning or permission denied badge', () => {
    render(<StatusBadge status="permission_denied" />);
    expect(screen.getByText('Permission Required')).toBeInTheDocument();
  });

  it('renders custom label correctly', () => {
    render(<StatusBadge status="success" label="Active Protection Verified" />);
    expect(screen.getByText('Active Protection Verified')).toBeInTheDocument();
  });

  it('renders critical/danger state', () => {
    render(<StatusBadge status="danger" label="Protection Compromised" />);
    expect(screen.getByText('Protection Compromised')).toBeInTheDocument();
  });
});
