require('dotenv').config()
const express = require('express')
const cors = require('cors')
const { MongoClient } = require('mongodb')
const { createHash } = require('node:crypto')
const seed = require('./spaces')

async function createApp(uri = process.env.MONGODB_URI, clock = () => new Date()) {
  const app = express()
  app.use(cors({ origin: process.env.CLIENT_ORIGIN || 'http://localhost:5173' }))
  app.use(express.json({ limit: '2kb' }))
  const rows = structuredClone(seed)
  let collection
  if (uri) {
    const client = new MongoClient(uri, { serverSelectionTimeoutMS: 8000 })
    await client.connect()
    app.locals.close = () => client.close()
    collection = client.db(process.env.DB_NAME || 'parksmart').collection('spaces')
    // Seed missing spaces without replacing existing bookings.
    await collection.bulkWrite(seed.map(space => ({
      updateOne: { filter: { _id: space._id }, update: { $setOnInsert: space }, upsert: true }
    })))
  } else if (process.env.NODE_ENV === 'production') {
    throw new Error('Set MONGODB_URI for deployment.')
  }

  const free = { status: 'available', reservedAt: null, expiresAt: null, duration: null, ownerHash: null }
  app.use('/api', async (req, res, next) => {
    res.set('Cache-Control', 'no-store')
    res.set('X-Storage', collection ? 'MongoDB' : 'Memory')
    const token = req.get('X-Booking-Key')
    if (token && /^[a-f0-9]{32}$/.test(token)) {
      req.owner = createHash('sha256').update(token).digest('hex')
    }
    // Release expired spaces on the next request, even after a restart.
    const now = clock()
    if (collection) {
      await collection.updateMany({ status: 'reserved', expiresAt: { $lte: now } }, { $set: free })
    } else {
      for (const space of rows) {
        if (space.status === 'reserved' && space.expiresAt <= now) Object.assign(space, free)
      }
    }
    next()
  })

  function visible(space, owner) {
    const { ownerHash, ...details } = space
    return { ...details, mine: Boolean(owner && owner === ownerHash) }
  }
  app.get('/api', async (req, res) => {
    const all = collection ? await collection.find().sort({ _id: 1 }).toArray() : rows
    res.json(all.map(space => visible(space, req.owner)))
  })

  // A conditional write prevents two browsers from claiming the same space.
  async function change(filter, values) {
    if (collection) {
      return collection.findOneAndUpdate(filter, { $set: values }, { returnDocument: 'after' })
    }
    const match = rows.find(row => Object.entries(filter).every(([k,v]) => row[k] === v))
    return match && Object.assign(match, values)
  }
  app.use('/api/:id/reservation', (req, res, next) => {
    if (!seed.some(s => s._id === req.params.id)) return res.status(404).json({ error: 'Unknown space.' })
    if (!req.owner) return res.status(401).json({ error: 'A valid booking key is required.' })
    next()
  })
  app.post('/api/:id/reservation', async (req, res) => {
    const duration = req.body?.duration
    if (![1, 15, 30, 60, 120].includes(duration)) {
      return res.status(400).json({ error: 'Choose a listed duration.' })
    }
    const reservedAt = clock()
    const space = await change({ _id: req.params.id, status: 'available' }, {
      status: 'reserved', ownerHash: req.owner, reservedAt, duration,
      expiresAt: new Date(reservedAt.getTime() + duration * 60000)
    })
    if (!space) return res.status(409).json({ error: 'This space is no longer available.' })
    res.status(201).json(visible(space, req.owner))
  })
  app.delete('/api/:id/reservation', async (req, res) => {
    const space = await change({ _id: req.params.id, status: 'reserved', ownerHash: req.owner }, free)
    if (!space) return res.status(403).json({ error: 'No active reservation for this browser.' })
    res.json(visible(space, req.owner))
  })
  app.use((err, req, res, next) => {
    if (err.status === 400) return res.status(400).json({ error: 'Invalid JSON.' })
    res.status(500).json({ error: 'Unable to access parking data.' })
  })
  return app
}

if (require.main === module) {
  createApp().then(app => {
    app.listen(process.env.PORT || 3000, () => console.log('ParkSmart running with', app.locals.close ? 'MongoDB' : 'temporary memory'))
  }).catch(() => { console.error('Check MONGODB_URI, Atlas access and database permissions.'); process.exit(1) })
}
module.exports = createApp
