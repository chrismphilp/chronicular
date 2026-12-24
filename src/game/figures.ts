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
  Curie = "curie",
  Einstein = "einstein",
  Kahlo = "kahlo",
  Armstrong = "armstrong",
}

export type Figure = {
  id: Person;
  name: string;
  year: number;
  approximate?: boolean;
};

export const figures: Figure[] = [
  { id: Person.Alexander, name: "Alexander the Great", year: -356 },
  { id: Person.Caesar, name: "Julius Caesar", year: -100 },
  { id: Person.Cleopatra, name: "Cleopatra", year: -69, approximate: true },
  { id: Person.Khan, name: "Genghis Khan", year: 1162, approximate: true },
  { id: Person.Joan, name: "Joan of Arc", year: 1412, approximate: true },
  { id: Person.Leonardo, name: "Leonardo da Vinci", year: 1452 },
  { id: Person.Henry, name: "Henry VIII", year: 1491 },
  { id: Person.Elizabeth, name: "Elizabeth I", year: 1533 },
  { id: Person.Shakespeare, name: "William Shakespeare", year: 1564 },
  { id: Person.Napoleon, name: "Napoleon Bonaparte", year: 1769 },
  { id: Person.Lincoln, name: "Abraham Lincoln", year: 1809 },
  { id: Person.Lovelace, name: "Ada Lovelace", year: 1815 },
  { id: Person.Curie, name: "Marie Curie", year: 1867 },
  { id: Person.Einstein, name: "Albert Einstein", year: 1879 },
  { id: Person.Kahlo, name: "Frida Kahlo", year: 1907 },
  { id: Person.Armstrong, name: "Neil Armstrong", year: 1930 },
];

export function birthYear({ year, approximate }: Figure): string {
  let date = String(year);
  if (year < 0) date = `${Math.abs(year)} BCE`;
  if (approximate) return `c. ${date}`;
  return date;
}
