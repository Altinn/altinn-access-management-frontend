import * as React from 'react';
import { useTranslation } from 'react-i18next';
import { Link } from 'react-router';
import { DsLink, DsParagraph } from '@altinn/altinn-components';

import { useSearchQuery } from '@/rtk/features/accessPackageApi';
import { useGetIsAdminQuery } from '@/rtk/features/userInfoApi';

interface ResourcePackagesProps {
  resourceIdentifier: string;
}

export const ResourcePackages = ({ resourceIdentifier }: ResourcePackagesProps) => {
  const { t, i18n } = useTranslation();
  const { data: isAdmin } = useGetIsAdminQuery();
  const { data: accessAreas } = useSearchQuery({
    searchString: '',
    language: i18n.language,
    typeName: '',
  });

  const packages =
    accessAreas
      ?.flatMap((area) => area.accessPackages)
      .filter((pkg) => pkg.resources.some((r) => r.identifier === resourceIdentifier)) ?? [];

  if (packages.length === 0) {
    return null;
  }

  return (
    <DsParagraph>
      {t('common.belongs_to_package', { count: packages.length })}{' '}
      {packages.map((pkg, index) => (
        <React.Fragment key={pkg.id}>
          {index > 0 && ', '}
          {isAdmin ? (
            <DsLink asChild>
              <Link to={`/poa-overview/access-package/${pkg.id}`}>{pkg.name}</Link>
            </DsLink>
          ) : (
            pkg.name
          )}
        </React.Fragment>
      ))}
    </DsParagraph>
  );
};
