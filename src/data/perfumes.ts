export type Perfume = {
  id: string;
  name: string;
  brand: string;
  description: string;
  notes: string;
  sizes: { ml: number; price: number }[];
  emoji: string;
};

export const perfumes: Perfume[] = [
  {
    id: "p1",
    name: "Sauvage",
    brand: "Dior",
    description: "Fresco e intenso, notas amadeiradas e especiadas.",
    notes: "Bergamota · Pimenta Sichuan · Cedro · Vetiver",
    sizes: [
      { ml: 30, price: 89.9 },
      { ml: 60, price: 149.9 },
      { ml: 100, price: 199.9 },
    ],
    emoji: "🌊",
  },
  {
    id: "p2",
    name: "Bleu de Chanel",
    brand: "Chanel",
    description: "Elegante e sofisticado, ideal para o dia a dia.",
    notes: "Limão Siciliano · Menta · Cedro · Sândalo",
    sizes: [
      { ml: 30, price: 95.9 },
      { ml: 60, price: 159.9 },
      { ml: 100, price: 219.9 },
    ],
    emoji: "💙",
  },
  {
    id: "p3",
    name: "La Vie Est Belle",
    brand: "Lancôme",
    description: "Floral e doce, perfeito para a mulher moderna.",
    notes: "Groselha Preta · Íris · Jasmim · Baunilha",
    sizes: [
      { ml: 30, price: 79.9 },
      { ml: 60, price: 139.9 },
      { ml: 100, price: 189.9 },
    ],
    emoji: "🌸",
  },
  {
    id: "p4",
    name: "Black Orchid",
    brand: "Tom Ford",
    description: "Sensual e misterioso, para noites inesquecíveis.",
    notes: "Trufa Negra · Orquídea · Patchouli · Baunilha",
    sizes: [
      { ml: 30, price: 129.9 },
      { ml: 60, price: 209.9 },
      { ml: 100, price: 289.9 },
    ],
    emoji: "🖤",
  },
  {
    id: "p5",
    name: "Aventus",
    brand: "Creed",
    description: "Poderoso e marcante, para o homem de sucesso.",
    notes: "Abacaxi · Groselha Negra · Bétula · Musgo",
    sizes: [
      { ml: 30, price: 159.9 },
      { ml: 60, price: 269.9 },
      { ml: 100, price: 369.9 },
    ],
    emoji: "👑",
  },
  {
    id: "p6",
    name: "Coco Mademoiselle",
    brand: "Chanel",
    description: "Floral e oriental, atemporal e sedutora.",
    notes: "Laranja · Rosa · Jasmim · Patchouli · Vetiver",
    sizes: [
      { ml: 30, price: 99.9 },
      { ml: 60, price: 169.9 },
      { ml: 100, price: 229.9 },
    ],
    emoji: "🌹",
  },
  {
    id: "p7",
    name: "Oud Wood",
    brand: "Tom Ford",
    description: "Luxuoso e exótico, madeira de oud rara do Oriente.",
    notes: "Oud · Sândalo · Cardamomo · Baunilha · Âmbar",
    sizes: [
      { ml: 30, price: 149.9 },
      { ml: 60, price: 249.9 },
      { ml: 100, price: 329.9 },
    ],
    emoji: "🌙",
  },
  {
    id: "p8",
    name: "Good Girl",
    brand: "Carolina Herrera",
    description: "Ousada e feminina, o contraste do bem e do mal.",
    notes: "Jasmim · Tuberosa · Cacau · Tonka",
    sizes: [
      { ml: 30, price: 75.9 },
      { ml: 60, price: 129.9 },
      { ml: 100, price: 175.9 },
    ],
    emoji: "👠",
  },
];
