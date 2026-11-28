import { UndergroundRolls } from "./rolls.mjs";

export const UNDERGROUND = {};

UNDERGROUND.tokenRulerColors = {
  move: 0xd6d0d0,
  faster: 0x1ded83,
  top: 0xf0b537,
  beyond: 0xf75049,
};

UNDERGROUND.resourceColors = {
  stress: 0x5ef6ff,
  woundLevel: 0x1ded83,
}

UNDERGROUND.multiples = {
  "-6": "x 1/4",
  "-5": "x 1/3",
  "-3": "x 1/2",
  "+3": "x 2",
  "+5": "x 3",
  "+6": "x 4",
  "+7": "x 5",
  "+10": "x 10",
  "+13": "x 20",
  "+17": "x 50",
  "+20": "x 100",
  "+27": "x 500",
  "+30": "x 1000",
  "+40": "x 10,000",
  "+50": "x 100,000",
  "+60": "x 1,000,000"
};

UNDERGROUND.benchmarks = {
  "-17": {
    "weight": "2 lbs.",
    "distance": "2 inches",
    "time": "0.0625 second",
    "volume": "1 cu. ft.",
    "information": ""
  },
  "-16": {
    "weight": "2 1/2 lbs.",
    "distance": "3 inches",
    "time": "0.09375 second",
    "volume": "1 cu. ft.",
    "information": ""
  },
  "-15": {
    "weight": "3 lbs.",
    "distance": "3 1/5 inches",
    "time": "0.125 second",
    "volume": "2 cu. ft.",
    "information": ""
  },
  "-14": {
    "weight": "3 1/2 lbs.",
    "distance": "4 1/2 inches",
    "time": "0.125 second",
    "volume": "2 cu. ft.",
    "information": ""
  },
  "-13": {
    "weight": "5 lbs.",
    "distance": "6 inches",
    "time": "0.1875 second",
    "volume": "3 cu. ft.",
    "information": ""
  },
  "-12": {
    "weight": "6 1/4 lbs.",
    "distance": "7 1/2 inches",
    "time": "0.25 second",
    "volume": "3 cu. ft.",
    "information": ""
  },
  "-11": {
    "weight": "7 1/2 lbs.",
    "distance": "9 inches",
    "time": "0.25 second",
    "volume": "4 cu. ft.",
    "information": ""
  },
  "-10": {
    "weight": "10 lbs.",
    "distance": "1 feet",
    "time": "0.375 second",
    "volume": "5 cu. ft.",
    "information": ""
  },
  "-9": {
    "weight": "12.5 lbs.",
    "distance": "1 1/4 feet",
    "time": "0.5 second",
    "volume": "6 cu. ft.",
    "information": ""
  },
  "-8": {
    "weight": "15 lbs.",
    "distance": "1 1/2 feet",
    "time": "0.5 second",
    "volume": "8 cu. ft.",
    "information": ""
  },
  "-7": {
    "weight": "20 lbs.",
    "distance": "2 feet",
    "time": "0.75 second",
    "volume": "10 cu. ft.",
    "information": ""
  },
  "-6": {
    "weight": "25 lbs.",
    "distance": "2 1/2 feet",
    "time": "1 second",
    "volume": "13 cu. ft.",
    "information": ""
  },
  "-5": {
    "weight": "30 lbs.",
    "distance": "3 feet",
    "time": "1 second",
    "volume": "15 cu. ft.",
    "information": ""
  },
  "-4": {
    "weight": "40 lbs.",
    "distance": "4 feet",
    "time": "1 1/2 seconds",
    "volume": "20 cu. ft.",
    "information": "Sentence"
  },
  "-3": {
    "weight": "50 lbs.",
    "distance": "5 feet",
    "time": "2 seconds",
    "volume": "25 cu. ft.",
    "information": ""
  },
  "-2": {
    "weight": "60 lbs. (sack of grain)",
    "distance": "6 feet",
    "time": "2 1/2 seconds",
    "volume": "32 cu. ft.",
    "information": ""
  },
  "-1": {
    "weight": "75 lbs.",
    "distance": "7 feet",
    "time": "3 seconds",
    "volume": "40 cu. ft.",
    "information": ""
  },
  "0": {
    "weight": "100 lbs. (child)",
    "distance": "10 feet",
    "time": "4 seconds (1)",
    "volume": "50 cu. ft.",
    "information": "Paragraph"
  },
  "1": {
    "weight": "125 lbs. (avg. adult female)",
    "distance": "12 feet",
    "time": "5 seconds",
    "volume": "64 cu. ft. (pantry)",
    "information": ""
  },
  "2": {
    "weight": "150 lbs.",
    "distance": "15 feet",
    "time": "6 seconds",
    "volume": "80 cu. ft.",
    "information": ""
  },
  "3": {
    "weight": "200 lbs. (avg. adult male)",
    "distance": "20 feet",
    "time": "8 seconds (2)",
    "volume": "100 cu. ft.",
    "information": "Typed page"
  },
  "4": {
    "weight": "250 lbs.",
    "distance": "25 feet",
    "time": "10 seconds",
    "volume": "125 cu. ft. (lg. tent)",
    "information": ""
  },
  "5": {
    "weight": "300 lbs.",
    "distance": "30 feet",
    "time": "12 seconds (3)",
    "volume": "150 cu. ft.",
    "information": ""
  },
  "6": {
    "weight": "400 lbs.",
    "distance": "40 feet",
    "time": "15 seconds (4)",
    "volume": "200 cu. ft.",
    "information": "2 typed pages"
  },
  "7": {
    "weight": "500 lbs.",
    "distance": "50 feet",
    "time": "20 seconds (5)",
    "volume": "250 cu. ft. (bathroom)",
    "information": ""
  },
  "8": {
    "weight": "600 lbs.",
    "distance": "60 feet",
    "time": "24 seconds (6)",
    "volume": "300 cu. ft.",
    "information": ""
  },
  "9": {
    "weight": "800 lbs. (small tree)",
    "distance": "80 feet",
    "time": "30 seconds (8)",
    "volume": "400 cu. ft.",
    "information": "1000 words"
  },
  "10": {
    "weight": "1000 lbs. (large animal)",
    "distance": "100 feet",
    "time": "40 seconds (10)",
    "volume": "500 cu. ft.",
    "information": ""
  },
  "11": {
    "weight": "1200 lbs.",
    "distance": "120 feet",
    "time": "48 seconds (12)",
    "volume": "600 cu. ft.",
    "information": ""
  },
  "12": {
    "weight": "1500 lbs.",
    "distance": "150 feet",
    "time": "1 minute (15)",
    "volume": "800 cu. ft. (living room)",
    "information": "Chapter of a novel"
  },
  "13": {
    "weight": "1 ton",
    "distance": "200 feet",
    "time": "1 1/4 minutes (19)",
    "volume": "1,000 cu. ft.",
    "information": ""
  },
  "14": {
    "weight": "1 1/4 tons",
    "distance": "250 feet",
    "time": "1 1/2 minutes (23)",
    "volume": "1,200 cu. ft.",
    "information": ""
  },
  "15": {
    "weight": "1 1/2 tons (small car)",
    "distance": "100 yards",
    "time": "2 minutes (30)",
    "volume": "1,600 cu. ft. (store front)",
    "information": "Term paper"
  },
  "16": {
    "weight": "2 tons",
    "distance": "125 yards",
    "time": "2 1/2 minutes (38)",
    "volume": "2,000 cu. ft.",
    "information": ""
  },
  "17": {
    "weight": "2 1/2 tons (large car)",
    "distance": "150 yards",
    "time": "3 minutes (45)",
    "volume": "2,500 cu. ft.",
    "information": ""
  },
  "18": {
    "weight": "3 tons (elephant)",
    "distance": "200 yards",
    "time": "4 minutes (60)",
    "volume": "3,200 cu. ft. (studio apt.)",
    "information": "Short story"
  },
  "19": {
    "weight": "4 tons",
    "distance": "250 yards",
    "time": "5 minutes (75)",
    "volume": "4,000 cu. ft.",
    "information": ""
  },
  "20": {
    "weight": "5 tons",
    "distance": "300 yards",
    "time": "6 minutes (90)",
    "volume": "5,000 cu. ft.",
    "information": ""
  },
  "21": {
    "weight": "6 tons",
    "distance": "400 yards",
    "time": "8 minutes (120)",
    "volume": "6,400 cu. ft. (small apt.)",
    "information": "64K memory"
  },
  "22": {
    "weight": "8 tons (semi-truck)",
    "distance": "1/4 mile",
    "time": "10 minutes (150)",
    "volume": "8,000 cu. ft.",
    "information": ""
  },
  "23": {
    "weight": "10 tons",
    "distance": "600 yards",
    "time": "12 minutes (180)",
    "volume": "10,000 cu. ft.",
    "information": ""
  },
  "24": {
    "weight": "12 tons (light tank)",
    "distance": "800 yards",
    "time": "16 minutes (225)",
    "volume": "12,500 cu. ft. (house)",
    "information": "Novella"
  },
  "25": {
    "weight": "16 tons",
    "distance": "1/2 mile",
    "time": "20 minutes (300)",
    "volume": "15,000 cu. ft.",
    "information": ""
  },
  "26": {
    "weight": "20 tons",
    "distance": "1200 yards",
    "time": "24 minutes (360)",
    "volume": "20,000 cu. ft.",
    "information": ""
  },
  "27": {
    "weight": "25 tons (DC-9 airplane)",
    "distance": "1600 yards",
    "time": "30 minutes (450)",
    "volume": "25,000 cu. ft. (2 flat)",
    "information": "Paperback novel"
  },
  "28": {
    "weight": "32 tons (battle tank)",
    "distance": "1 mile",
    "time": "40 minutes (600)",
    "volume": "30,000 cu. ft.",
    "information": ""
  },
  "29": {
    "weight": "40 tons",
    "distance": "1 1/4 miles",
    "time": "48 minutes (720)",
    "volume": "40,000 cu. ft.",
    "information": ""
  },
  "30": {
    "weight": "50 tons",
    "distance": "1 1/2 miles",
    "time": "1 hour (900)",
    "volume": "50,000 cu. ft. (4 flat)",
    "information": "Elementary textbook"
  },
  "31": {
    "weight": "64 tons (blue whale)",
    "distance": "2 miles",
    "time": "1 1/4 hours (1125)",
    "volume": "60,000 cu. ft.",
    "information": ""
  },
  "32": {
    "weight": "80 tons",
    "distance": "2 1/2 miles",
    "time": "1 1/2 hours (1350)",
    "volume": "80,000 cu. ft.",
    "information": ""
  },
  "33": {
    "weight": "100 tons",
    "distance": "3 miles",
    "time": "2 hours (1800)",
    "volume": "100,000 cu. ft.",
    "information": "1 megabyte"
  },
  "34": {
    "weight": "125 tons (Boeing 747 plane)",
    "distance": "4 miles",
    "time": "2 1/2 hours (2250)",
    "volume": "120,000 cu. ft.",
    "information": ""
  },
  "35": {
    "weight": "150 tons",
    "distance": "5 miles",
    "time": "3 hours (2700)",
    "volume": "150,000 cu. ft. (warehouse)",
    "information": ""
  },
  "36": {
    "weight": "200 tons",
    "distance": "6 miles",
    "time": "4 hours (3600)",
    "volume": "200,000 cu. ft.",
    "information": "War and Peace"
  },
  "37": {
    "weight": "250 tons",
    "distance": "8 miles",
    "time": "5 hours (4500)",
    "volume": "240,000 cu. ft.",
    "information": ""
  },
  "38": {
    "weight": "300 tons",
    "distance": "10 miles",
    "time": "6 hours (5400)",
    "volume": "300,000 cu. ft.",
    "information": ""
  },
  "33": {
    "weight": "100 tons",
    "distance": "3 miles",
    "time": "2 hours (1800)",
    "volume": "100,000 cu. ft.",
    "information": "1 megabyte"
  },
  "34": {
    "weight": "125 tons (Boeing 747 plane)",
    "distance": "4 miles",
    "time": "2 1/2 hours (2250)",
    "volume": "120,000 cu. ft.",
    "information": ""
  },
  "35": {
    "weight": "150 tons",
    "distance": "5 miles",
    "time": "3 hours (2700)",
    "volume": "150,000 cu. ft. (warehouse)",
    "information": ""
  },
  "36": {
    "weight": "200 tons",
    "distance": "6 miles",
    "time": "4 hours (3600)",
    "volume": "200,000 cu. ft.",
    "information": "War and Peace"
  },
  "37": {
    "weight": "250 tons",
    "distance": "8 miles",
    "time": "5 hours (4500)",
    "volume": "240,000 cu. ft.",
    "information": ""
  },
  "38": {
    "weight": "300 tons",
    "distance": "10 miles",
    "time": "6 hours (5400)",
    "volume": "300,000 cu. ft.",
    "information": ""
  },
  "39": {
    "weight": "400 tons (Freighter)",
    "distance": "12 miles",
    "time": "8 hours (7200)",
    "volume": "400,000 cu. ft.",
    "information": ""
  },
  "40": {
    "weight": "500 tons",
    "distance": "16 miles",
    "time": "10 hours (9000)",
    "volume": "480,000 cu. ft.",
    "information": ""
  },
  "41": {
    "weight": "600 tons",
    "distance": "20 miles",
    "time": "12 hours (10800)",
    "volume": "600,000 cu. ft. (8 story building)",
    "information": ""
  },
  "42": {
    "weight": "800 tons (Destroyer)",
    "distance": "24 miles",
    "time": "16 hours (14400)",
    "volume": "800,000 cu. ft.",
    "information": ""
  },
  "43": {
    "weight": "1000 tons",
    "distance": "32 miles",
    "time": "20 hours (18000)",
    "volume": "960,000 cu. ft.",
    "information": ""
  },
  "44": {
    "weight": "1200 tons",
    "distance": "40 miles",
    "time": "1 day",
    "volume": "1,200,000 cu. ft.",
    "information": ""
  },
  "45": {
    "weight": "1600 tons (small building)",
    "distance": "48 miles",
    "time": "1 1/4 days",
    "volume": "1,600,000 cu. ft.",
    "information": ""
  },
  "46": {
    "weight": "2000 tons",
    "distance": "64 miles",
    "time": "1 1/2 days",
    "volume": "1,920,000 cu. ft.",
    "information": ""
  },
  "47": {
    "weight": "2400 tons",
    "distance": "80 miles",
    "time": "2 days",
    "volume": "2,400,000 cu. ft.",
    "information": ""
  },
  "48": {
    "weight": "3200 tons",
    "distance": "96 miles",
    "time": "2 1/2 days",
    "volume": "3,200,000 cu. ft.",
    "information": "Encyclopedias"
  },
  "49": {
    "weight": "4000 tons",
    "distance": "128 miles",
    "time": "3 days",
    "volume": "3,840,000 cu. ft.",
    "information": ""
  },
  "50": {
    "weight": "4800 tons",
    "distance": "160 miles",
    "time": "4 days",
    "volume": "4,800,000 cu. ft.",
    "information": ""
  },
  "51": {
    "weight": "6400 tons",
    "distance": "192 miles",
    "time": "5 days",
    "volume": "6,400,000 cu. ft.",
    "information": ""
  },
  "52": {
    "weight": "8000 tons",
    "distance": "256 miles",
    "time": "6 days",
    "volume": "7,680,000 cu. ft.",
    "information": ""
  },
  "53": {
    "weight": "9600 tons",
    "distance": "320 miles",
    "time": "8 days",
    "volume": "9,600,000 cu. ft.",
    "information": ""
  },
  "54": {
    "weight": "12800 tons",
    "distance": "384 miles",
    "time": "10 days",
    "volume": "12,800,000 cu. ft.",
    "information": ""
  },
  "55": {
    "weight": "16000 tons",
    "distance": "512 miles",
    "time": "12 days",
    "volume": "15,360,000 cu. ft.",
    "information": ""
  },
  "56": {
    "weight": "19200 tons",
    "distance": "640 miles",
    "time": "16 days",
    "volume": "19,200,000 cu. ft. (skyscraper)",
    "information": ""
  },
  "57": {
    "weight": "25600 tons",
    "distance": "768 miles",
    "time": "20 days",
    "volume": "25,600,000 cu. ft.",
    "information": ""
  },
  "58": {
    "weight": "32000 tons",
    "distance": "1024 miles",
    "time": "24 days",
    "volume": "30,720,000 cu. ft.",
    "information": ""
  },
  "59": {
    "weight": "38400 tons",
    "distance": "1280 miles",
    "time": "1 month",
    "volume": "38,400,000 cu. ft.",
    "information": ""
  },
  "60": {
    "weight": "51200 tons",
    "distance": "1536 miles",
    "time": "1 1/4 months",
    "volume": "51,200,000 cu. ft.",
    "information": ""
  },
  "61": {
    "weight": "64000 tons",
    "distance": "2048 miles",
    "time": "1 1/2 months",
    "volume": "61,440,000 cu. ft.",
    "information": ""
  },
  "62": {
    "weight": "76800 tons",
    "distance": "2560 miles",
    "time": "2 months",
    "volume": "76,800,000 cu. ft.",
    "information": ""
  },
  "63": {
    "weight": "102400 tons",
    "distance": "3072 miles",
    "time": "2 1/2 months",
    "volume": "102,400,000 cu. ft.",
    "information": ""
  },
  "64": {
    "weight": "128000 tons",
    "distance": "4096 miles",
    "time": "3 months",
    "volume": "122,880,000 cu. ft.",
    "information": ""
  },
  "65": {
    "weight": "153600 tons",
    "distance": "5120 miles",
    "time": "4 months",
    "volume": "153,600,000 cu. ft.",
    "information": ""
  },
  "66": {
    "weight": "204800 tons",
    "distance": "6144 miles",
    "time": "5 months",
    "volume": "204,800,000 cu. ft.",
    "information": ""
  },
  "67": {
    "weight": "256000 tons",
    "distance": "8192 miles",
    "time": "6 months",
    "volume": "245,760,000 cu. ft.",
    "information": ""
  },
  "68": {
    "weight": "307200 tons",
    "distance": "10240 miles",
    "time": "8 months",
    "volume": "307,200,000 cu. ft.",
    "information": ""
  },
  "69": {
    "weight": "409600 tons",
    "distance": "12288 miles",
    "time": "10 months",
    "volume": "409,600,000 cu. ft.",
    "information": ""
  },
  "70": {
    "weight": "512000 tons",
    "distance": "16384 miles",
    "time": "1 year",
    "volume": "491,520,000 cu. ft.",
    "information": ""
  },
  "71": {
    "weight": "614400 tons",
    "distance": "20480 miles",
    "time": "1 1/4 years",
    "volume": "614,400,000 cu. ft.",
    "information": ""
  },
  "72": {
    "weight": "819200 tons",
    "distance": "24576 miles",
    "time": "1 1/2 years",
    "volume": "819,200,000 cu. ft.",
    "information": ""
  },
  "73": {
    "weight": "1024000 tons",
    "distance": "32768 miles",
    "time": "2 years",
    "volume": "983,040,000 cu. ft.",
    "information": ""
  },
  "74": {
    "weight": "1228800 tons",
    "distance": "40960 miles",
    "time": "2 1/2 years",
    "volume": "1,228,800,000 cu. ft.",
    "information": ""
  },
  "75": {
    "weight": "1638400 tons",
    "distance": "49152 miles",
    "time": "3 years",
    "volume": "1,638,400,000 cu. ft.",
    "information": ""
  },
  "76": {
    "weight": "2048000 tons",
    "distance": "65536 miles",
    "time": "4 years",
    "volume": "1,966,080,000 cu. ft.",
    "information": ""
  },
  "77": {
    "weight": "2457600 tons",
    "distance": "81920 miles",
    "time": "5 years",
    "volume": "2,457,600,000 cu. ft.",
    "information": ""
  },
  "78": {
    "weight": "3276800 tons",
    "distance": "98304 miles",
    "time": "6 years",
    "volume": "3,276,800,000 cu. ft.",
    "information": ""
  },
  "79": {
    "weight": "4096000 tons",
    "distance": "131072 miles",
    "time": "8 years",
    "volume": "3,932,160,000 cu. ft.",
    "information": ""
  },
  "80": {
    "weight": "4915200 tons",
    "distance": "163840 miles",
    "time": "10 years",
    "volume": "4,915,200,000 cu. ft.",
    "information": ""
  },
  "81": {
    "weight": "6553600 tons",
    "distance": "196608 miles",
    "time": "12 years",
    "volume": "6,553,600,000 cu. ft.",
    "information": ""
  },
  "82": {
    "weight": "8192000 tons",
    "distance": "262144 miles",
    "time": "16 years",
    "volume": "7,864,320,000 cu. ft.",
    "information": ""
  },
  "83": {
    "weight": "9830400 tons",
    "distance": "327680 miles",
    "time": "20 years",
    "volume": "9,830,400,000 cu. ft.",
    "information": ""
  },
  "84": {
    "weight": "13107200 tons",
    "distance": "393216 miles",
    "time": "24 years",
    "volume": "13,107,200,000 cu. ft.",
    "information": ""
  },
  "85": {
    "weight": "16384000 tons",
    "distance": "524288 miles",
    "time": "32 years",
    "volume": "15,728,640,000 cu. ft.",
    "information": ""
  },
  "86": {
    "weight": "19660800 tons",
    "distance": "655360 miles",
    "time": "40 years",
    "volume": "19,660,800,000 cu. ft.",
    "information": ""
  },
  "87": {
    "weight": "26214400 tons",
    "distance": "786432 miles",
    "time": "48 years",
    "volume": "26,214,400,000 cu. ft.",
    "information": ""
  },
  "88": {
    "weight": "32768000 tons",
    "distance": "1048576 miles",
    "time": "64 years",
    "volume": "31,457,280,000 cu. ft.",
    "information": ""
  },
  "89": {
    "weight": "39321600 tons",
    "distance": "1310720 miles",
    "time": "80 years",
    "volume": "39,321,600,000 cu. ft.",
    "information": ""
  },
  "90": {
    "weight": "52428800 tons",
    "distance": "1572864 miles",
    "time": "96 years",
    "volume": "52,428,800,000 cu. ft.",
    "information": ""
  },
  "91": {
    "weight": "65536000 tons",
    "distance": "2097152 miles",
    "time": "128 years",
    "volume": "62,914,560,000 cu. ft.",
    "information": ""
  },
  "92": {
    "weight": "78643200 tons",
    "distance": "2621440 miles",
    "time": "160 years",
    "volume": "78,643,200,000 cu. ft.",
    "information": ""
  },
  "93": {
    "weight": "104857600 tons",
    "distance": "3145728 miles",
    "time": "192 years",
    "volume": "104,857,600,000 cu. ft.",
    "information": ""
  },
  "94": {
    "weight": "131072000 tons",
    "distance": "4194304 miles",
    "time": "256 years",
    "volume": "125,829,120,000 cu. ft.",
    "information": ""
  },
  "95": {
    "weight": "157286400 tons",
    "distance": "5242880 miles",
    "time": "320 years",
    "volume": "157,286,400,000 cu. ft.",
    "information": ""
  },
  "96": {
    "weight": "209715200 tons",
    "distance": "6291456 miles",
    "time": "384 years",
    "volume": "209,715,200,000 cu. ft.",
    "information": ""
  },
  "97": {
    "weight": "262144000 tons",
    "distance": "8388608 miles",
    "time": "512 years",
    "volume": "251,658,240,000 cu. ft.",
    "information": ""
  },
  "98": {
    "weight": "314572800 tons",
    "distance": "10485760 miles",
    "time": "640 years",
    "volume": "314,572,800,000 cu. ft.",
    "information": ""
  },
  "99": {
    "weight": "419430400 tons",
    "distance": "12582912 miles",
    "time": "768 years",
    "volume": "419,430,400,000 cu. ft.",
    "information": ""
  },
  "100": {
    "weight": "524288000 tons",
    "distance": "16777216 miles",
    "time": "1024 years",
    "volume": "503,316,480,000 cu. ft.",
    "information": ""
  }
};

