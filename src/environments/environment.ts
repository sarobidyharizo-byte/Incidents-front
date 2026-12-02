// This file can be replaced during build by using the `fileReplacements` array.
// `ng build` replaces `environment.ts` with `environment.prod.ts`.
// The list of file replacements can be found in `angular.json`.

export const environment = {
  production: false,
  LOGIN_SIMPLE: true,
  INCIDENT_API: 'http://localhost:8085/api',
  LOCAL_DEV_MATRICULE: 'D001',
  PRINCIPAL: 'http://192.168.7.85:8080',
  FILE_STORAGE: "http://192.168.2.177:88/filestorage",
  GRH: 'http://192.168.2.242/grh',
  MERCURE_PUBLISH_URL: "http://192.168.2.242:3000/.well-known/mercure",
};

/*
 * For easier debugging in development mode, you can import the following file
 * to ignore zone related error stack frames such as `zone.run`, `zoneDelegate.invokeTask`.
 *
 * This import should be commented out in production mode because it will have a negative impact
 * on performance if an error is thrown.
 */
// import 'zone.js/plugins/zone-error';  // Included with Angular CLI.
