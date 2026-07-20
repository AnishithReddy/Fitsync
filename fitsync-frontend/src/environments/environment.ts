export const environment = {
  production: false,

  appName: 'FitSync',

  appUrl: 'http://localhost:4200',

  seo: {
    defaultTitle: 'FitSync | Gym Management Platform',
    defaultDescription:
      'FitSync is a modern gym management platform for members, equipment, bookings, and operations.',
    defaultImage: '/assets/og-image.png',
  },

  api: {
    gateway: 'http://localhost:8085',

    authService: 'http://localhost:8084',

    memberService: 'http://localhost:8081',

    equipmentService: 'http://localhost:8082',

    bookingService: 'http://localhost:8083',
  },
};