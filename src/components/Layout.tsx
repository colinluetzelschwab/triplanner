import Link from "next/link"
import { useRouter } from "next/router"

const navItems = [
  { name: "Dashboard", href: "/" },
  { name: "Training Plan", href: "/training-plan" },
  { name: "Workouts", href: "/workouts" },
  { name: "Activities", href: "/activities" },
  { name: "Settings", href: "/settings" },
]

export default function Layout({ children }) {
  const router = useRouter()

  return (
    <div className="flex h-screen bg-gray-100">
      {/* Sidebar */}
      <div className="w-64 bg-white shadow-md">
        <div className="flex items-center justify-center h-16 bg-blue-600">
          <h1 className="text-2xl font-bold text-white">TriTrack Pro</h1>
        </div>
        <nav className="mt-6">
          {navItems.map((item) => (
            <Link
              key={item.name}
              href={item.href}
              className={`flex items-center px-6 py-3 text-gray-600 hover:bg-gray-100 hover:text-gray-800 ${
                router.pathname === item.href ? "bg-gray-100 text-gray-800" : ""
              }`}
            >
              {item.name}
            </Link>
          ))}
        </nav>
      </div>

      {/* Main content */}
      <div className="flex-1 overflow-auto">
        <main className="p-6">{children}</main>
      </div>
    </div>
  )
}