UNDERGROUND.attributes = {
  strength: "UNDERGROUND.Attribute.Strength.long",
  dexterity: "UNDERGROUND.Attribute.Dexterity.long",
  speed: "UNDERGROUND.Attribute.Speed.long",
  resilience: "UNDERGROUND.Attribute.Resilience.long",
  intellect: "UNDERGROUND.Attribute.Intellect.long",
  willpower: "UNDERGROUND.Attribute.Willpower.long",
  aura: "UNDERGROUND.Attribute.Aura.long",
};

UNDERGROUND.attributeAbbreviations = {
  strength: "UNDERGROUND.Attribute.Strength.abbr",
  dexterity: "UNDERGROUND.Attribute.Dexterity.abbr",
  speed: "UNDERGROUND.Attribute.Speed.abbr",
  resilience: "UNDERGROUND.Attribute.Resilience.abbr",
  intellect: "UNDERGROUND.Attribute.Intellect.abbr",
  willpower: "UNDERGROUND.Attribute.Willpower.abbr",
  aura: "UNDERGROUND.Attribute.Aura.abbr",
};

UNDERGROUND.attributeBonus = {
  4: 1,
  8: 2,
  12: 3,
  15: 4,
  18: 5,
  20: 6,
  21: 7,
  22: 8,
};

