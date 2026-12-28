import { spritePaths, type SpritePaths } from "../art/sprites.ts";
import type { DeathQualifier } from "./dates.ts";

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
  yearOfBirth: number;
  approximate?: boolean;
  yearOfDeath?: number;
  deathQualifier?: DeathQualifier;
  facts: readonly [work: string, impact: string, trivia: string];
  sprites: SpritePaths;
};

type Profile = Omit<Figure, "sprites"> & { id: Person };

const profiles: Profile[] = [
  {
    id: Person.Alexander, name: "Alexander the Great", yearOfBirth: -356, yearOfDeath: -323,
    facts: [
      "Conquered the Persian Empire.",
      "His campaigns spread Greek culture across Asia.",
      "He named a city after his horse, Bucephalus.",
    ],
  },
  {
    id: Person.Caesar, name: "Julius Caesar", yearOfBirth: -100, yearOfDeath: -44,
    facts: [
      "Commanded Roman armies in Gaul.",
      "His calendar gave Rome a regular leap year.",
      "To fix Rome’s calendar, he made one year 445 days long.",
    ],
  },
  {
    id: Person.Cleopatra, name: "Cleopatra", yearOfBirth: -69, approximate: true, yearOfDeath: -30,
    facts: [
      "Ruled Egypt and allied with Mark Antony.",
      "Her defeat brought Egypt under Roman rule.",
      "Legend says she drank a pearl dissolved in vinegar.",
    ],
  },
  {
    id: Person.Khan, name: "Genghis Khan", yearOfBirth: 1162, approximate: true, yearOfDeath: 1227,
    facts: [
      "United the Mongol tribes.",
      "His empire linked trade routes across Asia.",
      "He made the archer who shot his horse an officer.",
    ],
  },
  {
    id: Person.Joan, name: "Joan of Arc", yearOfBirth: 1412, approximate: true, yearOfDeath: 1431,
    facts: [
      "Helped lift the siege of Orléans.",
      "Her victories helped Charles VII take the crown.",
      "She believed God sent her visions calling her to save France.",
    ],
  },
  {
    id: Person.Leonardo, name: "Leonardo da Vinci", yearOfBirth: 1452, yearOfDeath: 1519,
    facts: [
      "Painted the Mona Lisa.",
      "He showed how soft shadows could shape a smile.",
      "Look at Mona Lisa’s eyes and her smile is easier to see.",
    ],
  },
  {
    id: Person.Henry, name: "Henry VIII", yearOfBirth: 1491, yearOfDeath: 1547,
    facts: [
      "Ruled England and married six times.",
      "He broke the English Church away from Rome.",
      "His six wives shared just three first names.",
    ],
  },
  {
    id: Person.Elizabeth, name: "Elizabeth I", yearOfBirth: 1533, yearOfDeath: 1603,
    facts: [
      "Ruled England during the Spanish Armada.",
      "Her navy helped fend off a Spanish invasion.",
      "Her navy scattered the Armada with eight burning ships.",
    ],
  },
  {
    id: Person.Shakespeare, name: "William Shakespeare", yearOfBirth: 1564, yearOfDeath: 1616,
    facts: [
      "Wrote plays and acted on stage.",
      "We still use phrases from his plays.",
      "A stage cannon set the Globe on fire during Henry VIII.",
    ],
  },
  {
    id: Person.Napoleon, name: "Napoleon Bonaparte", yearOfBirth: 1769, yearOfDeath: 1821,
    facts: [
      "Crowned himself emperor of France.",
      "His civil code shaped laws across the world.",
      "His coronation cloak was covered in golden bees.",
    ],
  },
  {
    id: Person.Lincoln, name: "Abraham Lincoln", yearOfBirth: 1809, yearOfDeath: 1865,
    facts: [
      "Led the US during the Civil War.",
      "He declared enslaved people in rebel areas free.",
      "His Gettysburg Address lasted about two minutes.",
    ],
  },
  {
    id: Person.Lovelace, name: "Ada Lovelace", yearOfBirth: 1815, yearOfDeath: 1852,
    facts: [
      "Wrote an algorithm for a mechanical computer.",
      "She saw that computers could make music.",
      "She wrote a program for a machine that was never finished.",
    ],
  },
  {
    id: Person.Nightingale, name: "Florence Nightingale", yearOfBirth: 1820, yearOfDeath: 1910,
    facts: [
      "Nursed soldiers in the Crimean War.",
      "Her school helped make nursing a profession.",
      "Her charts showed disease killed more troops than wounds.",
    ],
  },
  {
    id: Person.Pasteur, name: "Louis Pasteur", yearOfBirth: 1822, yearOfDeath: 1895,
    facts: [
      "Studied how microbes spoil drinks.",
      "His heating method made milk safer to drink.",
      "Napoleon III asked him to find out why wine went sour.",
    ],
  },
  {
    id: Person.Tesla, name: "Nikola Tesla", yearOfBirth: 1856, yearOfDeath: 1943,
    facts: [
      "Designed a motor that ran on alternating current.",
      "His work helped harness Niagara Falls for power.",
      "He sketched his motor in the sand with a stick.",
    ],
  },
  {
    id: Person.Ford, name: "Henry Ford", yearOfBirth: 1863, yearOfDeath: 1947,
    facts: [
      "Built the Model T at Ford Motor Company.",
      "His assembly line made cars more affordable.",
      "His Model T had three pedals but no accelerator pedal.",
    ],
  },
  {
    id: Person.Curie, name: "Marie Curie", yearOfBirth: 1867, yearOfDeath: 1934,
    facts: [
      "Co-discovered radium and polonium.",
      "Her mobile X-ray units helped wounded soldiers.",
      "Her notebooks are still radioactive.",
    ],
  },
  {
    id: Person.Gandhi, name: "Mahatma Gandhi", yearOfBirth: 1869, yearOfDeath: 1948,
    facts: [
      "Led India’s nonviolent independence movement.",
      "His methods inspired Martin Luther King Jr.",
      "He broke British law by picking up a lump of salt.",
    ],
  },
  {
    id: Person.Churchill, name: "Winston Churchill", yearOfBirth: 1874, yearOfDeath: 1965,
    facts: [
      "Led Britain during the Second World War.",
      "His speeches rallied resistance to Nazi Germany.",
      "He had speeches typed like poems to mark where to pause.",
    ],
  },
  {
    id: Person.Einstein, name: "Albert Einstein", yearOfBirth: 1879, yearOfDeath: 1955,
    facts: [
      "Developed the theory of relativity.",
      "GPS uses his work to keep its clocks in sync.",
      "His theory explains why your head ages faster than your feet.",
    ],
  },
  {
    id: Person.Hitler, name: "Adolf Hitler", yearOfBirth: 1889, yearOfDeath: 1945,
    facts: [
      "Ruled Nazi Germany as a dictator.",
      "His regime carried out the Holocaust.",
      "The man who beat him at the polls later made him chancellor.",
    ],
  },
  {
    id: Person.Kahlo, name: "Frida Kahlo", yearOfBirth: 1907, yearOfDeath: 1954,
    facts: [
      "Painted self-portraits in Mexico.",
      "Her art put disability and identity in view.",
      "She attended her own art show in a hospital bed.",
    ],
  },
  {
    id: Person.Armstrong, name: "Neil Armstrong", yearOfBirth: 1930, yearOfDeath: 2012,
    facts: [
      "Took the first steps on the Moon.",
      "Mirrors he left behind show the Moon drifts 3.8 cm away each year.",
      "He took wood from the Wright Flyer to the Moon.",
    ],
  },
];

export const figures: Figure[] = profiles.map((person) => ({
  ...person,
  sprites: spritePaths(person.id),
}));
