import { FiStar } from 'react-icons/fi'

export default function Stars({ rating, max = 5 }) {
  return (
    <div className="stars" aria-label={`Rating: ${rating} out of ${max}`}>
      {Array.from({ length: max }, (_, i) => (
        <FiStar
          key={i}
          style={{ fill: i < Math.round(rating) ? '#f59e0b' : 'transparent', color: '#f59e0b' }}
        />
      ))}
    </div>
  )
}