UNDERGROUND.woundLevels = {
  ok: "UNDERGROUND.WoundLevel.OK.long",
  lw: "UNDERGROUND.WoundLevel.LW.long",
  mw: "UNDERGROUND.WoundLevel.MW.long",
  hw: "UNDERGROUND.WoundLevel.HW.long",
  in: "UNDERGROUND.WoundLevel.IN.long",
  kl: "UNDERGROUND.WoundLevel.KL.long",
};

UNDERGROUND.woundLevelsAll = {
  ok: "UNDERGROUND.WoundLevel.OK.long",
  lw: "UNDERGROUND.WoundLevel.LW.long",
  mw: "UNDERGROUND.WoundLevel.MW.long",
  hw: "UNDERGROUND.WoundLevel.HW.long",
  in: "UNDERGROUND.WoundLevel.IN.long",
  kl: "UNDERGROUND.WoundLevel.KL.long",
  stn: "UNDERGROUND.WoundLevel.STN.long",
  ko: "UNDERGROUND.WoundLevel.KO.long",
};

UNDERGROUND.woundLevelAbbreviations = {
  ok: "UNDERGROUND.WoundLevel.OK.abbr",
  lw: "UNDERGROUND.WoundLevel.LW.abbr",
  mw: "UNDERGROUND.WoundLevel.MW.abbr",
  hw: "UNDERGROUND.WoundLevel.HW.abbr",
  in: "UNDERGROUND.WoundLevel.IN.abbr",
  kl: "UNDERGROUND.WoundLevel.KL.abbr",
};

