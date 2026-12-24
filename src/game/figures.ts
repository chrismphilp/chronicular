import { spritePaths, type SpritePaths } from "../art/sprites.ts";

export enum Person {
  Alexander = "alexander",
  Caesar = "caesar",
  Cleopatra = "cleopatra",
  Khan = "khan",
  Joan = "joan",
  Leonardo = "leonardo",
  Henry = "henry",
  Elizabeth = "elizabeth",
  Shakespeare = "shakespeare",
  Napoleon = "napoleon",
  Lincoln = "lincoln",
  Lovelace = "lovelace",
  Nightingale = "nightingale",
  Pasteur = "pasteur",
  Tesla = "tesla",
  Ford = "ford",
  Curie = "curie",
  Gandhi = "gandhi",
  Churchill = "churchill",
  Einstein = "einstein",
  Hitler = "hitler",
  Kahlo = "kahlo",
  Armstrong = "armstrong",
}

export type Figure = {
  id: string;
  name: string;
  year: number;
  approximate?: boolean;
  facts: readonly [work: string, impact: string, trivia: string];
  sprites: SpritePaths;
};

type Profile = Omit<Figure, "sprites"> & { id: Person };

const profiles: Profile[] = [
  {
    id: Person.Alexander, name: "Alexander the Great", year: -356,
    facts: [
      "Conquered the Persian Empire.",
      "His campaigns spread Greek culture across Asia.",
      "Aristotle was his tutor.",
    ],
  },
  {
    id: Person.Caesar, name: "Julius Caesar", year: -100,
    facts: [
      "Commanded Roman armies in Gaul.",
      "His calendar gave Rome a regular leap year.",
      "July is named after him.",
    ],
  },
  {
    id: Person.Cleopatra, name: "Cleopatra", year: -69, approximate: true,
    facts: [
      "Ruled Egypt and allied with Mark Antony.",
      "Her defeat brought Egypt under Roman rule.",
      "She spoke several languages.",
    ],
  },
  {
    id: Person.Khan, name: "Genghis Khan", year: 1162, approximate: true,
    facts: [
      "United the Mongol tribes.",
      "His empire linked trade routes across Asia.",
      "His birth name was Temüjin.",
    ],
  },
  {
    id: Person.Joan, name: "Joan of Arc", year: 1412, approximate: true,
    facts: [
      "Helped lift the siege of Orléans.",
      "Her victories helped Charles VII take the crown.",
      "She cut her hair to travel in disguise.",
    ],
  },
  {
    id: Person.Leonardo, name: "Leonardo da Vinci", year: 1452,
    facts: [
      "Painted the Mona Lisa.",
      "He showed how soft shadows could shape a smile.",
      "He wrote backwards in his notebooks.",
    ],
  },
  {
    id: Person.Henry, name: "Henry VIII", year: 1491,
    facts: [
      "Ruled England and married six times.",
      "He broke the English Church away from Rome.",
      "He also composed music.",
    ],
  },
  {
    id: Person.Elizabeth, name: "Elizabeth I", year: 1533,
    facts: [
      "Ruled England during the Spanish Armada.",
      "Her navy helped fend off a Spanish invasion.",
      "She spoke five languages.",
    ],
  },
  {
    id: Person.Shakespeare, name: "William Shakespeare", year: 1564,
    facts: [
      "Wrote plays and acted on stage.",
      "We still use phrases from his plays.",
      "His twins were called Hamnet and Judith.",
    ],
  },
  {
    id: Person.Napoleon, name: "Napoleon Bonaparte", year: 1769,
    facts: [
      "Crowned himself emperor of France.",
      "His civil code shaped laws across the world.",
      "He wore his famous hat sideways.",
    ],
  },
  {
    id: Person.Lincoln, name: "Abraham Lincoln", year: 1809,
    facts: [
      "Led the US during the Civil War.",
      "He declared enslaved people in rebel areas free.",
      "He patented a device to lift boats.",
    ],
  },
  {
    id: Person.Lovelace, name: "Ada Lovelace", year: 1815,
    facts: [
      "Wrote an algorithm for a mechanical computer.",
      "She saw that computers could make music.",
      "Her father was the poet Lord Byron.",
    ],
  },
  {
    id: Person.Nightingale, name: "Florence Nightingale", year: 1820,
    facts: [
      "Nursed soldiers in the Crimean War.",
      "Her school helped make nursing a profession.",
      "She kept a pet owl named Athena.",
    ],
  },
  {
    id: Person.Pasteur, name: "Louis Pasteur", year: 1822,
    facts: [
      "Studied how microbes spoil drinks.",
      "His heating method made milk safer to drink.",
      "As a boy, he drew portraits in pastels.",
    ],
  },
  {
    id: Person.Tesla, name: "Nikola Tesla", year: 1856,
    facts: [
      "Designed a motor that ran on alternating current.",
      "His work helped harness Niagara Falls for power.",
      "He steered a toy boat by radio.",
    ],
  },
  {
    id: Person.Ford, name: "Henry Ford", year: 1863,
    facts: [
      "Built the Model T at Ford Motor Company.",
      "His assembly line made cars more affordable.",
      "He went camping with Thomas Edison.",
    ],
  },
  {
    id: Person.Curie, name: "Marie Curie", year: 1867,
    facts: [
      "Co-discovered radium and polonium.",
      "Her mobile X-ray units helped wounded soldiers.",
      "The X-ray cars were called “little Curies”.",
    ],
  },
  {
    id: Person.Gandhi, name: "Mahatma Gandhi", year: 1869,
    facts: [
      "Led India’s nonviolent independence movement.",
      "His methods inspired Martin Luther King Jr.",
      "He used a folding spinning wheel.",
    ],
  },
  {
    id: Person.Churchill, name: "Winston Churchill", year: 1874,
    facts: [
      "Led Britain during the Second World War.",
      "His speeches rallied resistance to Nazi Germany.",
      "He painted hundreds of pictures.",
    ],
  },
  {
    id: Person.Einstein, name: "Albert Einstein", year: 1879,
    facts: [
      "Developed the theory of relativity.",
      "GPS uses his work to keep its clocks in sync.",
      "He played the violin.",
    ],
  },
  {
    id: Person.Hitler, name: "Adolf Hitler", year: 1889,
    facts: [
      "Ruled Nazi Germany as a dictator.",
      "His regime carried out the Holocaust.",
      "Vienna’s art academy rejected him twice.",
    ],
  },
  {
    id: Person.Kahlo, name: "Frida Kahlo", year: 1907,
    facts: [
      "Painted self-portraits in Mexico.",
      "Her art put disability and identity in view.",
      "She painted in bed using a mirror overhead.",
    ],
  },
  {
    id: Person.Armstrong, name: "Neil Armstrong", year: 1930,
    facts: [
      "Took the first steps on the Moon.",
      "He brought back Moon rocks for scientists.",
      "He got a pilot’s permit before a driving licence.",
    ],
  },
];

export const figures: Figure[] = profiles.map((person) => ({
  ...person,
  sprites: spritePaths(person.id),
}));
