import { DsParagraph } from '@altinn/altinn-components';
import { useTranslation } from 'react-i18next';

import type { Permissions } from '@/dataObjects/dtos/accessPackage';
import { formatDateToNorwegian } from '@/resources/utils';
import { formatEntityDisplayName } from '@/resources/utils/reporteeUtils';

import classes from './DelegationModal.module.css';

interface LastModifiedInfoProps {
  permissions?: Permissions[];
}

export const LastModifiedInfo = ({ permissions }: LastModifiedInfoProps) => {
  const { t } = useTranslation();
  const permission = permissions?.find((p) => p.lastModified);

  if (!permission?.lastModified) {
    return null;
  }

  const date = formatDateToNorwegian(permission.lastModified);

  return (
    <DsParagraph
      data-size='sm'
      className={classes.lastModified}
    >
      {permission.lastModifiedBy
        ? t('delegation_modal.last_modified_by', {
            name: formatEntityDisplayName(permission.lastModifiedBy),
            date,
          })
        : t('delegation_modal.last_modified', { date })}
    </DsParagraph>
  );
};
