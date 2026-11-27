import React from 'react';
import { BerkaosLogo } from '@/components/Icons/BerkaosLogo';
import { FormattedMessage as T } from '@/components';

export default function DashboardErrorBoundary() {
  return (
    <div className="dashboard__error-boundary">
      <h1>
        <T id={'sorry_about_that_something_went_wrong'} />
      </h1>
      <p>
        <T id={'if_the_problem_stuck_please_contact_us_as_soon_as_possible'} />
      </p>
      <BerkaosLogo height={30} />
    </div>
  );
}
