import { setupServer } from 'msw/node';
import { rest } from 'msw';

// Mock API handlers
export const handlers = [
  // Chart calculation API
  rest.post('/api/v1/charts/calculate', (req, res, ctx) => {
    return res(
      ctx.status(200),
      ctx.json({
        success: true,
        data: {
          id: 'test-chart-id',
          timestamp: new Date().toISOString(),
          planets: [
            {
              id: 'sun',
              name: 'Sun',
              symbol: '☉',
              longitude: 120.5,
              latitude: 0,
              sign: 'Leo',
              house: 5,
              speed: 0.95,
              retrograde: false,
            },
            {
              id: 'moon',
              name: 'Moon',
              symbol: '☽',
              longitude: 45.2,
              latitude: 0,
              sign: 'Taurus',
              house: 2,
              speed: 12.5,
              retrograde: false,
            },
          ],
          houses: [
            {
              id: 1,
              cusp: 10.5,
              sign: 'Aries',
              size: 30,
            },
            {
              id: 2,
              cusp: 40.5,
              sign: 'Taurus',
              size: 30,
            },
          ],
          aspects: [
            {
              id: 'sun-moon-trine',
              planet1: 'sun',
              planet2: 'moon',
              type: 'trine',
              angle: 120,
              orb: 5,
              applying: true,
            },
          ],
          angles: [
            {
              id: 'ascendant',
              name: 'Ascendant',
              longitude: 10.5,
              sign: 'Aries',
              house: 1,
            },
          ],
        },
      })
    );
  }),

  // Location search API
  rest.get('/api/v1/location/search', (req, res, ctx) => {
    const query = req.url.searchParams.get('query');
    return res(
      ctx.status(200),
      ctx.json({
        success: true,
        data: [
          {
            name: query || 'New York',
            country: 'United States',
            latitude: 40.7128,
            longitude: -74.0060,
            timezone: 'America/New_York',
          },
        ],
      })
    );
  }),

  // Timezone API
  rest.get('/api/v1/location/timezone', (req, res, ctx) => {
    return res(
      ctx.status(200),
      ctx.json({
        success: true,
        data: {
          timezone: 'America/New_York',
          offset: '-04:00',
          dst: true,
        },
      })
    );
  }),

  // Planetary positions API
  rest.get('/api/v1/planets/positions', (req, res, ctx) => {
    return res(
      ctx.status(200),
      ctx.json({
        success: true,
        data: {
          timestamp: new Date().toISOString(),
          planets: [
            {
              name: 'Sun',
              longitude: 120.5,
              latitude: 0,
              sign: 'Leo',
              speed: 0.95,
              retrograde: false,
              house: 5,
            },
          ],
          moonPhase: {
            name: 'Waxing Gibbous',
            phase: 0.75,
            illumination: 85,
            nextNewMoon: new Date(Date.now() + 15 * 24 * 60 * 60 * 1000).toISOString(),
            nextFullMoon: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000).toISOString(),
          },
        },
      })
    );
  }),
];

// Setup MSW server
export const server = setupServer(...handlers);