import { NavLink, Outlet, useLocation } from 'react-router-dom'
import { motion, useReducedMotion } from 'motion/react'
import type { LineIconName } from '../brand'
import { springs } from '../lib/motion'
import { BrandIcon } from './BrandIcons'
import { BrandMark } from './BrandMark'
import { ReminderWatcher } from './ReminderWatcher'

const links: { to: string; label: string; icon: LineIconName }[] = [
  { to: '/', label: 'This week', icon: 'sunrise' },
  { to: '/diary', label: 'Diary', icon: 'reflect' },
  { to: '/progress', label: 'Progress', icon: 'streak' },
  { to: '/vision', label: 'Vision', icon: 'breeze' },
]

export function Layout() {
  const location = useLocation()
  const reduce = useReducedMotion()

  return (
    <div className="app-shell">
      <ReminderWatcher />
      <header className="topbar">
        <BrandMark compact />
      </header>
      <motion.main
        key={location.pathname}
        className="page"
        initial={reduce ? { opacity: 0 } : { opacity: 0, y: 22 }}
        animate={reduce ? { opacity: 1 } : { opacity: 1, y: 0 }}
        transition={reduce ? { duration: 0.15 } : springs.flow}
      >
        <Outlet />
      </motion.main>
      <nav className="bottom-nav" aria-label="Main">
        {links.map((link) => (
          <NavLink
            key={link.to}
            to={link.to}
            end={link.to === '/'}
            className={({ isActive }) => (isActive ? 'nav-link active' : 'nav-link')}
          >
            {({ isActive }) => (
              <>
                {isActive ? (
                  <motion.span
                    layoutId="nav-pill"
                    className="nav-pill"
                    transition={reduce ? { duration: 0 } : springs.move}
                  />
                ) : null}
                <motion.span
                  className="nav-icon-wrap"
                  animate={
                    reduce
                      ? undefined
                      : isActive
                        ? { y: [3, -4, 0], scale: [0.94, 1.08, 1] }
                        : { y: 0, scale: 1 }
                  }
                  transition={reduce ? { duration: 0 } : springs.land}
                >
                  <BrandIcon name={link.icon} className="nav-icon" />
                </motion.span>
                <span className="nav-label">{link.label}</span>
              </>
            )}
          </NavLink>
        ))}
      </nav>
    </div>
  )
}
