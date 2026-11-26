'use client'

export default function PrintButton({ label }) {
  return (
    <button type="button" onClick={() => window.print()} className="border border-[#C9CCD1] bg-white px-3 py-1.5 text-[#111418] hover:border-[#0B7D4F]">
      {label}
    </button>
  )
}