UNDERGROUND.woundLevelValues = {
  ok: 0,
  lw: 1,
  mw: 2,
  hw: 3,
  in: 4,
  kl: 5,
};
UNDERGROUND.woundValueLevels = Object.fromEntries(
  Object.entries(UNDERGROUND.woundLevelValues).map(([k, v]) => [v, k])
);

UNDERGROUND.damage = {
  "": "",
  lw: "UNDERGROUND.WoundLevel.LW.abbr",
  mw: "UNDERGROUND.WoundLevel.MW.abbr",
  hw: "UNDERGROUND.WoundLevel.HW.abbr",
  in: "UNDERGROUND.WoundLevel.IN.abbr",
  kl: "UNDERGROUND.WoundLevel.KL.abbr",
  stn: "UNDERGROUND.WoundLevel.STN.abbr",
  ko: "UNDERGROUND.WoundLevel.KO.abbr",
};

UNDERGROUND.woundLevelAdded = {
  ok: {
    ok: "ok",
    lw: "lw",
    mw: "mw",
    hw: "hw",
    in: "in",
    kl: "kl"
  },
  lw: {
    ok: "lw",
    lw: "mw",
    mw: "hw",
    hw: "in",
    in: "kl",
    kl: "kl"
  },
  mw: {
    ok: "mw",
    lw: "hw",
    mw: "in",
    hw: "kl",
    in: "kl",
    kl: "kl"
  },
  hw: {
    ok: "hw",
    lw: "in",
    mw: "kl",
    hw: "kl",
    in: "kl",
    kl: "kl"
  },
  in: {
    ok: "in",
    lw: "kl",
    mw: "kl",
    hw: "kl",
    in: "kl",
    kl: "kl"
  }
};

UNDERGROUND.recover = {
  lw: 3,
  mw: 6,
  hw: 9,
  in: 12,
};

UNDERGROUND.recoverWoundLevel = {
  lw: "ok",
  mw: "lw",
  hw: "mw",
  in: "hw",
};

UNDERGROUND.psychoses = {
  catatonia: "UNDERGROUND.Psychosis.Catatonia",
  homicidalMania: "UNDERGROUND.Psychosis.HomicidalMania",
  melancholia: "UNDERGROUND.Psychosis.Melancholia",
  multiplePersonalityDisorder: "UNDERGROUND.Psychosis.MultiplePersonalityDisorder",
  panicDisorder: "UNDERGROUND.Psychosis.PanicDisorder",
  paranoia: "UNDERGROUND.Psychosis.Paranoia",
  sociopathy: "UNDERGROUND.Psychosis.Sociopathy",
  schizophrenia: "UNDERGROUND.Psychosis.Schizophrenia",
};

UNDERGROUND.medication = {
  catatonia: "UNDERGROUND.Medication.Clozapine.name",
  homicidalMania: "UNDERGROUND.Medication.Lithium.name",
  melancholia: "UNDERGROUND.Medication.Fluoxetine.name",
  multiplePersonalityDisorder: "UNDERGROUND.Medication.Haloperidol.name",
  panicDisorder: "UNDERGROUND.Medication.Alprazolam.name",
  paranoia: "UNDERGROUND.Medication.Clozapine.name",
  sociopathy: "UNDERGROUND.Medication.Lithium.name",
  schizophrenia: "UNDERGROUND.Medication.Clozapine.name",
}

UNDERGROUND.medicationSideEffects = {
  catatonia: "UNDERGROUND.Medication.Clozapine.sideEffects",
  homicidalMania: "UNDERGROUND.Medication.Lithium.sideEffects",
  melancholia: "UNDERGROUND.Medication.Fluoxetine.sideEffects",
  multiplePersonalityDisorder: "UNDERGROUND.Medication.Haloperidol.sideEffects",
  panicDisorder: "UNDERGROUND.Medication.Alprazolam.sideEffects",
  paranoia: "UNDERGROUND.Medication.Clozapine.sideEffects",
  sociopathy: "UNDERGROUND.Medication.Lithium.sideEffects",
  schizophrenia: "UNDERGROUND.Medication.Clozapine.sideEffects",
}

