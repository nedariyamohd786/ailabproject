import { render, screen, fireEvent } from '@testing-library/react';
import { describe, it, expect, vi } from 'vitest';
import { Sidebar } from '../components/Sidebar';

describe('Sidebar Component', () => {
  it('renders IANT infrastructure navigation tabs', () => {
    const onSelectTab = vi.fn();
    const onToggleCollapse = vi.fn();
    render(
      <Sidebar
        activeTab="lab-topology"
        onSelectTab={onSelectTab}
        isCollapsed={false}
        onToggleCollapse={onToggleCollapse}
      />
    );

    expect(screen.getByText('IANT Lab Topology')).toBeInTheDocument();
    expect(screen.getByText('Network Info')).toBeInTheDocument();
    expect(screen.getByText('Network Audit')).toBeInTheDocument();
  });

  it('triggers onSelectTab when a tab is clicked', () => {
    const onSelectTab = vi.fn();
    const onToggleCollapse = vi.fn();
    render(
      <Sidebar
        activeTab="lab-topology"
        onSelectTab={onSelectTab}
        isCollapsed={false}
        onToggleCollapse={onToggleCollapse}
      />
    );

    fireEvent.click(screen.getByText('Network Info'));
    expect(onSelectTab).toHaveBeenCalledWith('network-info');
  });

  it('triggers onToggleCollapse when collapse button is clicked', () => {
    const onSelectTab = vi.fn();
    const onToggleCollapse = vi.fn();
    render(
      <Sidebar
        activeTab="lab-topology"
        onSelectTab={onSelectTab}
        isCollapsed={false}
        onToggleCollapse={onToggleCollapse}
      />
    );

    fireEvent.click(screen.getByTitle('Collapse sidebar'));
    expect(onToggleCollapse).toHaveBeenCalledTimes(1);
  });
});

