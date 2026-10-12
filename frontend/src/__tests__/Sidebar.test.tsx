import { render, screen, fireEvent } from '@testing-library/react';
import { describe, it, expect, vi } from 'vitest';
import { Sidebar } from '../components/Sidebar';

describe('Sidebar Component', () => {
  it('renders IANT infrastructure and host navigation tabs', () => {
    const setCurrentTab = vi.fn();
    const setIsOpen = vi.fn();
    render(
      <Sidebar
        currentTab="labs"
        setCurrentTab={setCurrentTab}
        isOpen={true}
        setIsOpen={setIsOpen}
      />
    );

    expect(screen.getByText('4 Labs Dashboard')).toBeInTheDocument();
    expect(screen.getByText('Network Topology')).toBeInTheDocument();
    expect(screen.getByText('Host Overview')).toBeInTheDocument();
    expect(screen.getByText('System & CPU/RAM')).toBeInTheDocument();
    expect(screen.getByText('Running Processes')).toBeInTheDocument();
  });

  it('triggers setCurrentTab when a tab is clicked', () => {
    const setCurrentTab = vi.fn();
    const setIsOpen = vi.fn();
    render(
      <Sidebar
        currentTab="labs"
        setCurrentTab={setCurrentTab}
        isOpen={true}
        setIsOpen={setIsOpen}
      />
    );

    fireEvent.click(screen.getByText('Network Topology'));
    expect(setCurrentTab).toHaveBeenCalledWith('topology');
  });
});
