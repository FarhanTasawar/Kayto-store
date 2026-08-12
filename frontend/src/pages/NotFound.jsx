import { Link } from 'react-router-dom'
import { AlertCircle } from 'lucide-react'

export default function NotFound() {
  return (
    <div className="container-kayto py-24 text-center">
      <AlertCircle size={56} className="mx-auto text-ink/20 mb-6" />
      <h1 className="font-display text-5xl font-bold mb-2">404</h1>
      <p className="font-display text-2xl font-semibold mb-2">Page Not Found</p>
      <p className="text-ink/60 mb-8">The page you're looking for doesn't exist or has been moved.</p>
      <Link to="/" className="btn-gold">
        Back to Home
      </Link>
    </div>
  )
}
