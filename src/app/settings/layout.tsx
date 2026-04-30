import Navbar from '@/components/Navbar'

export default function SettingsLayout({ children }: { children: React.ReactNode }) {
  return (
    <>
      <Navbar />
      <main className="flex-1 max-w-7xl w-full mx-auto px-4 md:px-6 py-5 md:py-8">
        {children}
      </main>
    </>
  )
}