UNDERGROUND.boostedHeightWeight = {
  15: { height: "6'8", weight: "280 lbs.", rating: -2 },
  17: { height: "7'0", weight: "310 lbs.", rating: -1 },
  19: { height: "7'6", weight: "360 lbs.", rating: -1 },
  21: { height: "8'0", weight: "420 lbs.", rating: -1 },
  23: { height: "9'0", weight: "555 lbs.", rating: -1 },
  25: { height: "10'0", weight: "710 lbs.", rating: 0 },
  27: { height: "12'0", weight: "850 lbs.", rating: 1 },
  29: { height: "14'0", weight: "1200 lbs.", rating: 1 },
};

UNDERGROUND.enhancementCosts = {
  0: [0, 0, 0, 0, 0],
  1: [1, 2, 3, 4, 5],
  2: [2, 3, 4, 5, 6],
  3: [3, 4, 5, 6, 7],
  4: [4, 5, 6, 7, 9],
  5: [5, 6, 7, 8, 11],
  6: [6, 7, 8, 10, 13],
  7: [7, 8, 9, 12, 16],
  8: [8, 9, 11, 15, 19],
  9: [9, 10, 13, 17, 22],
  10: [10, 11, 15, 20, 26],
  11: [11, 12, 18, 24, 30],
  12: [12, 13, 20, 27, 34],
  13: [13, 15, 23, 31, 39],
  14: [14, 17, 26, 35, 44],
  15: [15, 19, 29, 39, 49],
  16: [16, 22, 33, 44, 55],
  17: [17, 24, 36, 48, 61],
  18: [18, 26, 40, 53, 67],
  19: [19, 29, 44, 59, 74],
  20: [20, 32, 48, 64, 81],
  21: [21, 35, 52, 70, 88],
  22: [22, 38, 57, 76, 96],
  23: [23, 41, 62, 83, 104],
  24: [24, 44, 67, 89, 112],
  25: [25, 48, 72, 96, 121],
  26: [26, 52, 78, 104, 130],
  27: [27, 55, 83, 111, 139],
  28: [29, 59, 89, 119, 149],
  29: [31, 63, 95, 127, 159],
  30: [33, 67, 101, 135, 169],
  x: [2, 4, 6, 8, 10],
};

UNDERGROUND.surgeon = {
  200000: 7,
  700000: 9,
  1000000: 12,
};
UNDERGROUND.surgery = {
  f: -2,
  d: 0,
  c: 1,
  b: 2,
  a: 3,
};

UNDERGROUND.counselor = {
  500000: 7,
  1000000: 9,
  5000000: 12,
};
UNDERGROUND.reconditioning = {
  f: 0,
  d: 0,
  c: -1,
  b: -2,
  a: -3,
};

UNDERGROUND.attributeCost = {
  0: 0,
  1: 3,
  2: 6,
  3: 10,
  4: 14,
  5: 19,
  6: 24,
};
UNDERGROUND.skillCost = {
  0: 5,
  1: 6,
  2: 7,
  3: 9,
  4: 11,
  5: 14,
  6: 17,
};

UNDERGROUND.availability = {
  a: "UNDERGROUND.Availability.A.code",
  b: "UNDERGROUND.Availability.B.code",
  c: "UNDERGROUND.Availability.C.code",
  d: "UNDERGROUND.Availability.D.code",
  e: "UNDERGROUND.Availability.E.code",
};

UNDERGROUND.weaponTypes = {
  ranged: "UNDERGROUND.WeaponType.Ranged",
  melee: "UNDERGROUND.WeaponType.Melee",
  handToHand: "UNDERGROUND.WeaponType.HandToHand",
};
UNDERGROUND.weaponRatesCustom = {
  "1(3)": {
    accuracy: 1,
    strength: -1,
    strengthLarge: -1,
    range: "0/0/0",
    rangeLarge: "0/0/0",
    cost: -700
  },
  "1(2)": {
    accuracy: 1,
    strength: -1,
    strengthLarge: -1,
    range: "0/0/0",
    rangeLarge: "0/0/0",
    cost: -500
  },
  "1": {
    accuracy: 0,
    strength: 0,
    strengthLarge: 0,
    range: "0/0/0",
    rangeLarge: "0/0/0",
    cost: 0
  },
  "1/2": {
    accuracy: -1,
    strength: 0,
    strengthLarge: 1,
    range: "0/-2/0",
    rangeLarge: "0/-2/-2",
    cost: 1000
  },
  "1/3": {
    accuracy: -1,
    strength: 0,
    strengthLarge: 1,
    range: "0/-2/-2",
    rangeLarge: "0/-2/-3",
    cost: 1500
  },
  "1/4": {
    accuracy: -2,
    strength: 3,
    strengthLarge: 6,
    range: "0/-2/-3",
    rangeLarge: "0/-2/-4",
    cost: 2000
  },
  "1/5": {
    accuracy: -3,
    strength: 4,
    strengthLarge: 8,
    range: "0/-2/-4",
    rangeLarge: "0/-2/-5",
    cost: 2500
  },
};
UNDERGROUND.weaponRates = Object.fromEntries(
  Object.entries(UNDERGROUND.weaponRatesCustom).map(([k, v]) => [k, k])
);
UNDERGROUND.ammo = Object.fromEntries([
  ".22", "7.62mm", "9mm", "10mm", "10.75mm", "12mm", "12.5mm", ".50", "15mm", 
  "20mm", "25mm", "30mm", "40mm", "45mm", "50mm", "75mm", "FT", "Taser", "GL", 
  "8 ga.", "10 ga.", "12 ga.", "Bolt", "PA"
].map(k => [k, k]));

UNDERGROUND.customWeaponTypes = {
  handgun: "UNDERGROUND.Term.Handgun",
  longArm: "UNDERGROUND.Term.LongArm", 
};
UNDERGROUND.customPistolArmament = Object.fromEntries([
  ".22", "9mm", "10mm", "12mm", ".50", "15mm", "20mm", "25mm", "30mm",
  "FT", "Taser", "GL", "8 ga.", "10 ga.", "12 ga."
].map(k => [k, k]));
UNDERGROUND.customLongArmArmament = Object.fromEntries([
  "7.62mm", "9mm", "10.75mm", "12.5mm", "12.5mm", "20mm", "25mm", "30mm",
  "40mm", "45mm", "50mm", "75mm", "FT", "Taser", "GL", "8 ga.", "10 ga.", "12 ga."
].map(k => [k, k]));
UNDERGROUND.customLargeArmament = [
  "15mm", "20mm", "25mm", "30mm", "40mm", "45mm", "50mm", "75mm", "12 ga."
];

