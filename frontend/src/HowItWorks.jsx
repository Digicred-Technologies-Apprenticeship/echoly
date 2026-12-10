function HowItWorks() {
  const steps = [
    {
      number: "01",
      title: "Write prompts a real customer might ask",
      desc: "Add questions like \"what are the best running shoes for beginners\" — the same kind of thing your actual customers ask AI assistants.",
    },
    {
      number: "02",
      title: "Run them through AI engines",
      desc: "Echoly sends each prompt to Gemini (with more engines coming) and captures the real answer.",
    },
    {
      number: "03",
      title: "See if your brand was mentioned",
      desc: "Each echo is analyzed for whether your brand appeared, which competitors were mentioned instead, and the sentiment of the response.",
    },
    {
      number: "04",
      title: "Track your geoscore over time",
      desc: "See your percentage of AI answers that mention your brand, and watch it change as you improve.",
    },
  ]

  return (
    <section id="how-it-works" className="bg-echo-panel px-8 py-32">
      <h2 className="font-display font-bold text-echo-text text-3xl md:text-4xl text-center max-w-2xl mx-auto leading-tight">
        How Echoly works
      </h2>
      <p className="text-echo-text-muted text-center max-w-xl mx-auto mt-4">
        Run real prompts through AI engines and get a clear picture of when your brand is cited, where it ranks, and who's mentioned instead.
      </p>

      <div className="max-w-3xl mx-auto mt-16 flex flex-col gap-10">
        {steps.map((step, i) => (
          <div key={i} className="flex gap-6 items-start">
            <span className="font-display font-bold text-echo-accent text-2xl w-12 shrink-0">
              {step.number}
            </span>
            <div>
              <h3 className="font-display font-semibold text-echo-text text-lg mb-1">{step.title}</h3>
              <p className="text-echo-text-muted text-sm">{step.desc}</p>
            </div>
          </div>
        ))}
      </div>
    </section>
  )
}

export default HowItWorks