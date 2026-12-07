// Les valeurs par défaut remplacent les arguments absents ou undefined.
export default function getSumOfHoods(initialNumber, expansion1989 = 89, expansion2019 = 19) {
  return initialNumber + expansion1989 + expansion2019;
}
