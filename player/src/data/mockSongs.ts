export interface Song {
  id: string
  title: string
  artist: string
  album: string
  genre: string
  duration: number // seconds
  cover: string
  src: string // audio source URL or local path
  lrc?: string // inline LRC lyrics
  isFavorite?: boolean
  addedAt?: number
  isOnline?: boolean
  youtubeId?: string
}


const LRC_1 = `[00:00.00]先说爱你的人 - 示例歌词
[00:05.20]如果不爱了 就别勉强
[00:12.80]爱情来了又走 像是风一样
[00:19.50]我站在雨中 望着你的方向
[00:26.10]泪水和雨水 一起流淌
[00:33.40]又何必矫情 说什么遗忘
[00:40.20]那些过去的 都是我的伤
[00:47.80]先说爱你的人 最先说再见
[00:55.10]留下的痛苦 我一人承担
[01:02.40]城市的霓虹 照不亮孤单
[01:09.90]你的笑容 只剩下回忆泛滥
[01:17.20]先说爱你的人 何苦为难
[01:24.60]何苦在一段感情里 彼此消耗
[01:32.00]不如放手 让彼此都解脱
[01:39.40]回忆慢慢褪色 才算真的洒脱`

const LRC_2 = `[00:00.00]Midnight Bloom
[00:04.50]In the silence of the night
[00:09.20]Stars are shining cold and bright
[00:14.80]I reach out to hold your hand
[00:20.10]But you're lost in distant lands
[00:26.40]Neon lights reflect the rain
[00:32.90]Every drop feels like your name
[00:39.20]In this city I'm alone
[00:45.80]Searching for a place called home
[00:52.10]And I wonder
[00:56.40]Do you think of me too
[01:03.80]When the midnight blooms
[01:10.20]Does your heart beat like mine
[01:17.60]Lost in shades of blue
[01:24.00]I'm waiting for a sign
[01:30.40]That you're still mine
[01:45.20]The city never sleeps tonight
[01:52.60]But I can't find you in this light`

const LRC_3 = `[00:00.00]Cherry Blossom Dream
[00:06.20]桜の花びら 風に舞う
[00:13.80]あなたのことを 思い出す
[00:21.40]春の光の中で
[00:27.10]二人で歩いた あの道を
[00:34.60]今も覚えている
[00:41.20]Cherry blossoms fall like snow
[00:48.80]Memories of long ago
[00:56.40]In the gentle April breeze
[01:04.00]I still hear you in the leaves
[01:11.60]Don't let go of yesterday
[01:19.20]These feelings will not fade away
[01:26.80]Cherry blossom dream with me
[01:34.40]In the place we used to be`

const LRC_4 = `[00:00.00]Ocean Drive
[00:05.40]Rolling down the highway
[00:11.20]Windows down, the salt air hits me
[00:17.80]You're riding shotgun laughing
[00:24.40]We don't need a map to find our way
[00:31.00]Sunset paints the water gold
[00:37.60]Every memory we hold
[00:44.20]This moment lasts forever
[00:50.80]Out here on the ocean drive
[00:57.40]With you by my side
[01:04.00]Nothing else matters tonight
[01:10.60]On the ocean drive
[01:17.20]Stars beginning to rise
[01:23.80]In the summer of our lives`

const LRC_5 = `[00:00.00]Urban Solitude
[00:07.10]灯火阑珊处 寻你千百度
[00:14.60]人海茫茫中 不见你身影
[00:22.20]霓虹闪烁的街头
[00:28.80]每一步都踩着寂寞
[00:35.40]City lights are calling out
[00:42.00]In the crowd I'm still without
[00:48.60]You to fill this empty space
[00:55.20]In this lonely crowded place
[01:01.80]Urban solitude
[01:08.40]Walking through the midnight rain
[01:15.00]Urban solitude
[01:21.60]Will I find you once again`

const LRC_6 = `[00:00.00]Starlight Serenade
[00:05.80]When the world grows quiet
[00:11.60]And the stars come out to play
[00:17.40]I think of all the music
[00:23.20]That we made along the way
[00:29.00]Every note a memory
[00:34.80]Every chord a piece of me
[00:40.60]Starlight serenade
[00:46.40]Playing just for you
[00:52.20]Starlight serenade
[00:58.00]Under skies of blue
[01:03.80]This melody will carry on
[01:09.60]Long after we are gone
[01:15.40]Starlight serenade`

const LRC_7 = `[00:00.00]霓虹之下
[00:08.20]霓虹灯下的城市
[00:15.40]每一栋楼都有故事
[00:22.80]我独自走在街道
[00:30.20]想着你说过的话语
[00:37.60]也许这世界很大
[00:45.00]也许命运会开玩笑
[00:52.40]但我知道 此刻此刻
[01:00.80]你是我心中最美的烟火
[01:08.20]霓虹之下 灯光迷离
[01:15.60]霓虹之下 只有你和我
[01:23.00]时光流逝 青春消逝
[01:30.40]但那份感情 不会随风而去`

