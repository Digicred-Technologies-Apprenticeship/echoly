function Benefits() {
  const items = [
    {
      title: "Check if ChatGPT or Gemini is mentioning your brand",
      desc: "See when your brand appears in real AI answers, and for which prompts, so you understand exactly how visible you are.",
    },
    {
      title: "Keep tabs on your visibility",
      desc: "Re-run your prompts to monitor how your geoscore changes as you improve your content and messaging.",
    },
    {
      title: "Understand your competition",
      desc: "Identify which competitor brands AI engines mention instead of you, for the exact same prompts.",
    },
    {
      title: "One dashboard, no guesswork",
      desc: "Every echo, every mention, every competitor — tracked in one place, without manually asking ChatGPT yourself over and over.",
    },
  ]

  return (
    <section id="benefits" className="bg-echo-bg px-8 py-32">
      <p className="mb-3 text-center text-sm tracking-widest text-echo-accent">GEO VISIBILITY</p>
      <h2 className="font-display font-bold text-echo-text text-3xl md:text-4xl text-center max-w-2xl mx-auto leading-tight">
        Get a clear view of your AI search visibility
      </h2>
      <p className="text-echo-text-muted text-center max-w-xl mx-auto mt-4">
        See if your brand appears in AI-powered answers, who shows up when you don't, and track your visibility over time — all from one dashboard.
      </p>

      <div className="grid md:grid-cols-2 gap-6 mt-16 max-w-4xl mx-auto">
        {items.map((item, i) => (
          <div key={i} className="bg-echo-panel border border-echo-border rounded-xl p-6">
            <h3 className="font-display font-semibold text-echo-text text-lg mb-2">{item.title}</h3>
            <p className="text-echo-text-muted text-sm">{item.desc}</p>
          </div>
        ))}
      </div>
    </section>
  )
}

export default Benefits