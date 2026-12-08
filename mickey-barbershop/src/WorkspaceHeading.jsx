function WorkspaceHeading({ eyebrow, title, description, language = 'th', onlineLabel = 'SYSTEM ONLINE', className = '' }) {
  const dateLabel = new Date().toLocaleDateString(language === 'th' ? 'th-TH' : 'en-GB', {
    timeZone: 'Asia/Bangkok',
    weekday: 'long',
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  })

  return (
    <section className={`staff-workspace-heading ${className}`.trim()}>
      <div>
        <span className="gold-text">{eyebrow}</span>
        <h1>{title}</h1>
        <p>{description}</p>
      </div>
      <div className="workspace-meta">
        <span className="workspace-live"><i />{onlineLabel}</span>
        <span>{dateLabel}</span>
      </div>
    </section>
  )
}

export default WorkspaceHeading