UNDERGROUND.magazineLoad = {
  revolver: { long: "UNDERGROUND.Term.Revolver", cost: 200 },
  clip: { long: "UNDERGROUND.Term.Clip", cost: 500 },
  extended: { long: "UNDERGROUND.Term.ExtendedClip", cost: 750 },
  box: { long: "UNDERGROUND.Term.BoxDrum", cost: 1000 },
  belt: { long: "UNDERGROUND.Term.BeltFed", cost: 1500 },
};
UNDERGROUND.magazineLoadConfigs = Object.fromEntries(
  Object.entries(UNDERGROUND.magazineLoad).map(([k, v]) => [k, v.long])
);
UNDERGROUND.magazineLoadAmmo = {
  revolver: {
    ".22": 6,
    "7.62mm": 6,
    "9mm": 6,
    "10.75mm": 5,
    "12.5mm": 5,
    ".50": 4,
    "15mm": 4,
    "20mm": 4,
    "25mm": 4,
    "30mm": 4,
    "40mm": 4,
    "45mm": 3,
    "50mm": 3,
    "75mm": 2,
    "8 ga.": 6,
    "10 ga.": 6,
    "12 ga.": 6,
    "GL": 4
  },
  clip: {
    ".22": 20,
    "7.62mm": 20,
    "9mm": 20,
    "10.75mm": 20,
    "12.5mm": 20,
    ".50": 20,
    "15mm": 20,
    "20mm": 20,
    "25mm": 20,
    "30mm": 20,
    "40mm": 10,
    "45mm": 10,
    "50mm": 5,
    "75mm": 4,
    "8 ga.": 10,
    "10 ga.": 10,
    "12 ga.": 10,
    "GL": 8
  },
  extended: {
    ".22": 32,
    "7.62mm": 32,
    "9mm": 32,
    "10.75mm": 32,
    "12.5mm": 32,
    ".50": 32,
    "15mm": 32,
    "20mm": 32,
    "25mm": 30,
    "30mm": 25,
    "40mm": 15,
    "45mm": 15,
    "50mm": 7,
    "75mm": 8,
    "8 ga.": 16,
    "10 ga.": 16,
    "12 ga.": 16,
    "GL": 12
  },
  box: {
    ".22": 50,
    "7.62mm": 50,
    "9mm": 50,
    "10.75mm": 50,
    "12.5mm": 50,
    ".50": 50,
    "15mm": 40,
    "20mm": 40,
    "25mm": 40,
    "30mm": 35,
    "40mm": 20,
    "45mm": 20,
    "50mm": 10,
    "75mm": 12,
    "8 ga.": 20,
    "10 ga.": 20,
    "12 ga.": 20,
    "GL": 16
  },
  belt: {
    ".22": 75,
    "7.62mm": 75,
    "9mm": 75,
    "10.75mm": 75,
    "12.5mm": 75,
    ".50": 75,
    "15mm": 60,
    "20mm": 60,
    "25mm": 60,
    "30mm": 50,
    "40mm": 30,
    "45mm": 30,
    "50mm": 15,
    "75mm": 18,
    "8 ga.": 30,
    "10 ga.": 30,
    "12 ga.": 30,
    "GL": 25
  }
};

UNDERGROUND.customFirearmStats = {
  handgun: {
    ".22": {
      accuracy: 0,
      penetration: 5,
      range: "3/9/12",
      strength: -3,
      damage: "LW/MW/HW/IN",
      cost: 1500
    },
    "9mm": {
      accuracy: 0,
      penetration: 9,
      range: "3/9/12",
      strength: -1,
      damage: "LW/MW/HW/IN",
      cost: 2000
    },
    "10mm": {
      accuracy: 0,
      penetration: 10,
      range: "3/10/13",
      strength: 0,
      damage: "LW/MW/HW/IN",
      cost: 2300
    },
    "12mm": {
      accuracy: -1,
      penetration: 10,
      range: "3/11/14",
      strength: 1,
      damage: "LW/MW/HW/IN",
      cost: 2500
    },
    ".50": {
      accuracy: -1,
      penetration: 11,
      range: "3/11/14",
      strength: 3,
      damage: "LW/MW/HW/IN",
      cost: 2800
    },
    "15mm": {
      accuracy: -1,
      penetration: 11,
      range: "3/11/14",
      strength: 4,
      damage: "LW/MW/HW/IN",
      cost: 3200
    },
    "20mm": {
      accuracy: -2,
      penetration: 13,
      range: "4/11/14",
      strength: 6,
      damage: "LW/MW/HW/IN",
      cost: 3500
    },
    "25mm": {
      accuracy: -2,
      penetration: 15,
      range: "3/13/15",
      strength: 8,
      damage: "LW/MW/HW/IN",
      cost: 4000
    },
    "30mm": {
      accuracy: -3,
      penetration: 17,
      range: "3/12/16",
      strength: 9,
      damage: "MW/MW/HW/IN",
      cost: 4500
    },
    "FT": {
      accuracy: 5,
      penetration: 12,
      range: "4/8/12",
      strength: 2,
      damage: "LW/MW/HW/HW",
      cost: 60000
    },
    "Taser": {
      accuracy: 0,
      penetration: 12,
      range: "2/4/6",
      strength: 1,
      damage: "Special (as Turbo-Taser)",
      cost: 50000
    },
    "GL": {
      accuracy: -3,
      penetration: 16,
      range: "5/10/14",
      strength: 4,
      damage: "LW/MW/HW/IN",
      cost: 30000
    },
    "8 ga.": {
      accuracy: 1,
      penetration: 9,
      range: "4/7/9",
      strength: 3,
      damage: "LW/MW/HW/IN",
      cost: 6000
    },
    "10 ga.": {
      accuracy: 1,
      penetration: 8,
      range: "4/6/8",
      strength: 3,
      damage: "LW/MW/HW/IN",
      cost: 5500
    },
    "12 ga.": {
      accuracy: 2,
      penetration: 7,
      range: "4/7/9",
      strength: 2,
      damage: "LW/MW/HW/IN",
      cost: 5000
    }
  },
  longArm: {
    "7.62mm": {
      accuracy: 0,
      penetration: 8,
      range: "9/18/20",
      strength: 0,
      damage: "LW/MW/HW/IN",
      cost: 3500
    },
    "9mm": {
      accuracy: 0,
      penetration: 11,
      range: "10/20/21",
      strength: 1,
      damage: "LW/MW/HW/IN",
      cost: 4000
    },
    "10.75mm": {
      accuracy: 0,
      penetration: 12,
      range: "11/20/22",
      strength: 2,
      damage: "LW/MW/HW/IN",
      cost: 4500
    },
    "12.5mm": {
      accuracy: 0,
      penetration: 13,
      range: "12/21/22",
      strength: 4,
      damage: "LW/MW/HW/IN",
      cost: 5000
    },
    "20mm": {
      accuracy: 0,
      penetration: 15,
      range: "12/21/26",
      strength: 8,
      damage: "LW/MW/HW/IN",
      cost: 6000
    },
    "25mm": {
      accuracy: -1,
      penetration: 17,
      range: "11/21/26",
      strength: 8,
      damage: "LW/MW/HW/IN",
      cost: 8000
    },
    "30mm": {
      accuracy: -1,
      penetration: 19,
      range: "11/22/28",
      strength: 9,
      damage: "LW/MW/HW/IN",
      cost: 10000
    },
    "40mm": {
      accuracy: -2,
      penetration: 21,
      range: "7/21/30",
      strength: 10,
      damage: "MW/HW/IN/IN",
      cost: 15000
    },
    "45mm": {
      accuracy: -3,
      penetration: 24,
      range: "7/21/37",
      strength: 12,
      damage: "MW/HW/IN/KL",
      cost: 20000
    },
    "50mm": {
      accuracy: -4,
      penetration: 27,
      range: "7/23/38",
      strength: 13,
      damage: "MW/HW/IN/KL",
      cost: 25000
    },
    "75mm": {
      accuracy: -6,
      penetration: 30,
      range: "7/19/35",
      strength: 15,
      damage: "HW/IN/IN/KL",
      cost: 35000
    },
    "FT": {
      accuracy: 4,
      penetration: 12,
      range: "4/8/12",
      strength: 2,
      damage: "LW/MW/HW/HW",
      cost: 60000
    },
    "Taser": {
      accuracy: -1,
      penetration: 12,
      range: "2/4/6",
      strength: 1,
      damage: "Special (as Turbo-Taser)",
      cost: 50000
    },
    "GL": {
      accuracy: -4,
      penetration: 16,
      range: "5/10/14",
      strength: 3,
      damage: "LW/MW/HW/IN",
      cost: 30000
    },
    "8 ga.": {
      accuracy: 2,
      penetration: 10,
      range: "8/14/18",
      strength: 1,
      damage: "LW/MW/HW/IN",
      cost: 6000
    },
    "10 ga.": {
      accuracy: 2,
      penetration: 9,
      range: "8/13/17",
      strength: 1,
      damage: "LW/MW/HW/IN",
      cost: 5500
    },
    "12 ga.": {
      accuracy: 3,
      penetration: 8,
      range: "8/15/18",
      strength: 0,
      damage: "LW/MW/HW/IN",
      cost: 5000
    }
  }
};

