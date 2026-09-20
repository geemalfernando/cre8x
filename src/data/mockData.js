// Mock data for the Nomi prototype. No backend — everything below stands in
// for what would normally come from a routing/transit API.

export const savedTrips = [
  { id: 'home-work', label: 'Home → Sky Campus', sub: 'Usual weekday trip' },
  { id: 'home-clinic', label: 'Home → Riverside Clinic', sub: 'Step-free only' },
]

export const routes = {
  'route-fast': {
    id: 'route-fast',
    destination: 'Sky Campus',
    totalTime: 27,
    cost: 4.5,
    accessible: true,
    delayStatus: 'delayed',
    delayMessage: 'Sky-Pod Transfer running 3 min late',
    steps: [
      {
        id: 1,
        mode: 'bus',
        label: 'Autonomous Bus 12',
        detail: 'Board at Elm Street, 4 stops',
        duration: 9,
        plain: 'Get on Bus 12 outside your door.',
      },
      {
        id: 2,
        mode: 'transfer',
        label: 'Sky-Pod Transfer',
        detail: 'Change here — 2 min walk, step-free lift available',
        duration: 5,
        plain: 'Change here for the Sky-Pod.',
      },
      {
        id: 3,
        mode: 'air',
        label: 'Sky-Pod A3',
        detail: 'Direct to Riverside Platform',
        duration: 8,
        plain: 'Ride the Sky-Pod across the river.',
      },
      {
        id: 4,
        mode: 'road',
        label: 'Smart Road Pod',
        detail: 'Drops you at Sky Campus entrance',
        duration: 5,
        plain: 'A Smart Road Pod takes you the last stretch.',
      },
    ],
  },
  'route-safe': {
    id: 'route-safe',
    destination: 'Nearest safe hub',
    totalTime: 14,
    cost: 2.0,
    accessible: true,
    delayStatus: 'on-time',
    delayMessage: 'Running on time',
    steps: [
      {
        id: 1,
        mode: 'road',
        label: 'Smart Road Pod',
        detail: 'Nearest staffed hub, step-free the whole way',
        duration: 14,
        plain: 'A pod takes you straight to a safe, staffed hub.',
      },
    ],
  },
}

export const modeMeta = {
  bus: { label: 'Bus', color: 'brand' },
  air: { label: 'Air-Pod', color: 'signal' },
  road: { label: 'Smart Road', color: 'alert' },
  transfer: { label: 'Transfer', color: 'mist' },
}

export const trackingByRoute = {
  'route-fast': {
    vehicleLabel: 'Bus 12',
    etaMinutes: 4,
    nextStep: 'Sky-Pod Transfer at Elm Junction',
    status: 'delayed',
    statusMessage: 'Your bus arrives in 4 minutes — running 3 min late',
    stops: ['Elm Street', 'Oak & 5th', 'Elm Junction'],
  },
  'route-safe': {
    vehicleLabel: 'Smart Road Pod',
    etaMinutes: 6,
    nextStep: 'Arrive at Riverside Safe Hub',
    status: 'on-time',
    statusMessage: 'Your pod arrives in 6 minutes — on time',
    stops: ['Pickup point', 'Riverside Safe Hub'],
  },
}

export const personas = [
  {
    name: 'Maya, 28',
    role: 'Commuter in a hurry',
    fear: 'Missing a transfer window and being stranded mid-route with no fast way to recover.',
  },
  {
    name: 'Walter, 74',
    role: 'First-time rider, unfamiliar with apps',
    fear: 'Getting lost in jargon-filled instructions and interconnected systems he does not recognize.',
  },
  {
    name: 'Priya, 35',
    role: 'Wheelchair user needing step-free transfers',
    fear: 'Arriving at a transfer point to find it is not actually step-free, with no backup plan offered.',
  },
]
