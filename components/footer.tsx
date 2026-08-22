export function Footer() {
  return (
    <footer className="w-full bg-[#1c2022] text-[#eef1f2] border-t border-[#3a4247] py-12 px-6 sm:px-12 font-sans">
      <div className="max-w-7xl mx-auto space-y-10">
        {/* Top Header Banner */}
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-6 border-b border-[#353b3f] pb-8">
          <div>
            <div className="flex items-center gap-2 font-mono text-xs uppercase tracking-widest text-[#8dc9e8]">
              <span className="h-2.5 w-2.5 rounded-full bg-[#8dc9e8] animate-pulse" />
              Comodo Virtual Lab & Education Platform
            </div>
            <h2 className="mt-2 text-2xl sm:text-3xl font-semibold tracking-tight text-[#f4f5f4]">
              Empowering Next-Gen Technical & Scientific Talent
            </h2>
          </div>
          <div className="flex items-center gap-3 font-mono text-xs text-[#aab3b7]">
            <span className="rounded bg-[#2a3034] border border-[#485258] px-3 py-1.5 text-[#a8d9c3]">
              ● Interactive 3D Lab Simulation
            </span>
            <span className="rounded bg-[#2a3034] border border-[#485258] px-3 py-1.5 text-[#ff8a3d]">
              ● Real-Time Safety Metrics
            </span>
          </div>
        </div>

        {/* Core Pillars: Lab & Education */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
          {/* Column 1: The Virtual Lab Environment */}
          <div className="space-y-3 bg-[#23282b] p-6 rounded-lg border border-[#353b3f]">
            <div className="flex items-center gap-2 font-mono text-xs uppercase text-[#8dc9e8] font-medium tracking-wider">
              <span>01 /</span> Interactive Lab Science
            </div>
            <h3 className="text-lg font-medium text-[#f4f5f4]">Advanced Digital Twin Workspaces</h3>
            <p className="text-sm text-[#aab3b7] leading-relaxed">
              Our 3D virtual laboratory provides students and industrial trainees with risk-free access to high-fidelity simulated environments. From chemical burner heat zones to precision mechanical cells, trainees master complex equipment with complete spatial awareness.
            </p>
          </div>

          {/* Column 2: Experiential STEM Education */}
          <div className="space-y-3 bg-[#23282b] p-6 rounded-lg border border-[#353b3f]">
            <div className="flex items-center gap-2 font-mono text-xs uppercase text-[#a8d9c3] font-medium tracking-wider">
              <span>02 /</span> Experiential Learning
            </div>
            <h3 className="text-lg font-medium text-[#f4f5f4]">Bridging Theory & Practical Mastery</h3>
            <p className="text-sm text-[#aab3b7] leading-relaxed">
              Education thrives on active engagement. By combining real-time safety scoring, hands-on spatial manipulation, and immediate hazard detection, students transition from passive textbook learning to practical mastery in industrial safety and lab procedures.
            </p>
          </div>

          {/* Column 3: Instructor Supervision & SMS Alerts */}
          <div className="space-y-3 bg-[#23282b] p-6 rounded-lg border border-[#353b3f] md:col-span-2 lg:col-span-1">
            <div className="flex items-center gap-2 font-mono text-xs uppercase text-[#ff8a3d] font-medium tracking-wider">
              <span>03 /</span> Instructor Guidance
            </div>
            <h3 className="text-lg font-medium text-[#f4f5f4]">Real-time Oversight & SMS Alert Engine</h3>
            <p className="text-sm text-[#aab3b7] leading-relaxed">
              Educators receive real-time updates and instant SMS alerts powered by Africa&apos;s Talking when students encounter hazards or complete milestones, enabling targeted coaching and continuous feedback in vocational & STEM classrooms.
            </p>
          </div>
        </div>

        {/* Educational Impact & Lab Modules Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 pt-4 border-t border-[#2e3438]">
          <div>
            <h4 className="font-mono text-xs uppercase tracking-wider text-[#aab3b7] mb-2">Simulated Lab Modules</h4>
            <ul className="space-y-1.5 text-xs text-[#c1cacd] font-mono">
              <li>• W-04 Industrial Welding Bay</li>
              <li>• L-12 Materials & Chemical Bench</li>
              <li>• A-07 Precision Assembly Line</li>
            </ul>
          </div>

          <div>
            <h4 className="font-mono text-xs uppercase tracking-wider text-[#aab3b7] mb-2">Pedagogical Benefits</h4>
            <ul className="space-y-1.5 text-xs text-[#c1cacd]">
              <li>• Zero-risk material & chemical handling</li>
              <li>• Instant hazard detection feedback</li>
              <li>• Repeatable trial-and-error skill building</li>
            </ul>
          </div>

          <div>
            <h4 className="font-mono text-xs uppercase tracking-wider text-[#aab3b7] mb-2">Institutional Access</h4>
            <ul className="space-y-1.5 text-xs text-[#c1cacd]">
              <li>• STEM Academies & Universities</li>
              <li>• Technical & Vocational Institutes</li>
              <li>• Industrial Safety Certification Programs</li>
            </ul>
          </div>

          <div>
            <h4 className="font-mono text-xs uppercase tracking-wider text-[#aab3b7] mb-2">Platform Standards</h4>
            <ul className="space-y-1.5 text-xs text-[#c1cacd] font-mono">
              <li>• Next.js 16 & React Three Fiber</li>
              <li>• Africa&apos;s Talking SMS Integration</li>
              <li>• Low-latency WebGL 3D Engine</li>
            </ul>
          </div>
        </div>

        {/* Bottom Bar */}
        <div className="flex flex-col sm:flex-row items-center justify-between gap-4 pt-6 border-t border-[#2e3438] text-xs font-mono text-[#7f898e]">
          <p>© {new Date().getFullYear()} Comodo Virtual Lab. Dedicated to advancing safety, lab research, and STEM education.</p>
          <div className="flex items-center gap-4">
            <span className="hover:text-[#eef1f2] transition-colors">Interactive 3D Learning</span>
            <span>•</span>
            <span className="hover:text-[#eef1f2] transition-colors">Industrial Safety First</span>
          </div>
        </div>
      </div>
    </footer>
  )
}
