import { render, screen, fireEvent } from '@testing-library/react';
import { describe, it, expect, vi } from 'vitest';
import { Header } from '../components/Header';

describe('Header Component', () => {
  it('renders hostname, online status, and refresh button', () => {
    const onManualRefresh = vi.fn();
    const setAutoRefreshInterval = vi.fn();
    const setIsDarkMode = vi.fn();

    render(
      <Header
        hostname="MY-TEST-LAPTOP"
        osName="Windows"
        isInternetReachable={true}
        isRefreshing={false}
        autoRefreshInterval={3000}
        setAutoRefreshInterval={setAutoRefreshInterval}
        onManualRefresh={onManualRefresh}
        lastUpdated="2026-10-12T06:00:00Z"
        isDarkMode={true}
        setIsDarkMode={setIsDarkMode}
        isElevatedAdmin={true}
      />
    );

    expect(screen.getByText('MY-TEST-LAPTOP')).toBeInTheDocument();
    expect(screen.getByText('Internet Online')).toBeInTheDocument();
    expect(screen.getByText('ADMIN')).toBeInTheDocument();

    const refreshBtn = screen.getByTitle('Manual Refresh');
    fireEvent.click(refreshBtn);
    expect(onManualRefresh).toHaveBeenCalled();
  });
});
