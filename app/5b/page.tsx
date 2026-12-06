import { Metadata } from "next";
import Pet from "../components/pet/Pet";
import { GROUND_H } from "../components/pet/ground";
import FunFact from "../components/FunFact";
import StarrySky from "../components/StarrySky";
import Timetable from "../components/Timetable";
import { scheduleData } from "../data/fiveB";

export const metadata: Metadata = {
  title: "Розклад занять 5 - Б",
};

export default function Page() {
  return (
    <>
      <StarrySky />
      {/* Знизу смуга, де живе тваринка: розклад закінчується над нею */}
      <div className="w-full" style={{ paddingBottom: GROUND_H }}>
        <FunFact />
        <Timetable scheduleData={scheduleData} withIcons />
      </div>
      <Pet scheduleData={scheduleData} />
    </>
  );
}