UNDERGROUND.customAccessories = {
  bayonet: {
    long: "UNDERGROUND.Term.Bayonet",
    accuracy: -1,
    longArmAccuracy: -1,
    penetration: 0,
    range: "0/0/0",
    strength: 0,
    meleePenetration: 6,
    meleeDamage: "LW/LW/MW/HW",
    cost: 500,
    note: "",
  },
  articulated: {
    long: "UNDERGROUND.Term.ArticulatedBayonet",
    accuracy: -1,
    longArmAccuracy: -1,
    penetration: 0,
    range: "0/0/0",
    strength: 0,
    meleePenetration: 6,
    meleeDamage: "LW/LW/MW/HW",
    cost: 700,
    note: "Capable of folding back when not in use. Weapons equipped with these devices suffer the (-1) Accuracy penalty only when the bayonet is actually deployed.",
  },
  elongated: {
    long: "UNDERGROUND.Term.ElongatedBarrel",
    accuracy: 0,
    longArmAccuracy: 0,
    penetration: 0,
    range: "2/3/3",
    strength: 0,
    meleePenetration: 0,
    meleeDamage: "",
    cost: 1000,
    note: "",
  },
  tailored: {
    long: "UNDERGROUND.Term.HandTailoring",
    applyAll: true,
    accuracy: 1,
    longArmAccuracy: 1,
    penetration: 0,
    range: "0/0/0",
    strength: 0,
    meleePenetration: 0,
    meleeDamage: "",
    cost: 20000,
    note: "Once a weapon has been hand-tailored it is ideally suited to a single-firer. All other firers receive a -1 Accurac penalty when firing the weapon",
  },
  venting: {
    long: "UNDERGROUND.Term.ImprovedVenting",
    accuracy: 1,
    longArmAccuracy: 1,
    penetration: -1,
    range: "0/0/0",
    strength: 0,
    meleePenetration: 0,
    meleeDamage: "",
    cost: 2200,
    note: "",
  },
  charge1: {
    long: "UNDERGROUND.Term.IncreasedChargeCartridges1",
    accuracy: 0,
    longArmAccuracy: 0,
    penetration: 0,
    range: "0/1/1",
    strength: 1,
    meleePenetration: 0,
    meleeDamage: "",
    cost: 500,
    note: "",
  },
  charge2: {
    long: "UNDERGROUND.Term.IncreasedChargeCartridges2",
    accuracy: 0,
    longArmAccuracy: 0,
    penetration: 0,
    range: "1/4/4",
    strength: 2,
    meleePenetration: 0,
    meleeDamage: "",
    cost: 1000,
    note: "",
  },
  integral1: {
    long: "UNDERGROUND.Term.IntegralLaserSights",
    accuracy: 3,
    longArmAccuracy: 1,
    penetration: 0,
    range: "0/0/0",
    strength: 0,
    meleePenetration: 0,
    meleeDamage: "",
    cost: 500,
    note: "",
  },
  integral2: {
    long: "UNDERGROUND.Term.IntegralSilencer",
    excluded: ["30mm", "40mm", "45mm", "50mm", "75mm", "12 ga."],
    accuracy: 0,
    longArmAccuracy: 0,
    penetration: 2,
    range: "0/0/0",
    strength: 0,
    meleePenetration: 0,
    meleeDamage: "",
    cost: 500,
    note: "Allows weapon to be heard only 7 Units away.",
  },
  precision1: {
    long: "UNDERGROUND.Term.PrecisionConstruction1",
    accuracy: 1,
    longArmAccuracy: 1,
    penetration: 0,
    range: "0/0/0",
    strength: 0,
    meleePenetration: 0,
    meleeDamage: "",
    cost: 15000,
    note: "",
  },
  precision2: {
    long: "UNDERGROUND.Term.PrecisionConstruction2",
    accuracy: 2,
    longArmAccuracy: 2,
    penetration: 0,
    range: "0/0/0",
    strength: 0,
    meleePenetration: 0,
    meleeDamage: "",
    cost: 25000,
    note: "",
  },
  compensator1: {
    long: "UNDERGROUND.Term.RecoilCompensator1",
    accuracy: -1,
    longArmAccuracy: -1,
    penetration: 0,
    range: "0/0/0",
    strength: -1,
    meleePenetration: 0,
    meleeDamage: "",
    cost: 6000,
    note: "",
  },
  compensator1: {
    long: "UNDERGROUND.Term.RecoilCompensator2",
    accuracy: -1,
    longArmAccuracy: -1,
    penetration: 0,
    range: "0/0/0",
    strength: -2,
    meleePenetration: 0,
    meleeDamage: "",
    cost: 9000,
    note: "",
  },
  recoiless: {
    long: "UNDERGROUND.Term.RecoilessOption",
    accuracy: 2,
    longArmAccuracy: 2,
    penetration: 0,
    range: "2/1/0",
    strength: -1,
    meleePenetration: 0,
    meleeDamage: "",
    cost: 60000,
    note: "",
  },
  reduced1: {
    long: "UNDERGROUND.Term.ReducedChargeCartiridges1",
    accuracy: 0,
    longArmAccuracy: 0,
    penetration: 0,
    range: "0/-1/-1",
    strength: -1,
    meleePenetration: 0,
    meleeDamage: "",
    cost: 500,
    note: "",
  },
  reduced2: {
    long: "UNDERGROUND.Term.ReducedChargeCartiridges2",
    accuracy: 0,
    longArmAccuracy: 0,
    penetration: 0,
    range: "-1/-4/-4",
    strength: -2,
    meleePenetration: 0,
    meleeDamage: "",
    cost: 1000,
    note: "",
  },
  destructor: {
    long: "UNDERGROUND.Term.SelfDestructor",
    accuracy: 0,
    longArmAccuracy: 0,
    penetration: 0,
    range: "0/0/0",
    strength: 0,
    meleePenetration: 0,
    meleeDamage: "",
    cost: 10000,
    note: "Turns the entire weapon into a hand grenade. Useful in last-ditch situations! The grenade has a Blast of 3, a Penetration of 12, and a Range of 3/5/8.",
  },
  tampered: {
    long: "UNDERGROUND.Term.TamperedBarrel",
    accuracy: -1,
    longArmAccuracy: -1,
    penetration: 1,
    range: "0/0/0",
    strength: 0,
    meleePenetration: 0,
    meleeDamage: "",
    cost: 2200,
    note: "",
  },
};
UNDERGROUND.customAccessoriesList = Object.fromEntries(
  Object.entries(UNDERGROUND.customAccessories).map(([k, v]) => [k, v.long])
);

UNDERGROUND.difficulty = {
  "Simple": -4,
  "Easy": -2,
  "Average": 0,
  "Tricky": 2,
  "Difficult": 3,
  "Very Difficult": 4,
  "Impressive": 9,
  "Phenomenal": 15,
  "Legendary": 20,
  "Superhuman": 30,
};

UNDERGROUND.difficultyReverse = Object.fromEntries(
  Object
    .entries(UNDERGROUND.difficulty)
    .map(([key, value]) => [value, key])
);

