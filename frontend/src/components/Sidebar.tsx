import logo from '../assets/logo.png'
import DashboardHome from '../assets/dashboard-home.svg?react'
import EvenementLogo from '../assets/evenement-logo.svg?react'
import EnergieBliksem from '../assets/energie-bliksem.svg?react'
import TekstblokLogo from '../assets/tekstblok-logo.svg?react'
import { Link } from '@tanstack/react-router'

export default function Sidebar() {
  return (
    <aside className="w-64 border-r border-[#dce4ee] p-[28px_18px_20px] flex flex-col gap-10">
      <img src={logo} alt="Student Housing BV" className="w-full" />
      <nav>
        <ul className="flex flex-col gap-7">
            <li>
                <Link to="/" className="flex items-center gap-3 text-grijsblauw font-medium text-base hover:text-donkerblauw hover:scale-102 transition data-[status=active]:text-donkerblauw data-[status=active]:scale-102 data-[status=active]:underline data-[status=active]:decoration-oranje data-[status=active]:decoration-2 data-[status=active]:underline-offset-8">
                    <DashboardHome className="w-8 h-8" />
                    Dashboard / Home
                </Link>
            </li>

            <li>
                <Link to="/evenementen" className="flex items-center gap-3 text-grijsblauw font-medium text-base hover:text-donkerblauw hover:scale-102 transition data-[status=active]:text-donkerblauw data-[status=active]:scale-102 data-[status=active]:underline data-[status=active]:decoration-oranje data-[status=active]:decoration-2 data-[status=active]:underline-offset-8">
                    <EvenementLogo className="w-8 h-8" />
                    Evenementen
                </Link>
            </li>

            <li>
                <Link to="/energie" className="flex items-center gap-3 text-grijsblauw font-medium text-base hover:text-donkerblauw hover:scale-102 transition data-[status=active]:text-donkerblauw data-[status=active]:scale-102 data-[status=active]:underline data-[status=active]:decoration-oranje data-[status=active]:decoration-2 data-[status=active]:underline-offset-8">
                  <EnergieBliksem className="w-8 h-8" />
                    Energie & gas
                </Link>
            </li>

            <li>
                <Link to="/reviews" className="flex items-center gap-3 text-grijsblauw font-medium text-base hover:text-donkerblauw hover:scale-102 transition data-[status=active]:text-donkerblauw data-[status=active]:scale-102 data-[status=active]:underline data-[status=active]:decoration-oranje data-[status=active]:decoration-2 data-[status=active]:underline-offset-8">
                   <TekstblokLogo className="w-8 h-8" />
                    Reviews
                </Link>
            </li>
        </ul>
      </nav>
    </aside>
  )
}