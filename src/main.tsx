import { createRoot } from 'react-dom/client'
import App from './App'
import './style.css'
import { event } from './config/event'
if (event.officialTitle && event.start && event.venue.Name && event.venue.Address) {
  const data = document.createElement('script')
  data.type = 'application/ld+json'
  data.textContent = JSON.stringify({
    '@context': 'https://schema.org',
    '@type': 'Event',
    name: event.officialTitle,
    startDate: event.start,
    location: { '@type': 'Place', name: event.venue.Name, address: event.venue.Address },
  })
  document.head.append(data)
}
createRoot(document.getElementById('root')!).render(<App />)
