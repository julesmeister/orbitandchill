/* eslint-disable @typescript-eslint/no-unused-vars */
import { Chip } from "@/components/base/badges/chip";

interface DetailedStellium {
  type: "sign" | "house";
  sign?: string;
  house?: number;
  planets: { name: string; sign: string; house: number }[];
}

interface ProfileStelliumsProps {
  detailedStelliums?: DetailedStellium[];
  stelliumSigns?: string[];
  stelliumHouses?: string[];
  sunSign?: string;
}

const houseNames: Record<number, string> = {
  1: "Self & Identity", 2: "Values & Possessions", 3: "Communication",
  4: "Home & Family", 5: "Creativity & Romance", 6: "Work & Health",
  7: "Partnerships", 8: "Transformation", 9: "Philosophy & Learning",
  10: "Career & Reputation", 11: "Friendships & Hopes", 12: "Spirituality",
};

export default function ProfileStelliums({ detailedStelliums, stelliumSigns, stelliumHouses, sunSign }: ProfileStelliumsProps) {
  const hasDetailedStelliums = Boolean(detailedStelliums?.length);
  const hasSimpleStelliums = Boolean(stelliumSigns?.length || stelliumHouses?.length);

  if (!sunSign && !hasDetailedStelliums && !hasSimpleStelliums) {
    return <p className="text-body-2-regular text-text-secondary">Manage your account information and privacy settings.</p>;
  }

  return (
    <div className="flex flex-col gap-3">
      {sunSign && (
        <div className="flex items-center gap-2">
          <Chip color="purple" variant="caption">Sun sign</Chip>
          <span className="text-body-medium text-text-primary capitalize">{sunSign}</span>
        </div>
      )}
      {detailedStelliums?.map((stellium, index) => (
        <div key={`${stellium.type}-${stellium.sign || stellium.house}-${index}`} className="rounded-xl border border-border-button-default bg-background-primary-default p-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <p className="text-body-medium text-text-primary capitalize">
                {stellium.type === "sign" ? `${stellium.sign} Stellium` : `${stellium.house}th House Stellium`}
              </p>
              <p className="text-caption-1-regular text-text-secondary">
                {stellium.type === "sign" ? `Multiple planets in ${stellium.sign}` : houseNames[stellium.house ?? 0]}
              </p>
            </div>
            <Chip color="soft" variant="caption">{stellium.planets.length} planets</Chip>
          </div>
          <div className="mt-3 flex flex-wrap gap-2">
            {stellium.planets.map((planet, planetIndex) => (
              <Chip key={`${planet.name}-${planetIndex}`} color="gray" variant="caption" className="capitalize">{planet.name}</Chip>
            ))}
          </div>
        </div>
      ))}
      {!hasDetailedStelliums && hasSimpleStelliums && (
        <div className="flex flex-wrap gap-2">
          {stelliumSigns?.map((sign) => <Chip key={sign} color="purple" variant="caption" className="capitalize">{sign} stellium</Chip>)}
          {stelliumHouses?.map((house) => <Chip key={house} color="blue" variant="caption">{house}th house stellium</Chip>)}
        </div>
      )}
    </div>
  );
}
