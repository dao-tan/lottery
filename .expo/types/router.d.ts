/* eslint-disable */
import * as Router from 'expo-router';

export * from 'expo-router';

declare module 'expo-router' {
  export namespace ExpoRouter {
    export interface __routes<T extends string | object = string> {
      hrefInputParams: { pathname: Router.RelativePathString, params?: Router.UnknownInputParams } | { pathname: Router.ExternalPathString, params?: Router.UnknownInputParams } | { pathname: `/../src/hooks/domain/ticket-return-counting-current-agency-report/TicketReturnCountingCurrentAgencyReportScreen`; params?: Router.UnknownInputParams; } | { pathname: `/../src/screens/ticket-return-counting-current-agency-report/TicketReturnCountingCurrentAgencyReportScreen`; params?: Router.UnknownInputParams; } | { pathname: `/_sitemap`; params?: Router.UnknownInputParams; };
      hrefOutputParams: { pathname: Router.RelativePathString, params?: Router.UnknownOutputParams } | { pathname: Router.ExternalPathString, params?: Router.UnknownOutputParams } | { pathname: `/../src/hooks/domain/ticket-return-counting-current-agency-report/TicketReturnCountingCurrentAgencyReportScreen`; params?: Router.UnknownOutputParams; } | { pathname: `/../src/screens/ticket-return-counting-current-agency-report/TicketReturnCountingCurrentAgencyReportScreen`; params?: Router.UnknownOutputParams; } | { pathname: `/_sitemap`; params?: Router.UnknownOutputParams; };
      href: Router.RelativePathString | Router.ExternalPathString | `/../src/hooks/domain/ticket-return-counting-current-agency-report/TicketReturnCountingCurrentAgencyReportScreen${`?${string}` | `#${string}` | ''}` | `/../src/screens/ticket-return-counting-current-agency-report/TicketReturnCountingCurrentAgencyReportScreen${`?${string}` | `#${string}` | ''}` | `/_sitemap${`?${string}` | `#${string}` | ''}` | { pathname: Router.RelativePathString, params?: Router.UnknownInputParams } | { pathname: Router.ExternalPathString, params?: Router.UnknownInputParams } | { pathname: `/../src/hooks/domain/ticket-return-counting-current-agency-report/TicketReturnCountingCurrentAgencyReportScreen`; params?: Router.UnknownInputParams; } | { pathname: `/../src/screens/ticket-return-counting-current-agency-report/TicketReturnCountingCurrentAgencyReportScreen`; params?: Router.UnknownInputParams; } | { pathname: `/_sitemap`; params?: Router.UnknownInputParams; };
    }
  }
}
