// Mock data for the Nomi prototype. No backend — everything below stands in
// for what would normally come from a routing/transit API. Coordinates are
// real Colombo, Sri Lanka locations; display text is looked up by key so it
// can render in English or Sinhala (see src/i18n).

// Mock "home" address — stands in for a saved address until there's a
// real account/profile system. Shown on the home map alongside live GPS.
// Cinnamon Gardens, Colombo 7.
export const homeLocation = { lat: 6.9101, lng: 79.8674, label: 'Home' }

export const savedTrips = [
  { id: 'home-work', labelKey: 'trip.homeWork.label', subKey: 'trip.homeWork.sub' },
  { id: 'home-clinic', labelKey: 'trip.homeClinic.label', subKey: 'trip.homeClinic.sub' },
]

export const routes = {
  'route-fast': {
    id: 'route-fast',
    destinationKey: 'route.fast.destination',
    totalTime: 27,
    cost: 180,
    accessible: true,
    delayStatus: 'delayed',
    delayMessageKey: 'route.fast.delayMessage',
    steps: [
      {
        id: 1,
        mode: 'bus',
        labelKey: 'route.fast.step1.label',
        detailKey: 'route.fast.step1.detail',
        duration: 9,
        plainKey: 'route.fast.step1.plain',
      },
      {
        id: 2,
        mode: 'transfer',
        labelKey: 'route.fast.step2.label',
        detailKey: 'route.fast.step2.detail',
        duration: 5,
        plainKey: 'route.fast.step2.plain',
      },
      {
        id: 3,
        mode: 'train',
        labelKey: 'route.fast.step3.label',
        detailKey: 'route.fast.step3.detail',
        duration: 8,
        plainKey: 'route.fast.step3.plain',
      },
      {
        id: 4,
        mode: 'road',
        labelKey: 'route.fast.step4.label',
        detailKey: 'route.fast.step4.detail',
        duration: 5,
        plainKey: 'route.fast.step4.plain',
      },
    ],
  },
  'route-safe': {
    id: 'route-safe',
    destinationKey: 'route.safe.destination',
    totalTime: 14,
    cost: 80,
    accessible: true,
    delayStatus: 'on-time',
    delayMessageKey: 'route.safe.delayMessage',
    steps: [
      {
        id: 1,
        mode: 'road',
        labelKey: 'route.safe.step1.label',
        detailKey: 'route.safe.step1.detail',
        duration: 14,
        plainKey: 'route.safe.step1.plain',
      },
    ],
  },
}

export const modeMeta = {
  bus: { labelKey: 'mode.bus', color: 'brand' },
  air: { labelKey: 'mode.air', color: 'teal' },
  road: { labelKey: 'mode.road', color: 'alert' },
  train: { labelKey: 'mode.train', color: 'pink' },
  transfer: { labelKey: 'mode.transfer', color: 'violet' },
}

export const trackingByRoute = {
  'route-fast': {
    vehicleLabelKey: 'tracking.fast.vehicleLabel',
    etaMinutes: 4,
    nextStepKey: 'tracking.fast.nextStep',
    status: 'delayed',
    statusMessageKey: 'tracking.fast.statusMessage',
    stopKeys: ['tracking.fast.stop1', 'tracking.fast.stop2', 'tracking.fast.stop3'],
    // Demo coordinates so the live map has something real to render.
    // Galle Road, Bambalapitiya -> via Borella Junction -> Malabe tech corridor.
    origin: { lat: 6.9105, lng: 79.8678, label: 'Galle Road' },
    destination: { lat: 6.9147, lng: 79.9733, label: 'Sky Campus' },
  },
  'route-safe': {
    vehicleLabelKey: 'tracking.safe.vehicleLabel',
    etaMinutes: 6,
    nextStepKey: 'tracking.safe.nextStep',
    status: 'on-time',
    statusMessageKey: 'tracking.safe.statusMessage',
    stopKeys: ['tracking.safe.stop1', 'tracking.safe.stop2'],
    origin: { lat: 6.9101, lng: 79.8674, label: 'Pickup point' },
    // Kelaniya, on the river.
    destination: { lat: 6.9553, lng: 79.9217, label: 'Riverside Safe Hub' },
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
