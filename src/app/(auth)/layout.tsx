export default function AuthLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="min-h-screen flex">
      {/* ── Left panel: Branding (hidden on mobile) ── */}
      <div className="hidden lg:flex w-[45%] flex-col justify-between bg-gradient-to-br from-[#0f2044] via-[#163870] to-[#1e5a8e] p-12 text-white relative overflow-hidden">
        {/* Decorative circles */}
        <div className="absolute -top-24 -left-24 h-64 w-64 rounded-full bg-white/5 pointer-events-none" />
        <div className="absolute -bottom-32 -right-20 h-80 w-80 rounded-full bg-white/5 pointer-events-none" />
        <div className="absolute top-1/2 right-8 h-40 w-40 rounded-full bg-teal-400/10 pointer-events-none" />

        {/* Top: Logo / acronym */}
        <div className="relative z-10">
          <div className="inline-flex items-center gap-3 mb-8">
            <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-teal-400/20 text-teal-300 font-bold text-lg">
              A
            </div>
            <div>
              <p className="text-xs font-bold tracking-widest text-teal-300 uppercase">
                CSIR-AMPRI
              </p>
              <p className="text-xs text-white/50">Bhopal, India</p>
            </div>
          </div>

          <h1 className="text-3xl font-bold leading-tight">
            Performance<br />Monitoring System
          </h1>
          <p className="mt-4 text-white/60 text-sm leading-relaxed max-w-xs">
            Secure, transparent, and efficient performance appraisal for CSIR scientists and technical staff.
          </p>
        </div>

        {/* Middle: Feature bullets */}
        <div className="relative z-10 space-y-4">
          {[
            "Role-based access for Scientists, Collegium & Committee",
            "Structured work report with multi-section wizard",
            "Automated workflow from submission to finalisation",
            "Scientist G direct-to-Director review pathway",
          ].map((text) => (
            <div key={text} className="flex items-start gap-3">
              <div className="mt-0.5 h-5 w-5 flex-shrink-0 rounded-full bg-teal-400/20 flex items-center justify-center">
                <svg className="h-3 w-3 text-teal-300" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={3}>
                  <path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" />
                </svg>
              </div>
              <p className="text-sm text-white/70">{text}</p>
            </div>
          ))}
        </div>

        {/* Bottom: Footer */}
        <div className="relative z-10">
          <p className="text-xs text-white/30">
            Council of Scientific &amp; Industrial Research · Advanced Materials &amp; Processes Research Institute
          </p>
        </div>
      </div>

      {/* ── Right panel: Form ── */}
      <div className="flex flex-1 flex-col items-center justify-center bg-[oklch(0.975_0.006_255)] p-8">
        {/* Mobile-only brand header */}
        <div className="mb-8 text-center lg:hidden">
          <p className="text-xs font-bold tracking-widest text-primary uppercase mb-1">CSIR-AMPRI</p>
          <h1 className="text-xl font-bold">Performance Monitoring System</h1>
        </div>
        {children}
      </div>
    </div>
  );
}
