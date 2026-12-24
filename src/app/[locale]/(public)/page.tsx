import { Hero } from "@/features/landing/Hero";
import { Reveals } from "@/features/landing/Reveals";
import {
  Closing,
  Compare,
  Costs,
  Impact,
  Journey,
  People,
  Problem,
  Steps,
  Trust,
} from "@/features/landing/Sections";

/** The way of one harvest: from the field, through the comparison, to a fair sale. */
export default function LandingPage() {
  return (
    <>
      <Hero />
      <Compare />
      <Problem />
      <Steps />
      <Journey />
      <Costs />
      <People />
      <Trust />
      <Impact />
      <Closing />
      <Reveals />
    </>
  );
}
