import type { ComponentType } from "react";
import { WordUnscrambler, WordFinder, AnagramSolver, WordCounter, RandomWordGenerator, CrosswordSolver, ScrabbleWordFinder } from "./WordTools";
import { AgeCalculator, AgeDifferenceCalculator, DaysUntilBirthday, NextBirthdayCalculator } from "./AgeTools";
import { RandomNameGenerator, BusinessNameGenerator, BabyNameGenerator, UsernameGenerator, FantasyNameGenerator, GamingNameGenerator, TeamNameGenerator, BrandNameGenerator } from "./NameTools";
import { WheelOfNames, YesNoWheel, RandomPicker, TeamPicker, GiveawayWinnerPicker, RandomNumberGenerator, DecisionMaker, ClassroomNamePicker } from "./WheelTools";
import { ConverterTool } from "./ConverterTools";

const conv = (id: string): ComponentType => () => <ConverterTool defId={id} />;
export const TOOL_COMPONENTS: Record<string, ComponentType> = {
  "word-unscrambler": WordUnscrambler, "word-finder": WordFinder, "anagram-solver": AnagramSolver, "word-counter": WordCounter,
  "random-word-generator": RandomWordGenerator, "crossword-solver": CrosswordSolver, "scrabble-word-finder": ScrabbleWordFinder,
  "age-calculator": AgeCalculator, "age-difference-calculator": AgeDifferenceCalculator, "days-until-birthday": DaysUntilBirthday, "next-birthday-calculator": NextBirthdayCalculator,
  "random-name-generator": RandomNameGenerator, "business-name-generator": BusinessNameGenerator, "baby-name-generator": BabyNameGenerator,
  "username-generator": UsernameGenerator, "fantasy-name-generator": FantasyNameGenerator, "gaming-name-generator": GamingNameGenerator,
  "team-name-generator": TeamNameGenerator, "brand-name-generator": BrandNameGenerator,
  "wheel-of-names": WheelOfNames, "yes-no-wheel": YesNoWheel, "random-picker": RandomPicker, "team-picker": TeamPicker,
  "giveaway-winner-picker": GiveawayWinnerPicker, "random-number-generator": RandomNumberGenerator, "decision-maker": DecisionMaker, "classroom-name-picker": ClassroomNamePicker,
  "length-converter": conv("length"), "weight-converter": conv("weight"), "temperature-converter": conv("temperature"), "speed-converter": conv("speed"),
  "area-converter": conv("area"), "volume-converter": conv("volume"), "time-converter": conv("time"), "data-storage-converter": conv("data"), "pressure-converter": conv("pressure"),
};
