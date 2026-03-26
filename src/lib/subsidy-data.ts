export interface SubsidyScheme {
  id: string;
  name: string;
  description: string;
  eligibility: string;
  amount: string;
  deadline: string;
  category: string;
}

export const subsidySchemes: SubsidyScheme[] = [
  {
    id: "1",
    name: "Pradhan Mantri Matsya Sampada Yojana (PMMSY)",
    description: "Central government flagship scheme for sustainable fisheries development with focus on infrastructure, technology, and post-harvest management.",
    eligibility: "Fish farmers, fisheries cooperatives, SHGs, entrepreneurs",
    amount: "Up to ₹3,00,000 per unit",
    deadline: "March 2026",
    category: "Central Government",
  },
  {
    id: "2",
    name: "Blue Revolution Scheme",
    description: "Integrated development program for inland fisheries, aquaculture, and mariculture with subsidized inputs and training.",
    eligibility: "All fish farmers with valid ID and land/water body",
    amount: "40-60% subsidy on project cost",
    deadline: "Ongoing",
    category: "Central Government",
  },
  {
    id: "3",
    name: "Kisan Credit Card for Fisheries",
    description: "Working capital loan for fish farmers at subsidized interest rates for day-to-day aquaculture operations.",
    eligibility: "Fish farmers, fish workers, SHGs",
    amount: "Up to ₹2,00,000 at 7% interest",
    deadline: "Open year-round",
    category: "Financial Support",
  },
  {
    id: "4",
    name: "State Fisheries Development Grant",
    description: "State-level grants for pond construction, equipment purchase, and fish seed procurement for small-scale farmers.",
    eligibility: "Small & marginal farmers in select states",
    amount: "₹50,000 – ₹1,50,000",
    deadline: "Varies by state",
    category: "State Government",
  },
  {
    id: "5",
    name: "Fish Seed Subsidy Program",
    description: "Subsidized high-quality fish seed and fingerlings for stocking in private and community ponds.",
    eligibility: "Registered fish farmers with pond area > 0.1 hectare",
    amount: "50% subsidy on seed cost",
    deadline: "April–June each year",
    category: "State Government",
  },
  {
    id: "6",
    name: "Aquaculture Insurance Scheme",
    description: "Crop insurance protection for aquaculture against natural calamities, disease outbreaks, and other risks.",
    eligibility: "All registered aquaculture farmers",
    amount: "Premium subsidy of 50%",
    deadline: "Ongoing",
    category: "Insurance",
  },
];
