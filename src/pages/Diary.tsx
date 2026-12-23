import { Link } from 'react-router-dom'
import { BrandIcon } from '../components/BrandIcons'
import { Illustration } from '../components/Illustration'
import { StickerMark } from '../components/StickerMark'
import { moodById } from '../data/moods'
import { stickerById } from '../data/stickers'
import { useDiary } from '../context/DiaryContext'
import { formatWeekRange, getWeekId } from '../lib/week'

export function Diary() {
  const { weeks, habits, photoUrls } = useDiary()
  const currentId = getWeekId()

  if (weeks.length === 0) {
    return (
      <section className="stack">
        <div className="empty-art">
          <Illustration name="feather" className="small" />
          <div>
            <h2>Diary</h2>
            <p>Your weekly pages will collect here after you start tracking.</p>
          </div>
        </div>
        <Link to="/">Open this week</Link>
      </section>
    )
  }

  return (
    <div className="stack">
      <div className="page-hero">
        <h2>Diary</h2>
        <BrandIcon name="reflect" className="nav-icon" />
      </div>
      <p className="muted">Each closed week stays here with photos, stickers, and notes.</p>
      <div className="stack">
        {weeks.map((week) => {
          const preview = week.photoIds[0] ? photoUrls[week.photoIds[0]] : undefined
          const mood = moodById(week.mood)
          const kept = habits.filter((habit) => {
            const count = week.habitProgress[habit.id]?.count ?? 0
            return count >= habit.weeklyTarget
          }).length
          return (
            <Link key={week.id} to={`/diary/${week.id}`} className="diary-card">
              {preview ? (
                <img src={preview} alt="" />
              ) : (
                <div className="diary-fallback">
                  <Illustration name="clouds" />
                </div>
              )}
              <div>
                <p className="eyebrow">
                  {week.id === currentId ? 'This week' : week.completed ? 'Kept' : 'Open'}
                </p>
                <h3>{formatWeekRange(week.id)}</h3>
                <p className="muted">
                  {kept} of {habits.length} habits reached · {week.photoIds.length} photos
                  {mood ? ` · felt ${mood.label.toLowerCase()}` : ''}
                </p>
                {week.stickers.length > 0 ? (
                  <p className="sticker-line">
                    {week.stickers.map((id) => {
                      const sticker = stickerById(id)
                      return sticker ? <StickerMark key={id} sticker={sticker} /> : null
                    })}
                  </p>
                ) : null}
              </div>
            </Link>
          )
        })}
      </div>
    </div>
  )
}
