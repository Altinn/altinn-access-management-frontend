import { afterEach, describe, expect, it } from 'vitest';

import { getAltinnStartPageUrl, getInfoPortalLink } from './pathUtils';

// The test host is not a known environment, so links resolve to the production info portal
const INFO_PORTAL = 'https://info.altinn.no/';

const clearLanguageCookie = () => {
  document.cookie = 'selectedLanguage=; expires=Thu, 01 Jan 1970 00:00:00 GMT; path=/';
};

describe('getInfoPortalLink', () => {
  afterEach(clearLanguageCookie);

  it('builds language specific paths', () => {
    expect(getInfoPortalLink('accessManagementHelp', 'no_nb')).toBe(
      `${INFO_PORTAL}hjelp/tilgang-og-fullmakt/`,
    );
    expect(getInfoPortalLink('accessManagementHelp', 'no_nn')).toBe(
      `${INFO_PORTAL}nn/hjelp/tilgang-og-fullmakt/`,
    );
    expect(getInfoPortalLink('accessManagementHelp', 'en')).toBe(
      `${INFO_PORTAL}en/help/access-and-power-of-attorney/`,
    );
  });

  it('accepts both i18n and LanguageCode style language codes', () => {
    expect(getInfoPortalLink('help', 'nn')).toBe(getInfoPortalLink('help', 'no_nn'));
    expect(getInfoPortalLink('help', 'nb')).toBe(getInfoPortalLink('help', 'no_nb'));
  });

  it('falls back to the selectedLanguage cookie, then to bokmål', () => {
    expect(getInfoPortalLink('formsOverview')).toBe(`${INFO_PORTAL}skjemaoversikt/`);
    document.cookie = 'selectedLanguage=en; path=/';
    expect(getInfoPortalLink('formsOverview')).toBe(`${INFO_PORTAL}en/forms-overview/`);
  });
});

describe('getAltinnStartPageUrl', () => {
  it('adds the language prefix for nynorsk and english only', () => {
    expect(getAltinnStartPageUrl('no_nb')).toBe(INFO_PORTAL);
    expect(getAltinnStartPageUrl('no_nn')).toBe(`${INFO_PORTAL}nn/`);
    expect(getAltinnStartPageUrl('en')).toBe(`${INFO_PORTAL}en/`);
  });
});