UNDERGROUND.difficultyTypes = {
  pf: "Pass/Fail",
  standard: "Standard",
  ranged: "Ranged",
  melee: "Melee",
  handToHand: "Hand to Hand",
  penetration: "Penetration",
  difficulty: "Difficulty",
};
UNDERGROUND.difficultyVs = {
  "": "Default",
  intellect: "Intellect",
  willpower: "Willpower",
}

UNDERGROUND.stressRecovery = {
  f: 1,
  d: 2,
  c: 4,
  b: 6,
  a: 8,
};

UNDERGROUND.medicationEffect = {
  f: 0,
  d: 1,
  c: 2,
  b: 3,
  a: 4,
};

UNDERGROUND.stressRecoveryMods = [
  {
    modifier: -3,
    description: "No strenuous activity since Stress sustained (ie. no fighting, strenuous physical activity, or anxiety)",
  },
  {
    modifier: -3,
    description: "Character spent the majority of the last 12 hours in a serene setting (in the country, a quiet suburb, etc).",
  },
  {
    modifier: -3,
    description: "During the last 12 hours, a character with the Psychology/Therapy Specialty successfully attended to the character attempting the Recovery",
  },
  {
    modifier: 3,
    description: "Character spent the majority of the last 12 hours in an anxiety-filled setting (Los Angeles, on a battlefield, etc).",
  },
];

UNDERGROUND.toHitMods = [
  {
    modifier: 2,
    description: "Attacker moved at jog SPD this Turn",
  },
  {
    modifier: 3,
    description: "Attacker moved at run SPD this Turn",
  },
  {
    modifier: 3,
    description: "Target is moving at run SPD this Turn",
  },
  {
    modifier: 6,
    description: "Called Shot",
  },
  {
    modifier: -2,
    description: "Blindside Bonus",
  },
  {
    modifier: 3,
    description: "Natural Darkness",
  },
];

UNDERGROUND.penetrationMods = [
  {
    modifier: -6,
    description: "Called Shot",
  },
];

UNDERGROUND.recoveryMods = [
  {
    modifier: -3,
    description: "Medical Treatment",
  },
];

UNDERGROUND.modifierConditions = [
  {
    condition: (options) => options.actor?.system.difficulty,
    modifier: (options) => options.actor.system.difficulty,
    description: "UNDERGROUND.UI.ActorDifficultyModifier",
    selected: (options) => options.difficultyType !== UndergroundRolls.DIFFICULTY_TYPES.PENETRATION,
  },
  {
    condition: (options) => options.actor?.system.woundLevel === UndergroundRolls.WOUND_TYPES.LIGHT && !options.painDampener,
    modifier: (options) => 1,
    description: "UNDERGROUND.UI.LightWoundModifier",
    selected: (options) => options.difficultyType !== UndergroundRolls.DIFFICULTY_TYPES.PENETRATION,
  },
  {
    condition: (options) => options.actor?.system.woundLevel === UndergroundRolls.WOUND_TYPES.MEDIUM,
    modifier: (options) => options.painDampener ? 1 : 2,
    description: "UNDERGROUND.UI.MediumWoundModifier",
    selected: (options) => options.difficultyType !== UndergroundRolls.DIFFICULTY_TYPES.PENETRATION,
  },
  {
    condition: (options) => options.actor?.system.woundLevel === UndergroundRolls.WOUND_TYPES.HEAVY,
    modifier: (options) => options.painDampener ? 2 : 3,
    description: "UNDERGROUND.UI.HeavyWoundModifier",
    selected: (options) => options.difficultyType !== UndergroundRolls.DIFFICULTY_TYPES.PENETRATION,
  },
  {
    condition: (options) => options.actor?.system.woundLevel === UndergroundRolls.WOUND_TYPES.INCAPACITATED  && options.painDampener,
    modifier: (options) => 3,
    description: "UNDERGROUND.UI.IncapacitatedModifier",
    selected: (options) => options.difficultyType !== UndergroundRolls.DIFFICULTY_TYPES.PENETRATION,
  },
  {
    condition: (options) => options.difficultyType === UndergroundRolls.DIFFICULTY_TYPES.RANGED && options.actor?.system.combat.recoil,
    modifier: (options) => options.actor.system.combat.recoil,
    description: "UNDERGROUND.UI.RecoilModifier",
    selected: (options) => options.type === "toHitMods",
  },
  {
    condition: (options) => options.opponent?.system.combat.evasion,
    modifier: (options) => options.opponent.system.combat.evasion,
    description: "UNDERGROUND.UI.EvadingModifier",
    selected: (options) => options.type === "toHitMods",
  },
  {
    condition: (options) => options.opponent?.system.combat.visibility,
    modifier: (options) => options.opponent.system.combat.visibility,
    description: "UNDERGROUND.UI.VisibilityModifier",
    selected: (options) => options.type === "toHitMods",
  },
  {
    condition: (options) => options.actor?.statuses.has("poisoned"),
    modifier: (options) => 1,
    description: "UNDERGROUND.UI.PoisonedModifier",
    selected: (options) => true,
  },
  {
    condition: (options) => options.shotsPerTurn > 1,
    modifier: (options) => 1 - (parseInt(options.shotsFired) || 1),
    description: "UNDERGROUND.UI.ShotsModifier",
    range: (options) => Object.fromEntries([...Array(options.shotsPerTurn).keys()].map(k => [-k, k+1])),
    shots: (options) => options.difficultyType === UndergroundRolls.DIFFICULTY_TYPES.RANGED,
    selected: (options) => 1 - (parseInt(options.shotsFired) || 1),
  },
  {
    condition: (options) => options.shotsPerTurn > 1 && options.difficultyType === UndergroundRolls.DIFFICULTY_TYPES.RANGED,
    modifier: (options) => 0,
    description: "UNDERGROUND.UI.TargetsModifier",
    range: (options) => Object.fromEntries([...Array(options.shotsPerTurn).keys()].map(k => [k*3, k+1])),
    selected: (options) => false,
  },
  {
    condition: (options) => options.shotsPerTurn === 1,
    modifier: (options) => 0,
    description: "UNDERGROUND.UI.ShotsModifier",
    range: (options) => Object.fromEntries([...Array(options.shotsPerTurn).keys()].map(k => [-k, k+1])),
    shots: (options) => options.difficultyType === UndergroundRolls.DIFFICULTY_TYPES.RANGED,
    hidden: (options) => true,
    selected: (options) => false,
  },
  {
    condition: (options) => options.range === UndergroundRolls.RANGES.LONG,
    modifier: (options) => 6,
    description: "UNDERGROUND.UI.LongRangeModifier",
    selected: (options) => options.type === "toHitMods",
  },
  {
    condition: (options) => options.range === UndergroundRolls.RANGES.MEDIUM,
    modifier: (options) => 3,
    description: "UNDERGROUND.UI.MediumRangeModifier",
    selected: (options) => options.type === "toHitMods",
  },
];

UNDERGROUND.defaultImages = {
  Actor: {
    character: "systems/dnd5e/icons/svg/actors/character.svg",
    npc: "systems/dnd5e/icons/svg/actors/npc.svg",
  },
  Item: {
    ammo: "systems/underground/assets/icons/bullet.svg",
    archetype: "systems/underground/assets/icons/archetype.svg",
    armor: "systems/underground/assets/icons/armor.svg",
    computer: "systems/underground/assets/icons/computer.svg",
    enhancement: "systems/underground/assets/icons/dna.svg",
    firm: "systems/underground/assets/icons/triangle.svg",
    gear: "icons/svg/pill.svg",
    program: "systems/underground/assets/icons/program.svg",
    skill: "icons/svg/book.svg",
    trait: "systems/underground/assets/icons/shield.svg",
    unit: "systems/underground/assets/icons/circle.svg",
    weapon: "systems/underground/assets/icons/gun.svg",
  }
};