const LRC_8 = `[00:00.00]Velvet Night
[00:06.40]Soft jazz drifting through the air
[00:12.80]Candles flickering everywhere
[00:19.20]You rest your head upon my chest
[00:25.60]In this velvet night we're blessed
[00:32.00]Time moves slow like honey sweet
[00:38.40]To the rhythm of your heartbeat
[00:44.80]Velvet night wraps around us both
[00:51.20]A gentle warming tender oath
[00:57.60]That this feeling will remain
[01:04.00]Even in the morning rain
[01:10.40]Velvet night stay just a while
[01:16.80]I want to see your sleepy smile`
const LRC_9 = `[00:00.00]Thương Thì Thôi
[00:05.40]Người từng nói yêu tôi suốt đời
[00:12.80]Nay đành lòng quay bước đi rồi
[00:19.50]Nhìn giọt mưa rơi ngoài hiên vắng
[00:26.10]Lòng quặn đau nhưng chẳng nói nên lời
[00:33.40]Thương thì thôi, níu kéo làm chi
[00:40.20]Khi người ta đã muốn bước đi
[00:47.80]Chỉ mong em bên ai hạnh phúc
[00:55.10]Dù tim anh chẳng còn lối về
[01:02.40]Ngày tháng đó cứ ngỡ dài lâu
[01:09.90]Ngờ đâu kết thúc bằng niềm đau
[01:17.20]Thương thì thôi, thương thì thôi...`

export const mockSongs: Song[] = [
  {
    id: '1',
    title: '先说爱你的人',
    artist: 'SeeU',
    album: 'Urban Echoes',
    genre: 'R&B',
    duration: 372, // SoundHelix 1 is 6:12 (372s)
    cover: 'https://picsum.photos/seed/song1/400/400',
    src: 'https://www.soundhelix.com/examples/mp3/SoundHelix-Song-1.mp3',
    lrc: LRC_1,
    isFavorite: true,
  },
  {
    id: '2',
    title: 'Midnight Bloom',
    artist: 'Luna Echo',
    album: 'Neon Nights',
    genre: 'Indie Pop',
    duration: 425, // SoundHelix 2 is 7:05 (425s)
    cover: 'https://picsum.photos/seed/song2/400/400',
    src: 'https://www.soundhelix.com/examples/mp3/SoundHelix-Song-2.mp3',
    lrc: LRC_2,
    isFavorite: false,
  },
  {
    id: '3',
    title: 'Cherry Blossom Dream',
    artist: 'Yuki Tanaka',
    album: 'Sakura Season',
    genre: 'J-Pop',
    duration: 344, // SoundHelix 3 is 5:44 (344s)
    cover: 'https://picsum.photos/seed/song3/400/400',
    src: 'https://www.soundhelix.com/examples/mp3/SoundHelix-Song-3.mp3',
    lrc: LRC_3,
    isFavorite: true,
  },
  {
    id: '4',
    title: 'Ocean Drive',
    artist: 'The Coast',
    album: 'Summer Infinity',
    genre: 'Indie',
    duration: 302, // SoundHelix 4 is 5:02 (302s)
    cover: 'https://picsum.photos/seed/song4/400/400',
    src: 'https://www.soundhelix.com/examples/mp3/SoundHelix-Song-4.mp3',
    lrc: LRC_4,
    isFavorite: false,
  },
  {
    id: '5',
    title: 'Urban Solitude',
    artist: 'City Lights',
    album: 'Neon Dreams',
    genre: 'Electronic',
    duration: 363, // SoundHelix 5 is 6:03 (363s)
    cover: 'https://picsum.photos/seed/song5/400/400',
    src: 'https://www.soundhelix.com/examples/mp3/SoundHelix-Song-5.mp3',
    lrc: LRC_5,
    isFavorite: false,
  },
  {
    id: '6',
    title: 'Starlight Serenade',
    artist: 'Ethereal',
    album: 'Cosmos',
    genre: 'Ambient',
    duration: 370, // SoundHelix 6 is 6:10 (370s)
    cover: 'https://picsum.photos/seed/song6/400/400',
    src: 'https://www.soundhelix.com/examples/mp3/SoundHelix-Song-6.mp3',
    lrc: LRC_6,
    isFavorite: true,
  },
  {
    id: '7',
    title: '霓虹之下',
    artist: '陈青云',
    album: '城市传说',
    genre: '华语流行',
    duration: 454, // SoundHelix 7 is 7:34 (454s)
    cover: 'https://picsum.photos/seed/song7/400/400',
    src: 'https://www.soundhelix.com/examples/mp3/SoundHelix-Song-7.mp3',
    lrc: LRC_7,
    isFavorite: false,
  },
  {
    id: '8',
    title: 'Velvet Night',
    artist: 'Jazz Collective',
    album: 'Blue Hour',
    genre: 'Jazz',
    duration: 318, // SoundHelix 8 is 5:18 (318s)
    cover: 'https://picsum.photos/seed/song8/400/400',
    src: 'https://www.soundhelix.com/examples/mp3/SoundHelix-Song-8.mp3',
    lrc: LRC_8,
    isFavorite: true,
  },
  {
    id: '9',
    title: 'Thương Thì Thôi',
    artist: 'Jank',
    album: 'Single',
    genre: 'V-Pop',
    duration: 424, // SoundHelix 9 is 7:04 (424s)
    cover: 'https://picsum.photos/seed/jank/400/400',
    src: 'https://www.soundhelix.com/examples/mp3/SoundHelix-Song-9.mp3',
    lrc: LRC_9,
    isFavorite: false,
  },
]
