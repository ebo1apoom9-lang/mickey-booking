import AnimatedNumber from './AnimatedNumber'

function OwnerOverviewCards({ total, online, walkIn, completed, cancelled, noShow, revenue, tr }) {
  return (
    <section className="owner-kpi-grid motion-stagger" aria-label={tr('ภาพรวมวันนี้', 'Today at a glance')}>
      <article className="owner-kpi-card">
        <span>{tr('คิวทั้งหมดวันนี้', "Today's Bookings")}</span>
        <strong><AnimatedNumber value={total} /></strong>
        <small>{tr('รายการจอง', 'appointments')}</small>
      </article>
      <article className="owner-kpi-card">
        <span>ONLINE</span>
        <strong><AnimatedNumber value={online} /></strong>
        <small>{tr('การจองออนไลน์', 'online bookings')}</small>
      </article>
      <article className="owner-kpi-card">
        <span>WALK-IN</span>
        <strong><AnimatedNumber value={walkIn} /></strong>
        <small>{tr('ลูกค้าหน้าร้าน', 'walk-in visits')}</small>
      </article>
      <article className="owner-kpi-card">
        <span>{tr('เสร็จสิ้น', 'COMPLETED')}</span>
        <strong><AnimatedNumber value={completed} /></strong>
        <small>{tr('ให้บริการแล้ว', 'served today')}</small>
      </article>
      <article className="owner-kpi-card">
        <span>{tr('ยกเลิก', 'CANCELLED')}</span>
        <strong><AnimatedNumber value={cancelled} /></strong>
        <small>{tr('รายการ', 'appointments')}</small>
      </article>
      <article className="owner-kpi-card">
        <span>{tr('ไม่มาตามนัด', 'NO SHOW')}</span>
        <strong><AnimatedNumber value={noShow} /></strong>
        <small>{tr('รายการ', 'appointments')}</small>
      </article>
      <article className="owner-kpi-card owner-kpi-revenue">
        <span>{tr('รายได้วันนี้', "TODAY'S REVENUE")}</span>
        <strong>{revenue}</strong>
        <small>{tr('เฉพาะบริการที่เสร็จสิ้น', 'completed services only')}</small>
      </article>
    </section>
  )
}

export default OwnerOverviewCards
