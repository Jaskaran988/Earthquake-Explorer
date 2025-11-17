export default function Footer() {
  return (
    <footer className="bg-white/70 backdrop-blur-xl border-t border-white/20 mt-12">
      <div className="max-w-7xl mx-auto px-6 py-4">
        <p className="text-xs text-gray-500 text-center">
          Data provided by{' '}
          <a href="https://earthquake.usgs.gov" target="_blank" rel="noopener noreferrer" className="text-blue-600 hover:underline">
            USGS
          </a>
        </p>
      </div>
    </footer>
  )
}

