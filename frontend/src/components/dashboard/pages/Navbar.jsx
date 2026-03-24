import React from 'react'

const Navbar = ({ username, onLogout }) => {
  return (
    <nav className="border-b border-gray-800 bg-gray-900/90 backdrop-blur">
      <div className="mx-auto flex max-w-6xl items-center justify-between px-4 py-4">
        <h1 className="text-xl font-bold text-white">MelodyStream</h1>
        <div className="flex items-center gap-3">
          <span className="text-sm text-gray-300">Hi, {username || 'User'}</span>
          <button
            onClick={onLogout}
            className="rounded-md bg-red-600 px-3 py-1.5 text-sm font-medium text-white hover:bg-red-700"
          >
            Logout
          </button>
        </div>
      </div>
    </nav>
  )
}

export default Navbar
