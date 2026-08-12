import { Phone, Mail, MapPin, Instagram, Facebook } from 'lucide-react'

export default function Footer() {
  return (
    <footer className="bg-ink text-cream mt-24">
      <div className="container-kayto py-14 grid grid-cols-2 md:grid-cols-4 gap-10">
        <div className="col-span-2">
          <h3 className="font-display text-2xl font-semibold mb-3">
            Kay<span className="text-gold">to</span>
          </h3>
          <p className="text-sm text-cream/60 max-w-sm leading-relaxed">
            A curated marketplace for accessories, jewelry, shoes and beauty — handpicked pieces,
            honest prices, delivered to your door.
          </p>
          <div className="flex gap-3 mt-5">
            <a href="#" className="p-2.5 bg-white/10 rounded-full hover:bg-gold hover:text-ink transition-colors">
              <Instagram size={16} />
            </a>
            <a href="#" className="p-2.5 bg-white/10 rounded-full hover:bg-gold hover:text-ink transition-colors">
              <Facebook size={16} />
            </a>
          </div>
        </div>

        <div>
          <p className="eyebrow text-gold mb-4">Shop</p>
          <ul className="space-y-2.5 text-sm text-cream/70">
            <li><a href="/catalog?category=women-accessories" className="hover:text-gold">Women's Accessories</a></li>
            <li><a href="/catalog?category=men-accessories" className="hover:text-gold">Men's Accessories</a></li>
            <li><a href="/catalog?category=jewelry" className="hover:text-gold">Jewelry</a></li>
            <li><a href="/catalog?category=shoes" className="hover:text-gold">Shoes</a></li>
            <li><a href="/catalog?category=beauty" className="hover:text-gold">Beauty</a></li>
          </ul>
        </div>

        <div>
          <p className="eyebrow text-gold mb-4">Get in Touch</p>
          <ul className="space-y-3 text-sm text-cream/70">
            <li className="flex items-center gap-2.5">
              <Phone size={15} className="text-gold flex-shrink-0" />
              <a href="tel:+923169502205" className="hover:text-gold">0316-9502205</a>
            </li>
            <li className="flex items-center gap-2.5">
              <Mail size={15} className="text-gold flex-shrink-0" />
              <a href="mailto:faani948@gmail.com" className="hover:text-gold">faani948@gmail.com</a>
            </li>
            <li className="flex items-center gap-2.5">
              <MapPin size={15} className="text-gold flex-shrink-0" />
              <span>Rawalpindi, Pakistan</span>
            </li>
          </ul>
        </div>
      </div>

      <div className="border-t border-white/10">
        <div className="container-kayto py-5 text-xs text-cream/40 flex flex-col sm:flex-row justify-between gap-2">
          <p>&copy; {new Date().getFullYear()} Kayto. All rights reserved.</p>
          <p>Designed &amp; built with care.</p>
        </div>
      </div>
    </footer>
  )
}
