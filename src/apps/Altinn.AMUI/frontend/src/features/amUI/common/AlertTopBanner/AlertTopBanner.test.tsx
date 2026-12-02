import { render, screen } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import { AlertTopBanner, isWithinAlertPeriod } from './AlertTopBanner';

vi.mock('react-i18next', () => ({
  useTranslation: () => ({
    t: (key: string) => key,
    i18n: { resolvedLanguage: 'no_nb', language: 'no_nb' },
  }),
  Trans: ({ i18nKey }: { i18nKey: string }) => i18nKey,
}));

const duringTest = new Date('2026-12-08T12:00:00+01:00');

describe('AlertTopBanner', () => {
  beforeEach(() => {
    window.featureFlags = { showAlertTopBanner: true } as Window['featureFlags'];
    vi.useFakeTimers();
    vi.setSystemTime(duringTest);
  });

  afterEach(() => {
    vi.useRealTimers();
  });

  it('shows the alert on the 8th of December when the flag is on', () => {
    render(<AlertTopBanner />);

    expect(screen.getByTestId('alert-top-banner')).toBeInTheDocument();
    expect(screen.getByText('alert_top_banner.heading')).toBeInTheDocument();
    expect(screen.getByText('alert_top_banner.content')).toBeInTheDocument();
  });

  it('shows nothing when the flag is off', () => {
    window.featureFlags = { showAlertTopBanner: false } as Window['featureFlags'];

    render(<AlertTopBanner />);

    expect(screen.queryByTestId('alert-top-banner')).toBeNull();
  });

  it('shows nothing outside the 8th of December', () => {
    vi.setSystemTime(new Date('2026-12-09T00:00:00+01:00'));

    render(<AlertTopBanner />);

    expect(screen.queryByTestId('alert-top-banner')).toBeNull();
  });
});

describe('isWithinAlertPeriod', () => {
  it.each([
    ['just before midnight on the 7th', '2026-12-07T23:59:59+01:00', false],
    ['midnight at the start of the 8th', '2026-12-08T00:00:00+01:00', true],
    ['midday on the 8th', '2026-12-08T12:00:00+01:00', true],
    ['just before midnight on the 8th', '2026-12-08T23:59:59+01:00', true],
    ['midnight at the end of the 8th', '2026-12-09T00:00:00+01:00', false],
  ])('%s', (_label, iso, expected) => {
    expect(isWithinAlertPeriod(new Date(iso))).toBe(expected);
  });
});
