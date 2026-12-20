import type { ToolContent } from "../tool-content";

/** Unique content for the nine Unit Converter pages. */
export const CONVERTER_TOOLS_CONTENT: Record<string, ToolContent> = {
  "length-converter": {
    intro:
      "Length is the conversion people reach for most often, and this page covers both sides of it: metric millimetres, centimetres, metres and kilometres alongside inches, feet, yards and miles, plus the nautical mile used at sea and in aviation. Every answer comes from exact published definitions — one inch is 0.0254 metres, one foot is 0.3048 metres, one mile is 1609.344 metres and one nautical mile is 1852 metres — so nothing drifts the way a rounded hand-written factor does. Type a figure, pick your two units and the result updates while you type.",
    instructions: [
      "Type the measurement you want to convert into the Amount box. The page opens with 1 in Amount and the units set to Feet and Centimetres.",
      "Choose the unit you are converting from in the From list, then choose the unit you want in the To list. The symbol of the unit you picked from appears inside the Amount box.",
      "Read the converted figure in the Result panel, with the target unit symbol beside it and the same conversion written out as a sentence underneath.",
      "Press Swap to reverse the direction: the two units trade places and the amount you typed is recalculated the other way round.",
      "Tap any of the Common conversions chips to load a ready-made pair such as 1 Miles → Kilometres, or press Copy result to put the full sentence on your clipboard.",
    ],
    example: {
      input: "Type 100 in Amount, choose Metres in From and Feet in To.",
      result: "328.08399 ft in the Result panel; the sentence underneath reads 100 Metres = 328.0839895 Feet.",
    },
    faqs: [
      {
        q: "How many centimetres are there in an inch?",
        a: "Exactly 2.54. The converter uses 1 in = 0.0254 m and 1 cm = 0.01 m, so 1 inch comes out as 2.54 cm with no rounding in the underlying factor.",
      },
      {
        q: "Why does 12 inches to feet show 1 instead of 0.99999?",
        a: "The raw calculation returns 0.9999999999999998 because of binary floating-point arithmetic. Before anything is printed the figure is rounded to twelve significant digits, so the Result panel shows 1. The factors themselves are exact.",
      },
      {
        q: "Which mile does this converter use?",
        a: "The international mile of 1609.344 metres, which is 5280 feet. The older US survey mile is not offered. Nautical miles are listed separately and use 1852 metres exactly, so 1 nautical mile converts to 1.852 km.",
      },
      {
        q: "How many decimal places will I see?",
        a: "The Result panel shows at most six decimal places and the sentence beneath it at most eight, with trailing zeros dropped. Copy result copies the eight-decimal version. That is why 5 feet to centimetres prints simply as 152.4 cm.",
      },
      {
        q: "Is a foot really twelve inches here, and a yard three feet?",
        a: "Yes. Because every unit is defined against the same base of metres, 1 foot converts to 12 inches and 1 yard converts to 3 feet, and 1 mile converts to 1,609.344 metres.",
      },
      {
        q: "Do the measurements I enter leave my device?",
        a: "No. The calculation runs in your browser and the value you type is never sent to the server. The site does record anonymous aggregate usage counts, and optional analytics or advertising cookies may load if you accept them, but never the figures you convert.",
      },
    ],
    accuracy:
      "The factors are exact published definitions, and the only approximation is on screen: results are rounded to twelve significant digits and then shown to six decimal places, or eight in the sentence under the result. This converter uses international feet, yards and miles rather than US survey units, which differ very slightly. Very large or very small values will lose trailing detail to that display rounding, so treat the printed figure as a rounded reading rather than a full-precision engineering result.",
  },

  "weight-converter": {
    intro:
      "This converter handles mass in both systems: metric milligrams, grams, kilograms and tonnes on one side, and avoirdupois ounces, pounds and stones on the other. It uses the exact international definitions, so one pound is 0.45359237 kilograms, one ounce is 0.028349523125 kilograms and one stone is 6.35029318 kilograms. That makes it useful for kitchen scales, parcel weights, gym plates and body weight in stones, all from the same pair of dropdowns.",
    instructions: [
      "Enter the weight in the Amount box. The tool starts with 1 in Amount and the units set to Kilograms and Pounds.",
      "Pick the unit you are converting from in the From list and the unit you want in the To list; the unit symbol appears beside your figure so you can see what you typed.",
      "Read the answer in the Result panel, and check the sentence underneath if you want the same conversion written out in full.",
      "Use Swap when you want the reverse conversion, for example after seeing kilograms in pounds you can flip straight to pounds in kilograms with the same amount.",
      "The Common conversions chips load typical pairs such as 1 Kilograms → Pounds or 70 Kilograms → Stones, and Copy result puts the whole sentence on your clipboard.",
    ],
    example: {
      input: "Type 70 in Amount, choose Kilograms in From and Stones in To.",
      result: "11.023113 st in the Result panel; the sentence underneath reads 70 Kilograms = 11.02311311 Stones.",
    },
    faqs: [
      {
        q: "How many pounds are in a kilogram?",
        a: "A kilogram converts to 2.204623 pounds in the Result panel, and the sentence underneath shows 2.20462262. The factor behind it is exact: 1 lb = 0.45359237 kg.",
      },
      {
        q: "Is the ounce here a troy ounce?",
        a: "No. It is the everyday avoirdupois ounce of 0.028349523125 kilograms, the one used for food and postal weights. Sixteen of them make a pound, which the converter confirms by turning 16 ounces into 1 pound.",
      },
      {
        q: "How many pounds are in a stone?",
        a: "Exactly 14. The stone is defined here as 6.35029318 kilograms, so 1 stone converts to 14 pounds and 11 stones converts to 69.853225 kilograms.",
      },
      {
        q: "What is a metric tonne in pounds?",
        a: "One metric tonne is 1000 kilograms, which the converter shows as 2,204.622622 pounds. Note that this is the metric tonne of 1000 kg, not the long ton of 2240 pounds used in some imperial contexts, which is heavier.",
      },
      {
        q: "Why does 1 pound to grams show 453.59237 g rather than a rounded figure?",
        a: "Because that conversion is exact: a pound is 0.45359237 kilograms, which is 453.59237 grams. The Result panel shows up to six decimal places and the sentence under it up to eight, after the figure is rounded to twelve significant digits, so exact answers print in full.",
      },
      {
        q: "Does the tool distinguish weight from mass?",
        a: "The units are all units of mass, which is what everyday scales report. Weight is mass multiplied by gravity, so these figures are what you would read on a scale at the Earth's surface rather than a force in newtons.",
      },
    ],
    accuracy:
      "The conversion factors are exact international definitions, so any error you see comes only from display rounding to six decimal places in the Result panel and eight in the sentence beneath it. Only avoirdupois ounces and pounds are offered — there is no troy ounce for precious metals and no hundredweight. Because the tool converts mass units rather than force, it will not give you newtons, and it cannot tell you how a weight would read on another planet.",
  },

  "temperature-converter": {
    intro:
      "Temperature cannot be converted by multiplying alone, because Celsius and Fahrenheit have different zero points and Kelvin starts at absolute zero. This converter handles all three scales and routes every calculation through Celsius, so the offsets are applied in the right order whichever pair you choose. It suits oven settings, weather reports, lab readings and anything else where a single temperature has to move between scales.",
    instructions: [
      "Type the temperature into the Amount box. The page opens with 1 in Amount and the units set to Celsius and Fahrenheit.",
      "Select the scale you are converting from in the From list and the scale you want in the To list; the symbol for the starting scale appears inside the Amount box.",
      "Read the converted temperature in the Result panel and the written sentence beneath it, which repeats the conversion in words.",
      "Press Swap to reverse the direction, for example to turn a Fahrenheit result back into Celsius without retyping the number.",
      "Use the Common conversions chips for familiar reference points such as 100 Celsius → Fahrenheit or 0 Celsius → Kelvin, and Copy result to copy the sentence.",
    ],
    example: {
      input: "Type 37 in Amount, choose Celsius in From and Fahrenheit in To.",
      result: "98.6 °F, shown identically in the Result panel and in the sentence underneath.",
    },
    faqs: [
      {
        q: "What is the formula for Celsius to Fahrenheit?",
        a: "Multiply by 9/5 and add 32. The tool shows 100 °C as 212 °F and 37 °C as 98.6 °F, both exact under that formula.",
      },
      {
        q: "How do I convert Fahrenheit to Celsius?",
        a: "Subtract 32 and multiply by 5/9. Entering 32 °F gives 0 °C, and entering 0 °F gives -17.777778 °C in the Result panel with -17.77777778 °C in the sentence underneath.",
      },
      {
        q: "Why is Kelvin different from the other two?",
        a: "Kelvin has no offset to subtract and no degree sign: K = °C + 273.15. So 0 °C is 273.15 K and 100 °C is 373.15 K. Kelvin also cannot go below zero, although the converter will still calculate a mathematical result for a negative Kelvin input, as its note panel explains.",
      },
      {
        q: "Where do Celsius and Fahrenheit give the same reading?",
        a: "At -40. Converting -40 °C to Fahrenheit gives -40 °F, and converting -40 °F back to Celsius also gives -40 °C.",
      },
      {
        q: "How many decimal places are shown?",
        a: "Up to six in the Result panel and up to eight in the sentence below it, after rounding to twelve significant digits. A value such as 0 °F therefore appears as -17.777778 °C rather than a long string of digits.",
      },
      {
        q: "Can I use this for a temperature difference rather than a reading?",
        a: "Not directly. The converter treats what you type as a temperature reading, so 1 in Amount converts to 33.8 °F. If you are working with a change in temperature, remember that a rise of 1 °C equals a rise of 1.8 °F, and do that scaling yourself.",
      },
    ],
    accuracy:
      "The formulas are exact and are applied through Celsius in both directions, so there is no drift from repeated conversion. The only rounding is on screen: twelve significant digits internally, then at most six decimal places in the Result panel and eight in the sentence beneath it. Values below absolute zero are still calculated mathematically even though they cannot exist physically, and the tool converts single readings only — it has no way to express a temperature interval.",
  },

  "speed-converter": {
    intro:
      "Speeds are quoted in different units depending on the context, and this converter moves between the five you are most likely to meet: metres per second, kilometres per hour, miles per hour, knots and feet per second. Each is defined against metres per second, including the knot as one nautical mile per hour and the mile per hour as exactly 0.44704 m/s. That makes it handy for road signs, weather reports, marine and aviation figures, and physics problems.",
    instructions: [
      "Type the speed into the Amount box. The tool opens with 1 in Amount and the units set to Kilometres per hour and Miles per hour.",
      "Choose the unit you are converting from in the From list and the unit you want in the To list; the chosen symbol is shown inside the Amount box.",
      "Read the converted speed in the Result panel, with the target unit symbol beside it; the sentence below repeats the pair in words.",
      "Press Swap to flip the pair, which is the quickest way to check a conversion in both directions.",
      "Tap a Common conversions chip such as 100 Kilometres per hour → Miles per hour to load that pair instantly, or press Copy result to copy the sentence.",
    ],
    example: {
      input: "Type 100 in Amount, choose Kilometres per hour in From and Miles per hour in To.",
      result: "62.137119 mph in the Result panel; the sentence underneath reads 100 Kilometres per hour = 62.13711922 Miles per hour.",
    },
    faqs: [
      {
        q: "How do I convert kilometres per hour to miles per hour?",
        a: "One kilometre per hour is 0.621371 miles per hour in the Result panel (0.62137119 in the sentence below). So 100 km/h comes out as 62.137119 mph.",
      },
      {
        q: "What exactly is a knot?",
        a: "One nautical mile per hour, defined here as 1852 metres divided by 3600 seconds. That makes 1 knot equal to 1.852 km/h, and 20 knots equal to 37.04 km/h.",
      },
      {
        q: "How many metres per second is 60 miles per hour?",
        a: "Exactly 26.8224 m/s, because a mile per hour is defined as 0.44704 m/s. In the other direction, 10 m/s converts to 36 km/h.",
      },
      {
        q: "Why does 70 mph give 112.65408 km/h?",
        a: "Because the conversion is a plain ratio between the two definitions, not a rounded shortcut. The tool multiplies by the miles-per-hour factor and divides by the kilometres-per-hour factor, then prints the result to six decimal places.",
      },
      {
        q: "How many decimal places does the result show?",
        a: "At most six in the Result panel and at most eight in the sentence beneath it, after the figure is rounded to twelve significant digits. Where the answer is exact, such as 10 m/s to 36 km/h, no decimals appear at all.",
      },
      {
        q: "Can this converter handle acceleration or wind speed?",
        a: "No. It converts a single speed value. For wind, marine or aviation work you may also need to know whether a figure is a sustained speed, a gust or an average, because this tool applies no correction of that kind.",
      },
    ],
    accuracy:
      "All five factors are exact definitions, so the conversion itself introduces no error; only the display rounds, to twelve significant digits and then to six or eight decimal places. The knot is treated as a nautical mile per hour, and miles per hour as statute miles per hour. Results are plain ratios with no allowance for wind, current, vehicle speedometer error or measurement tolerance, so treat them as unit conversions rather than measured speeds.",
  },

  "area-converter": {
    intro:
      "Area conversions square the underlying length factors, which is why a square foot is 0.09290304 square metres rather than 0.3048. This converter covers square millimetres, centimetres, metres, kilometres, yards, feet and miles, plus the two land units that matter most in practice: hectares and acres. It is built for floor plans, plot sizes, roofing and tiling estimates, and any calculation where metric and imperial areas have to be compared.",
    instructions: [
      "Enter the area in the Amount box. The page opens with 1 in Amount and the units set to Acres and Hectares.",
      "Choose your starting unit in the From list and the unit you want in the To list; the symbol of the starting unit is shown inside the Amount box.",
      "Read the converted area in the Result panel; large figures are grouped with commas, and the sentence below repeats the conversion in full.",
      "Press Swap to reverse the pair, which is useful when you want to see the same plot in both hectares and acres.",
      "Use the Common conversions chips for ready-made pairs such as 1 Acres → Square metres or 100 Square metres → Square feet, and Copy result to copy the sentence.",
    ],
    example: {
      input: "Type 1 in Amount, choose Acres in From and Square metres in To.",
      result: "4,046.856422 m² in the Result panel; the sentence underneath shows 4,046.8564224 m².",
    },
    faqs: [
      {
        q: "How many square metres are in an acre?",
        a: "An acre is defined here as 4046.8564224 square metres. The Result panel shows 4,046.856422 m² and the sentence underneath keeps one more digit, 4,046.8564224 m².",
      },
      {
        q: "How many acres are in a hectare?",
        a: "One hectare is 10,000 square metres, so it converts to 2.471054 acres in the Result panel, or 2.47105381 in the sentence beneath it. One square kilometre is 100 hectares.",
      },
      {
        q: "Is a square foot simply 0.3048 square metres?",
        a: "No, that is the length factor. A square foot is 0.3048 × 0.3048 = 0.09290304 square metres, which the Result panel rounds to 0.092903 m² while the sentence underneath shows the full 0.09290304.",
      },
      {
        q: "How many square feet are in an acre, and acres in a square mile?",
        a: "One acre converts to 43,560 square feet, and one square mile converts to 640 acres. Both are exact relationships under the definitions used here.",
      },
      {
        q: "How many decimal places does an area result show?",
        a: "The figure is rounded to twelve significant digits, then shown with at most six decimal places in the Result panel and eight in the sentence below. Large results are grouped with commas, so 100 square metres to square feet reads 1,076.391042 ft².",
      },
      {
        q: "Can I use this for a property or flooring calculation?",
        a: "Yes, for converting an area you already know: 1200 square feet converts to 111.483648 square metres. The tool does not add wastage, coverage rates or irregular shapes, so any allowance for cutting or fitting has to be added by you.",
      },
    ],
    accuracy:
      "Every factor is an exact definition expressed against square metres, including the acre at 4046.8564224 m² and the square foot at 0.09290304 m², so only display rounding affects the printed figure. Results are rounded to twelve significant digits and shown to six decimal places, or eight in the sentence under the result. The converter uses international feet and miles rather than US survey units, and it has no unit for regional land measures, so check which definition a deed or contract uses before relying on the figure.",
  },

  "volume-converter": {
    intro:
      "Volume is where unit systems diverge most, so this converter keeps them apart on purpose: metric millilitres, litres and cubic metres, US customary gallons, fluid ounces, cups, tablespoons and teaspoons, and the Imperial gallon as a separate unit. One US gallon is 3.785411784 litres while one Imperial gallon is 4.54609 litres, and the tool never merges the two. That makes it practical for recipes, fuel and tank capacities, and packaging that crosses the Atlantic.",
    instructions: [
      "Type the volume into the Amount box. The tool opens with 1 in Amount and the units set to Litres and US gallons.",
      "Choose the unit you are converting from in the From list and the unit you want in the To list; US gallons and Imperial gallons are separate entries, so check the label before you convert.",
      "Read the converted volume in the Result panel, and use the sentence underneath to confirm which gallon or spoon measure was applied.",
      "Press Swap to reverse the pair, which is the fastest way to compare a US gallon with an Imperial gallon in both directions.",
      "Tap a Common conversions chip such as 1 US gallons → Litres or 1 Imperial gallons → Litres, or press Copy result to copy the sentence.",
    ],
    example: {
      input: "Type 1 in Amount, choose US gallons in From and Litres in To.",
      result: "3.785412 L in the Result panel; the sentence underneath shows 3.78541178 L.",
    },
    faqs: [
      {
        q: "What is the difference between a US gallon and an Imperial gallon?",
        a: "A US gallon is 3.785411784 litres and an Imperial gallon is 4.54609 litres, and both are listed separately. Converting 1 US gallon to Imperial gallons gives 0.832674, and 1 Imperial gallon to US gallons gives 1.20095.",
      },
      {
        q: "How many millilitres are in a US cup?",
        a: "The cup used here is 0.2365881765 litres, so 1 cup converts to 236.588177 mL in the Result panel and 236.5881765 mL in the sentence below it.",
      },
      {
        q: "Why does 16 US fluid ounces not give exactly 2 cups?",
        a: "Because the cup factor in this tool is a fraction smaller than eight US fluid ounces. The Result panel shows 2.000001 cups and the sentence beneath shows 2.00000051, which is the honest consequence of the stored factor rather than a rounding error in the display.",
      },
      {
        q: "How many fluid ounces are in a US gallon?",
        a: "Exactly 128. The US gallon and the US fluid ounce are both defined exactly, so 1 US gallon converts to 128 fl oz and 1 litre converts to 33.814023 fl oz.",
      },
      {
        q: "Are the spoons US or Imperial?",
        a: "US customary. A tablespoon is 0.01478676478125 litres and a teaspoon is 0.00492892159375 litres, so 3 teaspoons convert to exactly 1 tablespoon. Sixteen tablespoons show as 1 cup in the Result panel, with 1.00000025 in the sentence underneath.",
      },
      {
        q: "How many cups is 500 millilitres?",
        a: "500 mL converts to 2.113377 cups in the Result panel, or 2.11337695 cups in the sentence beneath it. For a recipe, round that to a sensible kitchen measure rather than chasing the last digits.",
      },
      {
        q: "Why does the Result panel show 3.785412 L rather than the full 3.785411784?",
        a: "That is display rounding. A US gallon is exactly 3.785411784 litres, but the figure is rounded to twelve significant digits and then printed with at most six decimal places in the Result panel and eight in the sentence beneath it, which gives 3.78541178 L there.",
      },
    ],
    accuracy:
      "The metric and US gallon, fluid ounce and spoon factors are exact definitions, and the Imperial gallon is the exact 4.54609 litres, so only the display rounds — to six decimal places in the Result panel and eight in the sentence beneath it. The stored cup factor of 0.2365881765 litres sits a hair below eight US fluid ounces, which is why cup conversions can show a tiny excess such as 2.000001 cups. Only US customary cups, tablespoons and teaspoons are offered; there are no Imperial pints or fluid ounces, and no unit for dry measures such as bushels.",
  },

  "time-converter": {
    intro:
      "Durations are easy to convert until you reach months and years, so this converter states its assumptions openly: a month is treated as 30.436875 days and a year as 365.2425 days, the Gregorian averages. Below that it uses exact units, from milliseconds and seconds up to minutes, hours, days and weeks. It is built for timeouts, logs, billing intervals, project estimates and any other span that has to be expressed in a different unit.",
    instructions: [
      "Type the duration into the Amount box. The page opens with 1 in Amount and the units set to Hours and Minutes.",
      "Choose the unit you are converting from in the From list and the unit you want in the To list; the two averaged units are labelled Months (avg) and Years (avg).",
      "Read the converted duration in the Result panel; the sentence underneath repeats it with both unit names spelled out.",
      "Press Swap to reverse the pair, for example to check hours to minutes and then minutes back to hours.",
      "Tap a Common conversions chip such as 1 Years (avg) → Days or 24 Hours → Days, and use Copy result when you need the sentence elsewhere.",
    ],
    example: {
      input: "Type 1 in Amount, choose Years (avg) in From and Days in To.",
      result: "365.2425 d, shown identically in the Result panel and in the sentence underneath because the figure is exact.",
    },
    faqs: [
      {
        q: "Why is a year 365.2425 days here?",
        a: "That is the average length of a year in the Gregorian calendar, and the tool defines a year as 31,556,952 seconds. One year therefore converts to exactly 365.2425 days, 8,765.82 hours or 31,556,952 seconds.",
      },
      {
        q: "How long is a month in this converter?",
        a: "A month is treated as 30.436875 days, which is 2,629,746 seconds, so 1 month converts to 730.485 hours. Twelve of these average months convert to exactly 1 year.",
      },
      {
        q: "Are weeks and days fixed?",
        a: "Yes. A week is exactly 7 days, so 1 week converts to 168 hours or 10,080 minutes, and 1 day converts to 1,440 minutes or 86,400 seconds. No daylight-saving adjustment is applied.",
      },
      {
        q: "How many decimal places does a duration show?",
        a: "The figure is rounded to twelve significant digits and printed with at most six decimal places in the Result panel and eight in the sentence below. Simple conversions stay short: 90 minutes shows as 1.5 hours and 500 milliseconds as 0.5 seconds.",
      },
      {
        q: "Can I use this for calendar dates and deadlines?",
        a: "No. It converts a duration, not a date, so it cannot tell you the number of days between two dates or account for months of 28, 30 or 31 days. Use it for lengths of time, and do calendar arithmetic separately.",
      },
      {
        q: "Why does the year unit say average?",
        a: "Because real calendar years are either 365 or 366 days, and real months vary from 28 to 31 days. The averages keep conversions consistent and reversible, but they will not match a specific month or year in a diary.",
      },
    ],
    accuracy:
      "Milliseconds through weeks use exact factors, while the month and year units are the stated Gregorian averages of 30.436875 and 365.2425 days, so results involving them are averages rather than calendar facts. Display rounding is the only other approximation: twelve significant digits internally, then at most six decimal places in the Result panel and eight in the sentence beneath it. The tool works on durations only, with no leap-second, time-zone or daylight-saving handling.",
  },

  "data-storage-converter": {
    intro:
      "Storage sizes are quoted in two different systems, and this converter keeps them visible rather than blurring them together: decimal SI units such as KB, MB, GB, TB and PB, which step by 1000, and binary IEC units such as KiB, MiB, GiB and TiB, which step by 1024. It also converts bits to bytes at eight bits per byte. That makes it useful for file sizes, disk capacities, download estimates and memory figures that never quite seem to match the label on the box.",
    instructions: [
      "Type the size into the Amount box. The tool opens with 1 in Amount and the units set to Gigabytes (SI) and Megabytes (SI).",
      "Choose the unit you are converting from in the From list and the unit you want in the To list; the labels say (SI) or (IEC) so you can see which system you are using.",
      "Read the converted size in the Result panel; the symbol beside it shows whether the answer is an SI or an IEC unit.",
      "Press Swap to reverse the pair, which is the quickest way to compare an SI figure with its IEC equivalent in both directions.",
      "Use the Common conversions chips for pairs such as 1 Gibibytes (IEC) → Mebibytes (IEC) or 1024 Kibibytes (IEC) → Megabytes (SI), and Copy result to copy the sentence.",
    ],
    example: {
      input: "Type 1 in Amount, choose Gibibytes (IEC) in From and Gigabytes (SI) in To.",
      result: "1.073742 GB in the Result panel; the sentence underneath shows 1.07374182 GB.",
    },
    faqs: [
      {
        q: "What is the difference between a gigabyte and a gibibyte?",
        a: "A gigabyte is 1,000,000,000 bytes and a gibibyte is 1,073,741,824 bytes. So 1 GiB converts to 1.073742 GB in the Result panel, and 1 GB converts to 0.931323 GiB.",
      },
      {
        q: "Why does a 1 TB drive show less than 1 TB on my computer?",
        a: "Usually because the drive is labelled in decimal SI units while the computer reports binary units. One terabyte converts to 0.909495 TiB here — the capacity is the same, only the unit system differs.",
      },
      {
        q: "How many bits are in a byte?",
        a: "Eight. The converter uses 1 byte = 8 bits, so 8 bits converts to 1 byte and 1 byte converts to 8 bits. Storage sizes are normally quoted in bytes, while transfer rates are often quoted in bits.",
      },
      {
        q: "How do I convert 1024 KiB to megabytes?",
        a: "Type 1024, choose Kibibytes (IEC) in From and Megabytes (SI) in To. The result is 1.048576 MB, because 1024 KiB is 1,048,576 bytes and a decimal megabyte is 1,000,000 bytes.",
      },
      {
        q: "Which units belong to which system?",
        a: "KB, MB, GB, TB and PB are decimal SI units that multiply by 1000 each step. KiB, MiB, GiB and TiB are binary IEC units that multiply by 1024. One kibibyte is 1024 bytes, and 1 KiB converts to 0.976563 KB.",
      },
      {
        q: "Why does 1 GiB to GB show 1.073742 instead of 1.073741824?",
        a: "That is display rounding only. The exact conversion is 1,073,741,824 bytes divided by 1,000,000,000, which is 1.073741824; the Result panel prints at most six decimal places and the sentence beneath it eight, giving 1.07374182 there.",
      },
      {
        q: "Are the sizes I type sent anywhere?",
        a: "No. The conversion is calculated in your browser and the figure you enter is never transmitted to the server. The site does record anonymous aggregate usage counts, and optional analytics or advertising cookies may be set if you accept them, but they never include the values you convert.",
      },
    ],
    accuracy:
      "The SI factors are exact powers of 1000 and the IEC factors exact powers of 1024, with 1 byte equal to 8 bits, so the two systems are never mixed silently and the only approximation is display rounding to six decimal places, or eight in the sentence under the result. Manufacturers and operating systems label capacity differently, which is why a drive can appear smaller than advertised; this tool converts the number you give it and does not model usable capacity, formatting overhead or file-system reserves. Very large figures are rounded to twelve significant digits before printing, so treat the output as a converted size rather than a byte-exact audit.",
  },

  "pressure-converter": {
    intro:
      "Pressure readings come with a confusing mix of units, and this converter moves between the six most common: pascals, kilopascals, bar, standard atmospheres, pounds per square inch and millimetres of mercury. The base is the pascal, with one standard atmosphere fixed at exactly 101325 pascals, which also makes 760 millimetres of mercury equal to one atmosphere. It is suited to tyre and workshop gauges, weather and altitude figures, and laboratory or medical readings that arrive in a different unit.",
    instructions: [
      "Type the pressure into the Amount box. The page opens with 1 in Amount and the units set to Pounds per square inch and Bar.",
      "Choose the unit you are converting from in the From list and the unit you want in the To list; the symbol of the unit you started from sits inside the Amount box.",
      "Read the converted pressure in the Result panel, and check the sentence underneath for the same conversion in full.",
      "Press Swap to reverse the pair, which helps when you are checking a reading against a gauge calibrated the other way round.",
      "Tap a Common conversions chip such as 1 Standard atmosphere → Pascal or 1 Bar → Pounds per square inch, or press Copy result to copy the sentence.",
    ],
    example: {
      input: "Type 32 in Amount, choose Pounds per square inch in From and Bar in To.",
      result: "2.206322 bar in the Result panel; the sentence underneath shows 2.20632233 bar.",
    },
    faqs: [
      {
        q: "How many psi are in a bar?",
        a: "One bar converts to 14.503774 psi in the Result panel, with 14.50377377 in the sentence beneath it. In the other direction, 1 psi converts to 0.068948 bar.",
      },
      {
        q: "What is a standard atmosphere?",
        a: "Exactly 101,325 pascals, which the converter shows as 101.325 kPa, 760 mmHg or 14.695949 psi. It is a defined reference pressure, not the actual air pressure where you are.",
      },
      {
        q: "How is a millimetre of mercury defined here?",
        a: "As 101325 divided by 760 pascals, so 1 mmHg converts to 133.322368 Pa and 760 mmHg converts to exactly 1 atm. A reading of 120 mmHg converts to 15.998684 kPa.",
      },
      {
        q: "Does the converter distinguish gauge pressure from absolute pressure?",
        a: "No. Every figure is treated as the same kind of pressure, so if your reading is gauge pressure and you need absolute pressure you must add about one atmosphere, 101.325 kPa, yourself. Tyre gauges normally read gauge pressure, which is why this matters in practice.",
      },
      {
        q: "How many decimal places does a pressure result show?",
        a: "The figure is rounded to twelve significant digits and shown with at most six decimal places in the Result panel and eight in the sentence below. Because the input is often already rounded, small differences appear: typing 14.6959 psi gives 101.324664 kPa rather than 101.325 kPa.",
      },
      {
        q: "What is a typical tyre pressure in bar?",
        a: "As a conversion, 32 psi is 2.206322 bar and 2.5 bar is 36.259434 psi. The correct pressure for a vehicle is the one on its placard or in the manual, so use the converter for the arithmetic rather than for a recommendation.",
      },
    ],
    accuracy:
      "The factors are exact definitions: one atmosphere is 101325 pascals, one bar is 100000 pascals, and a millimetre of mercury is 101325/760 pascals, so any imprecision comes from display rounding to six decimal places, or eight in the sentence beneath the result. The converter does not separate gauge from absolute pressure, and it applies no temperature correction to millimetres of mercury, so it should not be used to reconcile readings taken under different conventions without adjusting for that yourself. As always, verify figures that matter for engineering, medical or safety decisions against the instrument or standard they came from.",
  },
};
