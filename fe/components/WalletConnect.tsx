'use client'

interface WalletConnectProps {
  onConnect: () => void
}

export default function WalletConnect({ onConnect }: WalletConnectProps) {
  return (
    <div className="max-w-md mx-auto">
      <button
        onClick={onConnect}
        className="w-full bg-blue-600 hover:bg-blue-700 text-white font-semibold py-3 px-6 rounded-lg transition-colors duration-200 flex items-center justify-center space-x-2"
      >
        <svg className="w-6 h-6" fill="currentColor" viewBox="0 0 20 20">
          <path d="M10 2a8 8 0 100 16 8 8 0 000-16zM8 14a1 1 0 011-1h2a1 1 0 110 2H9a1 1 0 01-1-1zm1-5a1 1 0 011-1h2a1 1 0 110 2H9a1 1 0 01-1-1z" />
        </svg>
        <span>MetaMask로 연결</span>
      </button>
      <p className="text-sm text-gray-500 mt-4 text-center">
        MetaMask 지갑을 연결하여 앱을 사용하세요
      </p>
    </div>
  )
}
