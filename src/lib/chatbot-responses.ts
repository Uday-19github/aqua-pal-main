interface ChatResponse {
  keywords: string[];
  response: string;
}

const responses: ChatResponse[] = [
  { keywords: ["hello", "hi", "hey", "good morning"], response: "Hello! I'm AquaBot, your smart aquaculture assistant. How can I help you today? 🐟" },
  { keywords: ["temperature", "temp", "hot", "cold", "water temp"], response: "Optimal water temperature for most freshwater fish is 24–28°C. Temperatures above 32°C can cause stress and reduced feeding. Use shade nets or water exchange to manage temperature." },
  { keywords: ["ph", "acidic", "alkaline", "acid"], response: "Ideal pH for fish farming is 6.5–8.0. pH below 6 causes acid stress and above 9 can be lethal. Use lime to raise pH or alum to lower it. Monitor daily." },
  { keywords: ["oxygen", "dissolved oxygen", "do", "breathing", "gasping"], response: "Dissolved oxygen should be above 5 mg/L. Below this, fish gasp at the surface. Use aerators, reduce stocking density, or add fresh water. Dawn is typically the lowest DO period." },
  { keywords: ["feed", "feeding", "food", "how much"], response: "Feed 2–5% of body weight daily, split into 2–3 feedings. Reduce feeding in cold weather or poor water quality. Remove uneaten feed after 15 minutes to prevent pollution." },
  { keywords: ["disease", "sick", "infection", "parasite", "fungus"], response: "Common signs of disease: lethargy, loss of appetite, spots, fin rot, abnormal swimming. Quarantine affected fish immediately. Consult a veterinarian and maintain optimal water quality as prevention." },
  { keywords: ["turbidity", "murky", "cloudy", "muddy"], response: "High turbidity (>30 NTU) blocks light and stresses fish. Causes include algae blooms, runoff, and overfeeding. Settle with gypsum, improve filtration, or partial water exchange." },
  { keywords: ["subsidy", "government", "scheme", "grant", "loan"], response: "Several government schemes support fish farmers including PMMSY, Blue Revolution, and state fisheries programs. Check our Subsidies page for detailed eligibility and application links." },
  { keywords: ["harvest", "when to harvest", "market"], response: "Harvest when fish reach market size (varies by species). Typically 6–12 months for tilapia, 8–12 months for catfish. Harvest early morning when temperatures are cool to reduce stress." },
  { keywords: ["stocking", "density", "how many fish"], response: "Stocking density depends on species and pond system. General guide: 1–3 fish/m² for extensive, 5–10 for semi-intensive, 15+ for intensive with aeration. Overstocking leads to disease and poor growth." },
  { keywords: ["profit", "cost", "income", "business"], response: "Key to profitability: optimize feed conversion ratio (FCR), reduce mortality, time harvest to market demand. Keep detailed records of inputs and outputs. Consider value-added products." },
];

const fallback = "I'm not sure about that specific topic. Try asking about water quality (temperature, pH, oxygen, turbidity), feeding, disease management, or government subsidies. I'm here to help! 🐟";

export function getChatResponse(input: string): string {
  const lower = input.toLowerCase();
  for (const r of responses) {
    if (r.keywords.some((k) => lower.includes(k))) return r.response;
  }
  return fallback;
}
