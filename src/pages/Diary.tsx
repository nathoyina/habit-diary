import { motion, useReducedMotion } from 'motion/react'
import { Link } from 'react-router-dom'
import { BrandIcon } from '../components/BrandIcons'
import { Illustration } from '../components/Illustration'
import { Rise, RiseItem, Stagger } from '../components/Rise'
import { StickerMark } from '../components/StickerMark'
import { moodById } from '../data/moods'
import { stickerById } from '../data/stickers'
import { useDiary } from '../context/DiaryContext'
import { springs } from '../lib/motion'
import { formatWeekRange, getWeekId } from '../lib/week'

export function Diary() {
  const { weeks, habits, photoUrls } = useDiary()
  const reduce = useReducedMotion()
  const currentId = getWeekId()

  if (weeks.length === 0) {
    return (
      <Rise className="stack">
        <div className="empty-art">
          <Illustration name="feather" className="small" float />
          <div>
            <h2>Diary</h2>
            <p>Your weekly pages will collect here after you start tracking.</p>
          </div>
        </div>
        <Link to="/">Open this week</Link>
      </Rise>
    )
  }

  return (
    <Stagger className="stack">
      <RiseItem className="page-hero">
        <h2>Diary</h2>
        <BrandIcon name="reflect" className="nav-icon" />
      </RiseItem>
      <RiseItem>
        <p className="muted">Each closed week stays here with photos, stickers, and notes.</p>
      </RiseItem>
      <Stagger className="stack">
        {weeks.map((week) => {
          const preview = week.photoIds[0] ? photoUrls[week.photoIds[0]] : undefined
          const mood = moodById(week.mood)
          const kept = habits.filter((habit) => {
            const count = week.habitProgress[habit.id]?.count ?? 0
            return count >= habit.weeklyTarget
          }).length
          return (
            <motion.div
              key={week.id}
              variants={{
                hidden: { opacity: 0, y: 18 },
                show: { opacity: 1, y: 0 },
              }}
              transition={reduce ? { duration: 0 } : springs.flow}
            >
              <Link to={`/diary/${week.id}`} className="diary-card">
                {preview ? (
                  <img src={preview} alt="" />
                ) : (
                  <div className="diary-fallback">
                    <Illustration name="clouds" float />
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
            </motion.div>
          )
        })}
      </Stagger>
    </Stagger>
  )
}
