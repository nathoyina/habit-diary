import {
  needsHomeScreenSetup,
  notificationAccess,
  type NotificationAccess,
} from '../lib/reminders'

export function NotificationAccessNote({
  access = notificationAccess(),
}: {
  access?: NotificationAccess
}) {
  if (needsHomeScreenSetup() || access === 'needs-home-screen') {
    return (
      <div className="home-screen-guide">
        <p>Open drift from the Home Screen icon to allow notifications.</p>
      </div>
    )
  }

  if (access === 'available') return null

  if (access === 'ios-too-old') {
    return (
      <div className="home-screen-guide">
        <p>This Home Screen app needs iOS 16.4 or later for notifications.</p>
      </div>
    )
  }

  return (
    <div className="home-screen-guide">
      <p>This browser cannot show notifications. A calendar reminder still works.</p>
    </div>
  )
}
