const test = require('node:test')
const assert = require('node:assert/strict')
const createApp = require('./server')

test('ParkSmart API', async t => {
  // Use a clean temporary database only when explicitly requested.
  process.env.DB_NAME = 'parksmart_test_' + Date.now()
  let now = Date.now()
  const app = await createApp(process.env.TEST_MONGO_URI || '', () => new Date(now))
  const server = app.listen(0, '127.0.0.1')
  await new Promise(resolve => server.once('listening',resolve))
  t.after(async () => {
    server.close()
    await app.locals.close?.()
  })
  const url = 'http://127.0.0.1:'+server.address().port+'/api'
  const list = () => fetch(url).then(r => r.json())
  function send(id, key='a', method='POST', duration=30) {
    return fetch(url+'/'+id+'/reservation', {
      method, headers: {'Content-Type':'application/json','X-Booking-Key':key.repeat(32)},
      body: JSON.stringify({duration})
    }).then(r => r.status)
  }
  await t.test('36 spaces and no exposed owner hashes',async () => {
    const data = await list()
    assert.equal(data.length,36)
    assert.ok(data.every(s => !('ownerHash' in s)))
  })
  await t.test('invalid duration, unknown space, occupied space and bad key',async () => {
    assert.equal(await send('A01','a','POST',-1),400)
    assert.equal(await send('Z00'),404)
    assert.equal(await send('A02'),409)
    assert.equal(await send('A01','x'),401)
  })
  await t.test('two simultaneous requests produce one winner',async () => {
    const codes = await Promise.all([send('A01'),send('A01','b')])
    assert.deepEqual(codes.sort(),[201,409])
  })
  await t.test('only the booking browser can cancel',async () => {
    assert.equal(await send('A03'),201)
    assert.equal(await send('A03','b','DELETE'),403)
    assert.equal(await send('A03','a','DELETE'),200)
  })
  await t.test('an expired reservation becomes available',async () => {
    assert.equal(await send('A04','a','POST',1),201)
    now += 61000
    assert.equal((await list()).find(s => s._id==='A04').status,'available')
  })
})
