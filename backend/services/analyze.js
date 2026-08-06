function analyzeAnswer(answerText, companyName, competitorNames) {
  const text = answerText.toLowerCase();

  const mentioned = text.includes(companyName.toLowerCase());

  const competitorsMentioned = competitorNames.filter(name =>
    text.includes(name.toLowerCase())
  );

  let sentiment = "neutral";
  if (mentioned) {
    const goodWords = ["best", "great", "top", "excellent", "recommended", "popular"];
    const hasPraise = goodWords.some(word => text.includes(word));
    sentiment = hasPraise ? "positive" : "neutral";
  }

  return { mentioned, competitorsMentioned, sentiment };
}

module.exports = { analyzeAnswer };