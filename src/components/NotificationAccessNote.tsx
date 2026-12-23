import {
  notificationAccess,
  type NotificationAccess,
} from '../lib/reminders'

export function NotificationAccessNote({
  access = notificationAccess(),
}: {
  access?: NotificationAccess
}) {
  if (access === 'available') return null

  if (access === 'needs-home-screen') {
    return (
      <div className="home-screen-guide">
        <p className="eyebrow">Home Screen</p>
        <h3>Add drift before notifications can work</h3>
        <p>
          iPhone and iPad allow notifications after this diary is added to the
          Home Screen and opened from that icon. Chrome, Edge, Firefox, and
          Safari on a computer or Android phone can notify you in the browser.
        </p>
        <p className="muted">
          If this page opened inside another app, open the link in Safari first.
        </p>
        <ol className="plain-list">
          <li>Tap the Share button. On iPhone it sits at the bottom of Safari. On iPad it sits at the top.</li>
          <li>Tap Add to Home Screen, then tap Add.</li>
          <li>Open drift from the new Home Screen icon.</li>
          <li>Turn the reminder on and tap Allow when asked.</li>
        </ol>
        <p className="muted">
          A calendar reminder still works if you skip this.
        </p>
      </div>
    )
  }

  if (access === 'ios-too-old') {
    return (
      <div className="home-screen-guide">
        <p>
          This Home Screen app needs iOS 16.4 or later for notifications. A
          calendar reminder still works on this device.
        </p>
      </div>
    )
  }

  return (
    <div className="home-screen-guide">
      <p>
        This browser cannot show notifications. Chrome, Edge, Firefox, and
        Safari on a computer or Android phone can. On iPhone or iPad, add drift
        to the Home Screen, then open it from that icon.
      </p>
      <p className="muted">A calendar reminder still works here.</p>
    </div>
  )
}
