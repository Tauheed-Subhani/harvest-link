/**
 * An illustration, labelled as a sample wherever it is shown. The figures are the worked
 * example in docs/BUSINESS_LOGIC_AND_MATCHING.md section 10.
 */
export const LOT_KG = 10_000;
const LOT_MAUNDS = 250;

const rows = [
  { buyer: "faisalabad", km: 100, pricePerMaund: 2190, transport: 28_995, storage: 4500 },
  { buyer: "lahore", km: 154, pricePerMaund: 2130, transport: 33_317, storage: 0 },
  { buyer: "multan", km: 257, pricePerMaund: 2200, transport: 52_849, storage: 0 },
] as const;

const results = {
  faisalabad: { other: 20_914.12, net: 482_155.55 },
  lahore: { other: 20_775.82, net: 476_939.93 },
  multan: { other: 21_186.87, net: 473_439.03 },
};

export type BuyerKey = (typeof rows)[number]["buyer"];

/** From the most to the least money for the farmer. */
export const offers = rows.map((row) => {
  const { other, net } = results[row.buyer];
  const value = row.pricePerMaund * LOT_MAUNDS;
  return {
    ...row,
    other,
    net,
    value,
    /** Worth of the produce that spoils on the way. */
    loss: value - row.transport - row.storage - other - net,
  };
});
export type Offer = (typeof offers)[number];

const [first, , last] = offers;
export const best = first!;
/** The highest offered price, and the least money for the farmer. */
export const highest = last!;
