const playdl = require('play-dl')
async function test() {
  try {
    const stream = await playdl.stream('https://www.youtube.com/watch?v=dQw4w9WgXcQ')
    console.log('Success!', stream.type)
  } catch (e) {
    console.error('Failed:', e)
  }
}
test()
