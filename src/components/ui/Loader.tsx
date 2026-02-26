

export default function Loader({ text = 'Loading...' }: { text?: string }) {
  return (
    <div className="flex flex-col items-center justify-center py-20 gap-4">
      <div className="w-10 h-10 border-4 border-msajce-mint border-t-msajce-dark rounded-full animate-spin" />
      <p className="text-slate-500 font-medium text-sm">{text}</p>
    </div>
  )
}

export function PageLoader() {
  return (
    <div className="flex items-center justify-center min-h-screen bg-msajce-grey">
      <div className="text-center">
        <div className="w-14 h-14 border-4 border-msajce-mint border-t-msajce-dark rounded-full animate-spin mx-auto mb-4" />
        <p className="text-msajce-dark font-semibold">Loading MSAJCE ERP...</p>
      </div>
    </div>
  )
}
