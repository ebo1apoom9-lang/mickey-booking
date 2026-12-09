import React from 'react'

/** Customer navigation styled to match the Owner sidebar while retaining customer-only destinations. */
export default function CustomerNavigation({ tr, route, navigate, onLogout, mobileOpen, setMobileOpen, id = 'customer-navigation', variantClassName = '' }) {
  const label = (th, en) => tr(th, en)
  const closeAfterNavigate = (path) => {
    setMobileOpen(false)
    navigate(path)
  }

  return <>
    <button
      type="button"
      className="mobile-sidebar-toggle customer-mobile-sidebar-toggle"
      aria-label={label('เปิดเมนูนำทาง', 'Open navigation menu')}
      aria-controls={id}
      aria-expanded={mobileOpen}
      onClick={() => setMobileOpen(value => !value)}
    >
      <span className="hamburger-lines" aria-hidden="true"><i /><i /><i /></span>
    </button>
    {mobileOpen && <button
      type="button"
      className="staff-sidebar-backdrop customer-sidebar-backdrop"
      aria-label={label('ปิดเมนูนำทาง', 'Close navigation menu')}
      onClick={() => setMobileOpen(false)}
    />}
    <aside
      id={id}
      className={'staff-sidebar ' + variantClassName + (mobileOpen ? ' is-open' : '')}
      aria-label={label('เมนูหลัก', 'Main navigation')}
    >
      <div className="sidebar-brand">FADE<span>BARBER STUDIO</span></div>
      <a href="/booking" className={route === '/booking' ? 'active' : ''} aria-current={route === '/booking' ? 'page' : undefined} onClick={(event) => { event.preventDefault(); closeAfterNavigate('/booking') }}>
        {label('จองคิว', 'Book Appointment')}
      </a>
      <a href="/booking-history" className={route === '/booking-history' ? 'active' : ''} aria-current={route === '/booking-history' ? 'page' : undefined} onClick={(event) => { event.preventDefault(); closeAfterNavigate('/booking-history') }}>
        {label('ประวัติการจอง', 'BOOKING HISTORY')}
      </a>
      <a href="/account" className={route === '/account' ? 'active' : ''} aria-current={route === '/account' ? 'page' : undefined} onClick={(event) => { event.preventDefault(); closeAfterNavigate('/account') }}>
        {label('โปรไฟล์ของฉัน', 'MY PROFILE')}
      </a>
      {onLogout && <button type="button" className="customer-sidebar-logout" onClick={onLogout}>{label('ออกจากระบบ', 'Sign Out')}</button>}
    </aside>
  </>
}
