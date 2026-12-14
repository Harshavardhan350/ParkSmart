// Fictional lots for a classroom demonstration.
const lots = ['Library', 'Student Center', 'Athletics']
const spaces = lots.flatMap((lot, index) =>
  Array.from({ length: 12 }, (_, i) => ({
    _id: 'ABC'[index] + String(i + 1).padStart(2, '0'),
    lot,
    location: ['North entrance', 'Main entrance', 'West entrance'][index],
    vehicleType: i % 4 === 3 ? 'Compact' : 'Standard',
    status: [1, 4, 8, 10].includes((i + index) % 12) ? 'occupied' : 'available',
    reservedAt: null, duration: null, expiresAt: null, ownerHash: null
  }))
)
module.exports = spaces
