export default function SectionHeader({ title, subtitle, center = true }) {
  return (
    <div className={`section-header ${center ? 'text-center' : ''}`}>
      <h2 className="section-title">{title}</h2>
      {subtitle && <p className="section-sub">{subtitle}</p>}
    </div>
  )
}
