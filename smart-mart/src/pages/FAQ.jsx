import { useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { FiChevronDown } from 'react-icons/fi'
import SectionHeader from '../components/SectionHeader'
import faq from '../data/faq.json'

function FAQItem({ item, open, onToggle }) {
  return (
    <div className={`faq-item card ${open ? 'open' : ''}`}>
      <button className="faq-question" onClick={onToggle} aria-expanded={open}>
        <span>{item.question}</span>
        <FiChevronDown className={`faq-chevron ${open ? 'rotated' : ''}`} />
      </button>
      <AnimatePresence>
        {open && (
          <motion.div
            className="faq-answer"
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: 'auto', opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: 0.2 }}
          >
            <p>{item.answer}</p>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  )
}

export default function FAQ() {
  const [openId, setOpenId] = useState(null)

  return (
    <div className="section">
      <div className="container" style={{ maxWidth: 760 }}>
        <SectionHeader title="Frequently Asked Questions" subtitle="Everything you need to know about SmartMart" />
        <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
          {faq.map(item => (
            <FAQItem
              key={item.id} item={item}
              open={openId === item.id}
              onToggle={() => setOpenId(openId === item.id ? null : item.id)}
            />
          ))}
        </div>
      </div>
    </div>
  )
}
