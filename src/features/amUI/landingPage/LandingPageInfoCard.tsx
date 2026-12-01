import { DsDetails, DsLink, DsParagraph, DsSkeleton } from '@altinn/altinn-components';
import { useTranslation } from 'react-i18next';

import classes from './LandingPage.module.css';

interface LandingPageInfoCardProps {
  isLoading: boolean;
  isOrganization: boolean;
}

export const LandingPageInfoCard = ({ isLoading, isOrganization }: LandingPageInfoCardProps) => {
  const { t } = useTranslation();
  const textKey = isOrganization ? 'org' : 'priv';

  return (
    <div
      className='ds-card'
      data-color='warning'
      data-variant='tinted'
    >
      {isLoading ? (
        <DsSkeleton
          variant='rectangle'
          height={23}
          width='100%'
        />
      ) : (
        <DsDetails>
          <DsDetails.Summary className={classes.landingPageAlertSummary}>
            {t(`landing_page.alert_heading_${textKey}`)}
          </DsDetails.Summary>
          <DsDetails.Content>
            <div className={classes.landingPageAlert}>
              <DsParagraph data-size='sm'>{t(`landing_page.alert_body_${textKey}_p1`)}</DsParagraph>
              <DsParagraph data-size='sm'>{t(`landing_page.alert_body_${textKey}_p2`)}</DsParagraph>
              <DsLink
                href={t('landing_page.alert_link_href')}
                target='_blank'
                rel='noreferrer'
                data-size='sm'
              >
                {t('landing_page.alert_link')}
              </DsLink>
            </div>
          </DsDetails.Content>
        </DsDetails>
      )}
    </div>
  );
};
