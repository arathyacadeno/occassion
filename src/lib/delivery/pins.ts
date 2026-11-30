/**
 * PIN Code Coordinates Database & Indian Postal Centroid Resolver
 * -------------------------------------------------------------
 * Maps Kozhikode district, Kerala, and Indian PIN codes to GPS coordinates
 * used for exact road distance & delivery charge calculation from Shop PIN 673001.
 *
 * Rules:
 * - Every valid 6-digit Indian PIN code resolves to a geographical location.
 * - Do not reject valid PIN codes because of missing hardcoded entries.
 * - Distance from Shop 673001 (Kozhikode, Kerala) determines the delivery band.
 */

export interface PinCoords {
  lat: number;
  lng: number;
  area: string;
  district: string;
  state: string;
}

export const PIN_COORDS: Record<string, PinCoords> = {
  // ── Shop Location (Fixed Shop PIN) ──────────────────────────────────────
  "673001": { lat: 11.2588, lng: 75.7804, area: "Kozhikode City (CH Flyover)", district: "Kozhikode", state: "Kerala" },

  // ── Kozhikode City & Suburbs (673001 - 673028) ──────────────────────────
  "673002": { lat: 11.2520, lng: 75.7830, area: "Palayam",                    district: "Kozhikode", state: "Kerala" },
  "673003": { lat: 11.2370, lng: 75.7790, area: "Kallai",                     district: "Kozhikode", state: "Kerala" },
  "673004": { lat: 11.2650, lng: 75.8000, area: "Mavoor Road / Puthiyara",    district: "Kozhikode", state: "Kerala" },
  "673005": { lat: 11.2790, lng: 75.7660, area: "West Hill",                  district: "Kozhikode", state: "Kerala" },
  "673006": { lat: 11.2800, lng: 75.7900, area: "Eranhipalam",                district: "Kozhikode", state: "Kerala" },
  "673007": { lat: 11.3120, lng: 75.7590, area: "Eranhikkal",                 district: "Kozhikode", state: "Kerala" },
  "673008": { lat: 11.2820, lng: 75.8350, area: "Medical College Kozhikode",  district: "Kozhikode", state: "Kerala" },
  "673009": { lat: 11.2250, lng: 75.7980, area: "Meenchanda",                 district: "Kozhikode", state: "Kerala" },
  "673010": { lat: 11.2010, lng: 75.8150, area: "Cheruvannur",                district: "Kozhikode", state: "Kerala" },
  "673011": { lat: 11.2690, lng: 75.7830, area: "Nadakkavu",                  district: "Kozhikode", state: "Kerala" },
  "673012": { lat: 11.2720, lng: 75.8180, area: "Kottoli / Paroppadi",        district: "Kozhikode", state: "Kerala" },
  "673014": { lat: 11.2400, lng: 75.8050, area: "Mankave",                    district: "Kozhikode", state: "Kerala" },
  "673015": { lat: 11.1700, lng: 75.8020, area: "Beypore",                    district: "Kozhikode", state: "Kerala" },
  "673016": { lat: 11.2950, lng: 75.8050, area: "Marikunnu",                  district: "Kozhikode", state: "Kerala" },
  "673017": { lat: 11.2800, lng: 75.8060, area: "Chevayur",                   district: "Kozhikode", state: "Kerala" },
  "673018": { lat: 11.2880, lng: 75.8280, area: "Kovoor",                     district: "Kozhikode", state: "Kerala" },
  "673019": { lat: 11.2330, lng: 75.7920, area: "Panniyankara",               district: "Kozhikode", state: "Kerala" },
  "673020": { lat: 11.2860, lng: 75.8020, area: "Civil Station Calicut",       district: "Kozhikode", state: "Kerala" },
  "673021": { lat: 11.3050, lng: 75.8600, area: "Karanthur",                  district: "Kozhikode", state: "Kerala" },
  "673027": { lat: 11.2300, lng: 75.8000, area: "Nallalam",                   district: "Kozhikode", state: "Kerala" },
  "673028": { lat: 11.2180, lng: 75.8090, area: "Areekkad",                   district: "Kozhikode", state: "Kerala" },

  // ── Vadakara & North Kozhikode (673101 - 673112) ────────────────────────
  "673101": { lat: 11.6020, lng: 75.5910, area: "Vadakara Town",               district: "Kozhikode", state: "Kerala" },
  "673102": { lat: 11.5950, lng: 75.5800, area: "Vadakara Beach",              district: "Kozhikode", state: "Kerala" },
  "673103": { lat: 11.6080, lng: 75.5940, area: "Vadakara Nut Street",         district: "Kozhikode", state: "Kerala" },
  "673104": { lat: 11.6200, lng: 75.6300, area: "Memunda / Lokanarkavu",       district: "Kozhikode", state: "Kerala" },
  "673105": { lat: 11.6320, lng: 75.6410, area: "Villiappally",                district: "Kozhikode", state: "Kerala" },
  "673106": { lat: 11.6250, lng: 75.5780, area: "Chorode",                     district: "Kozhikode", state: "Kerala" },
  "673107": { lat: 11.6450, lng: 75.6700, area: "Kottappally",                 district: "Kozhikode", state: "Kerala" },
  "673108": { lat: 11.6600, lng: 75.6100, area: "Orkkatteri",                  district: "Kozhikode", state: "Kerala" },
  "673109": { lat: 11.6750, lng: 75.6350, area: "Edacheri",                    district: "Kozhikode", state: "Kerala" },
  "673110": { lat: 11.6900, lng: 75.7200, area: "Kakkattil",                   district: "Kozhikode", state: "Kerala" },
  "673111": { lat: 11.6850, lng: 75.5520, area: "Azhiyur",                     district: "Kozhikode", state: "Kerala" },
  "673112": { lat: 11.6500, lng: 75.5700, area: "Onchiam",                     district: "Kozhikode", state: "Kerala" },

  // ── Koyilandy & Coastal Sub-division (673301 - 673328) ───────────────────
  "673301": { lat: 11.3850, lng: 75.7210, area: "Chemancheri",                 district: "Kozhikode", state: "Kerala" },
  "673302": { lat: 11.3820, lng: 75.7150, area: "Kappad Beach",                district: "Kozhikode", state: "Kerala" },
  "673303": { lat: 11.3300, lng: 75.7400, area: "Elathur",                     district: "Kozhikode", state: "Kerala" },
  "673304": { lat: 11.4800, lng: 75.6500, area: "Thikkodi",                    district: "Kozhikode", state: "Kerala" },
  "673305": { lat: 11.4360, lng: 75.6930, area: "Koyilandy",                   district: "Kozhikode", state: "Kerala" },
  "673306": { lat: 11.4580, lng: 75.6790, area: "Moodadi",                     district: "Kozhikode", state: "Kerala" },
  "673307": { lat: 11.3780, lng: 75.7650, area: "Atholi",                      district: "Kozhikode", state: "Kerala" },
  "673315": { lat: 11.4250, lng: 75.7720, area: "Ulliyeri",                    district: "Kozhikode", state: "Kerala" },
  "673317": { lat: 11.3100, lng: 75.8050, area: "Kakkodi",                     district: "Kozhikode", state: "Kerala" },
  "673323": { lat: 11.3520, lng: 75.8020, area: "Chelannur",                   district: "Kozhikode", state: "Kerala" },

  // ── Kuttiady, Nadapuram & Perambra (673501 - 673542) ─────────────────────
  "673501": { lat: 11.6420, lng: 75.7620, area: "Kuttiady",                     district: "Kozhikode", state: "Kerala" },
  "673502": { lat: 11.6850, lng: 75.6920, area: "Nadapuram",                   district: "Kozhikode", state: "Kerala" },
  "673503": { lat: 11.6950, lng: 75.7050, area: "Kallachi",                    district: "Kozhikode", state: "Kerala" },
  "673504": { lat: 11.7250, lng: 75.7350, area: "Valayam",                     district: "Kozhikode", state: "Kerala" },
  "673505": { lat: 11.7500, lng: 75.7450, area: "Vanimel",                     district: "Kozhikode", state: "Kerala" },
  "673506": { lat: 11.6700, lng: 75.8100, area: "Thottilpalam",                district: "Kozhikode", state: "Kerala" },
  "673507": { lat: 11.6550, lng: 75.8200, area: "Maruthonkara",                district: "Kozhikode", state: "Kerala" },
  "673508": { lat: 11.6400, lng: 75.7600, area: "Kavilumpara",                 district: "Kozhikode", state: "Kerala" },
  "673521": { lat: 11.5050, lng: 75.6850, area: "Thurayur",                    district: "Kozhikode", state: "Kerala" },
  "673522": { lat: 11.5300, lng: 75.6550, area: "Iringal",                     district: "Kozhikode", state: "Kerala" },
  "673523": { lat: 11.5130, lng: 75.6700, area: "Payyoli",                     district: "Kozhikode", state: "Kerala" },
  "673524": { lat: 11.5280, lng: 75.7420, area: "Meppayur",                    district: "Kozhikode", state: "Kerala" },
  "673525": { lat: 11.5640, lng: 75.7570, area: "Perambra",                    district: "Kozhikode", state: "Kerala" },
  "673526": { lat: 11.5800, lng: 75.7750, area: "Koothali",                    district: "Kozhikode", state: "Kerala" },
  "673527": { lat: 11.5750, lng: 75.8300, area: "Chakkittapara",                district: "Kozhikode", state: "Kerala" },
  "673528": { lat: 11.5400, lng: 75.8150, area: "Kayanna",                     district: "Kozhikode", state: "Kerala" },
  "673529": { lat: 11.5200, lng: 75.8500, area: "Koorachundu",                 district: "Kozhikode", state: "Kerala" },
  "673530": { lat: 11.5450, lng: 75.7350, area: "Avala",                       district: "Kozhikode", state: "Kerala" },

  // ── Kunnamangalam, Koduvally & Thamarassery (673571 - 673604) ────────────
  "673571": { lat: 11.3040, lng: 75.8770, area: "Kunnamangalam",               district: "Kozhikode", state: "Kerala" },
  "673572": { lat: 11.3500, lng: 75.9100, area: "Koduvally",                   district: "Kozhikode", state: "Kerala" },
  "673573": { lat: 11.4070, lng: 75.9370, area: "Thamarassery",                district: "Kozhikode", state: "Kerala" },
  "673574": { lat: 11.4450, lng: 75.9600, area: "Engapuzha",                   district: "Kozhikode", state: "Kerala" },
  "673580": { lat: 11.4250, lng: 75.9200, area: "Kattippara",                  district: "Kozhikode", state: "Kerala" },
  "673585": { lat: 11.3650, lng: 75.8650, area: "Narikkuni",                   district: "Kozhikode", state: "Kerala" },
  "673601": { lat: 11.3850, lng: 76.0150, area: "Thiruvambady",                district: "Kozhikode", state: "Kerala" },
  "673602": { lat: 11.3130, lng: 76.0480, area: "Mukkam",                      district: "Kozhikode", state: "Kerala" },
  "673603": { lat: 11.3550, lng: 76.0650, area: "Koodaranji",                  district: "Kozhikode", state: "Kerala" },
  "673604": { lat: 11.3250, lng: 76.0150, area: "Kumaranallur",                district: "Kozhikode", state: "Kerala" },

  // ── Balussery & Nanminda (673611 - 673615) ──────────────────────────────
  "673611": { lat: 11.4850, lng: 75.8450, area: "Panangad",                    district: "Kozhikode", state: "Kerala" },
  "673612": { lat: 11.4560, lng: 75.8350, area: "Balussery",                   district: "Kozhikode", state: "Kerala" },
  "673613": { lat: 11.4050, lng: 75.8150, area: "Nanminda",                    district: "Kozhikode", state: "Kerala" },
  "673614": { lat: 11.4400, lng: 75.8750, area: "Unnikulam",                   district: "Kozhikode", state: "Kerala" },
  "673615": { lat: 11.3850, lng: 75.8300, area: "Kakkur",                      district: "Kozhikode", state: "Kerala" },

  // ── Feroke, Mavoor & South Kozhikode (673631 - 673661) ───────────────────
  "673631": { lat: 11.1850, lng: 75.8370, area: "Feroke",                      district: "Kozhikode", state: "Kerala" },
  "673632": { lat: 11.1350, lng: 75.8250, area: "Kadalundi",                   district: "Kozhikode", state: "Kerala" },
  "673633": { lat: 11.1700, lng: 75.8700, area: "Ramanattukara",               district: "Kozhikode", state: "Kerala" },
  "673634": { lat: 11.1850, lng: 75.9050, area: "Vazhayur",                    district: "Kozhikode", state: "Kerala" },
  "673635": { lat: 11.2250, lng: 75.8550, area: "Pantheeramkavu",              district: "Kozhikode", state: "Kerala" },
  "673636": { lat: 11.2380, lng: 75.8750, area: "Perumanna",                   district: "Kozhikode", state: "Kerala" },
  "673637": { lat: 11.3180, lng: 75.9320, area: "NIT Calicut / Chathamangalam", district: "Kozhikode", state: "Kerala" },
  "673641": { lat: 11.2950, lng: 75.8950, area: "Poolakkode",                  district: "Kozhikode", state: "Kerala" },
  "673645": { lat: 11.3350, lng: 75.9650, area: "Omassery",                    district: "Kozhikode", state: "Kerala" },
  "673661": { lat: 11.2630, lng: 75.9450, area: "Mavoor",                      district: "Kozhikode", state: "Kerala" },

  // ── Mahe / Puducherry ───────────────────────────────────────────────────
  "673310": { lat: 11.7002, lng: 75.5341, area: "Mahe",                        district: "Mahe",      state: "Puducherry" },

  // ── Kannur District (670xxx) ─────────────────────────────────────────────
  "670001": { lat: 11.8745, lng: 75.3704, area: "Kannur Town",                 district: "Kannur",    state: "Kerala" },
  "670101": { lat: 11.7490, lng: 75.4890, area: "Thalassery",                  district: "Kannur",    state: "Kerala" },
  "670102": { lat: 11.7550, lng: 75.4950, area: "Thalassery Courts",           district: "Kannur",    state: "Kerala" },
  "670104": { lat: 11.7650, lng: 75.5100, area: "Kadirur",                     district: "Kannur",    state: "Kerala" },
  "670672": { lat: 11.7580, lng: 75.5260, area: "Aniyaram",                    district: "Kannur",    state: "Kerala" },
  "670691": { lat: 11.7300, lng: 75.5400, area: "Panoor",                      district: "Kannur",    state: "Kerala" },
  "670307": { lat: 12.1820, lng: 75.2050, area: "Payyanur",                    district: "Kannur",    state: "Kerala" },
  "670595": { lat: 11.9860, lng: 75.5670, area: "Mattannur",                   district: "Kannur",    state: "Kerala" },

  // ── Kasaragod District (671xxx) ──────────────────────────────────────────
  "671121": { lat: 12.5000, lng: 74.9900, area: "Kasaragod Town",              district: "Kasaragod", state: "Kerala" },
  "671315": { lat: 12.3160, lng: 75.0800, area: "Kanhangad",                   district: "Kasaragod", state: "Kerala" },
  "671313": { lat: 12.2230, lng: 75.1480, area: "Nileshwar",                   district: "Kasaragod", state: "Kerala" },

  // ── Wayanad District (673xxx / 670xxx) ──────────────────────────────────
  "673121": { lat: 11.6080, lng: 76.0830, area: "Kalpetta",                    district: "Wayanad",   state: "Kerala" },
  "670645": { lat: 11.8010, lng: 76.0040, area: "Mananthavady",                district: "Wayanad",   state: "Kerala" },
  "673592": { lat: 11.6640, lng: 76.2570, area: "Sulthan Bathery",             district: "Wayanad",   state: "Kerala" },
  "673576": { lat: 11.5200, lng: 76.0200, area: "Vythiri",                     district: "Wayanad",   state: "Kerala" },
  "673577": { lat: 11.5300, lng: 76.0800, area: "Meppadi",                     district: "Wayanad",   state: "Kerala" },

  // ── Malappuram District (676xxx / 673xxx / 679xxx) ──────────────────────
  "673647": { lat: 11.1360, lng: 75.9500, area: "Karipur Airport",             district: "Malappuram", state: "Kerala" },
  "673638": { lat: 11.1480, lng: 75.9620, area: "Kondotty",                    district: "Malappuram", state: "Kerala" },
  "676305": { lat: 11.1900, lng: 75.8950, area: "Chelembra",                   district: "Malappuram", state: "Kerala" },
  "676306": { lat: 11.1350, lng: 75.8900, area: "Calicut University / Tenhipalam", district: "Malappuram", state: "Kerala" },
  "676317": { lat: 11.1200, lng: 75.8450, area: "Vallikkunnu",                 district: "Malappuram", state: "Kerala" },
  "676303": { lat: 11.0500, lng: 75.8600, area: "Parappanangadi",              district: "Malappuram", state: "Kerala" },
  "676301": { lat: 11.0450, lng: 75.9250, area: "Tirurangadi",                 district: "Malappuram", state: "Kerala" },
  "676319": { lat: 11.2350, lng: 76.0500, area: "Areekode",                    district: "Malappuram", state: "Kerala" },
  "676101": { lat: 10.9100, lng: 75.9220, area: "Tirur",                       district: "Malappuram", state: "Kerala" },
  "676121": { lat: 11.1200, lng: 76.1200, area: "Manjeri",                     district: "Malappuram", state: "Kerala" },
  "676505": { lat: 11.0730, lng: 76.0740, area: "Malappuram Town",             district: "Malappuram", state: "Kerala" },
  "679322": { lat: 10.9760, lng: 76.2260, area: "Perinthalmanna",              district: "Malappuram", state: "Kerala" },
  "679329": { lat: 11.2790, lng: 76.2270, area: "Nilambur",                    district: "Malappuram", state: "Kerala" },
  "679577": { lat: 10.7670, lng: 75.9250, area: "Ponnani",                     district: "Malappuram", state: "Kerala" },
  "676304": { lat: 11.0350, lng: 75.9580, area: "Kottakkal",                   district: "Malappuram", state: "Kerala" },

  // ── Palakkad District (678xxx / 679xxx) ──────────────────────────────────
  "678001": { lat: 10.7867, lng: 76.6548, area: "Palakkad Town",               district: "Palakkad",  state: "Kerala" },
  "679101": { lat: 10.7700, lng: 76.3770, area: "Ottapalam",                   district: "Palakkad",  state: "Kerala" },
  "679303": { lat: 10.7830, lng: 76.2160, area: "Shoranur",                    district: "Palakkad",  state: "Kerala" },

  // ── Thrissur District (680xxx) ───────────────────────────────────────────
  "680001": { lat: 10.5276, lng: 76.2144, area: "Thrissur Town",                district: "Thrissur",  state: "Kerala" },
  "680101": { lat: 10.5950, lng: 76.0400, area: "Guruvayur",                   district: "Thrissur",  state: "Kerala" },
  "680307": { lat: 10.3070, lng: 76.3330, area: "Chalakudy",                   district: "Thrissur",  state: "Kerala" },

  // ── Ernakulam / Kochi District (682xxx / 683xxx) ─────────────────────────
  "682001": { lat: 9.9639,  lng: 76.2427, area: "Fort Kochi",                  district: "Ernakulam", state: "Kerala" },
  "682016": { lat: 9.9700,  lng: 76.2800, area: "Marine Drive Kochi",          district: "Ernakulam", state: "Kerala" },
  "682017": { lat: 9.9816,  lng: 76.2999, area: "Ernakulam Town",              district: "Ernakulam", state: "Kerala" },
  "682024": { lat: 10.0150, lng: 76.3110, area: "Edappally / Lulu Mall",       district: "Ernakulam", state: "Kerala" },
  "682030": { lat: 10.0080, lng: 76.3550, area: "Kakkanad / Infopark",         district: "Ernakulam", state: "Kerala" },
  "683101": { lat: 10.1076, lng: 76.3516, area: "Aluva",                       district: "Ernakulam", state: "Kerala" },

  // ── Other Kerala Districts ───────────────────────────────────────────────
  "685584": { lat: 9.9850,  lng: 76.7150, area: "Thodupuzha",                  district: "Idukki",    state: "Kerala" },
  "685612": { lat: 10.0889, lng: 77.0595, area: "Munnar",                      district: "Idukki",    state: "Kerala" },
  "686001": { lat: 9.5916,  lng: 76.5222, area: "Kottayam Town",               district: "Kottayam",   state: "Kerala" },
  "688001": { lat: 9.4981,  lng: 76.3388, area: "Alappuzha Town",              district: "Alappuzha",  state: "Kerala" },
  "689645": { lat: 9.2648,  lng: 76.7870, area: "Pathanamthitta Town",         district: "Pathanamthitta", state: "Kerala" },
  "691001": { lat: 8.8932,  lng: 76.6141, area: "Kollam Town",                 district: "Kollam",    state: "Kerala" },
  "695001": { lat: 8.5241,  lng: 76.9366, area: "Thiruvananthapuram City",      district: "Thiruvananthapuram", state: "Kerala" },

  // ── Major Metros & Surrounding State Centroids ───────────────────────────
  "641001": { lat: 11.0168, lng: 76.9558, area: "Coimbatore",                  district: "Coimbatore", state: "Tamil Nadu" },
  "600001": { lat: 13.0827, lng: 80.2707, area: "Chennai",                     district: "Chennai",    state: "Tamil Nadu" },
  "560001": { lat: 12.9716, lng: 77.5946, area: "Bengaluru",                   district: "Bengaluru",  state: "Karnataka" },
  "575001": { lat: 12.9141, lng: 74.8560, area: "Mangaluru",                   district: "Dakshina Kannada", state: "Karnataka" },
  "570001": { lat: 12.2958, lng: 76.6394, area: "Mysuru",                      district: "Mysuru",     state: "Karnataka" },
  "500001": { lat: 17.3850, lng: 78.4867, area: "Hyderabad",                   district: "Hyderabad",  state: "Telangana" },
  "400001": { lat: 18.9322, lng: 72.8347, area: "Mumbai",                      district: "Mumbai",     state: "Maharashtra" },
  "110001": { lat: 28.6139, lng: 77.2090, area: "New Delhi",                   district: "New Delhi",  state: "Delhi" },
};

/**
 * Resolves ANY valid 6-digit Indian PIN code to its approximate geographical location
 * based on India Post's defined postal sorting district and regional structure.
 * This guarantees that a valid PIN code is NEVER rejected as "unavailable location".
 */
export function resolveIndianPinCentroid(pin: string): PinCoords | undefined {
  const clean = pin.trim().replace(/\D/g, "");
  if (clean.length !== 6 || !/^[1-9]\d{5}$/.test(clean)) return undefined;

  // 1. Check exact 6-digit dictionary
  if (PIN_COORDS[clean]) {
    return PIN_COORDS[clean];
  }

  // 2. Resolve by postal prefix hierarchy
  const p3 = clean.substring(0, 3);
  const p2 = clean.substring(0, 2);
  const p1 = clean.substring(0, 1);

  // ── Kerala & Lakshadweep (67xxxx - 69xxxx) ─────────────────────────
  if (p3 === "673") {
    // Vadakara sub-division (6731xx)
    if (clean.startsWith("6731")) {
      return { lat: 11.6050, lng: 75.5920, area: "Vadakara Sub-division", district: "Kozhikode", state: "Kerala" };
    }
    // Koyilandy sub-division (6733xx)
    if (clean.startsWith("6733")) {
      return { lat: 11.4360, lng: 75.6930, area: "Koyilandy Sub-division", district: "Kozhikode", state: "Kerala" };
    }
    // Perambra & Kuttiady sub-division (6735xx)
    if (clean.startsWith("6735")) {
      return { lat: 11.5640, lng: 75.7570, area: "Perambra / Kuttiady Sub-division", district: "Kozhikode", state: "Kerala" };
    }
    // Feroke / Ramanattukara sub-division (6736xx)
    if (clean.startsWith("6736")) {
      return { lat: 11.1850, lng: 75.8370, area: "Feroke / Ramanattukara Sub-division", district: "Kozhikode", state: "Kerala" };
    }
    // Calicut City (6730xx)
    if (clean.startsWith("6730")) {
      return { lat: 11.2700, lng: 75.7900, area: "Kozhikode City Region", district: "Kozhikode", state: "Kerala" };
    }
    return { lat: 11.3000, lng: 75.8200, area: "Kozhikode District", district: "Kozhikode", state: "Kerala" };
  }

  // Kannur (670xxx)
  if (p3 === "670") {
    return { lat: 11.8745, lng: 75.3704, area: "Kannur District", district: "Kannur", state: "Kerala" };
  }
  // Kasaragod (671xxx)
  if (p3 === "671") {
    return { lat: 12.5000, lng: 74.9900, area: "Kasaragod District", district: "Kasaragod", state: "Kerala" };
  }
  // Wayanad (67312x, 67359x, 67064x)
  if (clean.startsWith("67312") || clean.startsWith("67359") || clean.startsWith("67064")) {
    return { lat: 11.6080, lng: 76.0830, area: "Wayanad District", district: "Wayanad", state: "Kerala" };
  }
  // Malappuram (676xxx, 679xxx)
  if (p3 === "676" || p3 === "679") {
    return { lat: 11.0730, lng: 76.0740, area: "Malappuram District", district: "Malappuram", state: "Kerala" };
  }
  // Palakkad (678xxx)
  if (p3 === "678") {
    return { lat: 10.7867, lng: 76.6548, area: "Palakkad District", district: "Palakkad", state: "Kerala" };
  }
  // Thrissur (680xxx)
  if (p3 === "680") {
    return { lat: 10.5276, lng: 76.2144, area: "Thrissur District", district: "Thrissur", state: "Kerala" };
  }
  // Ernakulam / Kochi (682xxx, 683xxx)
  if (p3 === "682" || p3 === "683") {
    return { lat: 9.9816, lng: 76.2999, area: "Ernakulam District", district: "Ernakulam", state: "Kerala" };
  }
  // Idukki (685xxx)
  if (p3 === "685") {
    return { lat: 9.9850, lng: 76.7150, area: "Idukki District", district: "Idukki", state: "Kerala" };
  }
  // Kottayam (686xxx)
  if (p3 === "686") {
    return { lat: 9.5916, lng: 76.5222, area: "Kottayam District", district: "Kottayam", state: "Kerala" };
  }
  // Alappuzha (688xxx)
  if (p3 === "688") {
    return { lat: 9.4981, lng: 76.3388, area: "Alappuzha District", district: "Alappuzha", state: "Kerala" };
  }
  // Pathanamthitta (689xxx)
  if (p3 === "689") {
    return { lat: 9.2648, lng: 76.7870, area: "Pathanamthitta District", district: "Pathanamthitta", state: "Kerala" };
  }
  // Kollam (690xxx, 691xxx)
  if (p3 === "690" || p3 === "691") {
    return { lat: 8.8932, lng: 76.6141, area: "Kollam District", district: "Kollam", state: "Kerala" };
  }
  // Thiruvananthapuram (695xxx)
  if (p3 === "695") {
    return { lat: 8.5241, lng: 76.9366, area: "Thiruvananthapuram District", district: "Thiruvananthapuram", state: "Kerala" };
  }

  // ── Tamil Nadu & Puducherry (60xxxx - 64xxxx) ──────────────────────
  if (clean.startsWith("641")) {
    return { lat: 11.0168, lng: 76.9558, area: "Coimbatore Region", district: "Coimbatore", state: "Tamil Nadu" };
  }
  if (["60", "61", "62", "63", "64"].includes(p2)) {
    return { lat: 11.1271, lng: 78.6569, area: "Tamil Nadu Region", district: "Tamil Nadu", state: "Tamil Nadu" };
  }

  // ── Karnataka (56xxxx - 59xxxx) ────────────────────────────────────
  if (["56", "57", "58", "59"].includes(p2)) {
    return { lat: 12.9716, lng: 77.5946, area: "Karnataka Region", district: "Karnataka", state: "Karnataka" };
  }

  // ── Andhra Pradesh & Telangana (50xxxx - 53xxxx) ───────────────────
  if (["50", "51", "52", "53"].includes(p2)) {
    return { lat: 17.3850, lng: 78.4867, area: "Andhra / Telangana Region", district: "Telangana / AP", state: "Andhra Pradesh" };
  }

  // ── Maharashtra & Goa (40xxxx - 44xxxx) ───────────────────────────
  if (clean.startsWith("403")) {
    return { lat: 15.2993, lng: 74.1240, area: "Goa Region", district: "Goa", state: "Goa" };
  }
  if (["40", "41", "42", "43", "44"].includes(p2)) {
    return { lat: 19.0760, lng: 72.8777, area: "Maharashtra Region", district: "Maharashtra", state: "Maharashtra" };
  }

  // ── Madhya Pradesh & Chhattisgarh (45xxxx - 49xxxx) ───────────────
  if (["45", "46", "47", "48"].includes(p2)) {
    return { lat: 23.2599, lng: 77.4126, area: "Madhya Pradesh Region", district: "Madhya Pradesh", state: "Madhya Pradesh" };
  }
  if (p2 === "49") {
    return { lat: 21.2514, lng: 81.6296, area: "Chhattisgarh Region", district: "Chhattisgarh", state: "Chhattisgarh" };
  }

  // ── Rajasthan & Gujarat (30xxxx - 39xxxx) ──────────────────────────
  if (["30", "31", "32", "33", "34"].includes(p2)) {
    return { lat: 26.9124, lng: 75.7873, area: "Rajasthan Region", district: "Rajasthan", state: "Rajasthan" };
  }
  if (["36", "37", "38", "39"].includes(p2)) {
    return { lat: 23.0225, lng: 72.5714, area: "Gujarat Region", district: "Gujarat", state: "Gujarat" };
  }

  // ── Uttar Pradesh & Uttarakhand (20xxxx - 28xxxx) ──────────────────
  if (clean.startsWith("248") || clean.startsWith("249") || clean.startsWith("263")) {
    return { lat: 30.3165, lng: 78.0322, area: "Uttarakhand Region", district: "Uttarakhand", state: "Uttarakhand" };
  }
  if (p1 === "2") {
    return { lat: 26.8467, lng: 80.9462, area: "Uttar Pradesh Region", district: "Uttar Pradesh", state: "Uttar Pradesh" };
  }

  // ── Delhi, Haryana, Punjab, HP, J&K (11xxxx - 19xxxx) ──────────────
  if (p2 === "11") {
    return { lat: 28.6139, lng: 77.2090, area: "Delhi NCR Region", district: "New Delhi", state: "Delhi" };
  }
  if (p2 === "12" || p2 === "13") {
    return { lat: 29.0588, lng: 76.0856, area: "Haryana Region", district: "Haryana", state: "Haryana" };
  }
  if (["14", "15", "16"].includes(p2)) {
    return { lat: 31.1471, lng: 75.3412, area: "Punjab / Chandigarh Region", district: "Punjab", state: "Punjab" };
  }
  if (p2 === "17") {
    return { lat: 31.1048, lng: 77.1734, area: "Himachal Pradesh Region", district: "Himachal Pradesh", state: "Himachal Pradesh" };
  }
  if (p2 === "18" || p2 === "19") {
    return { lat: 34.0837, lng: 74.7973, area: "Jammu & Kashmir Region", district: "J&K", state: "Jammu and Kashmir" };
  }

  // ── Eastern Zone: West Bengal, Odisha, North East (70xxxx - 79xxxx) ──
  if (clean.startsWith("744")) {
    return { lat: 11.6234, lng: 92.7265, area: "Andaman & Nicobar Islands", district: "Andaman", state: "Andaman and Nicobar" };
  }
  if (["70", "71", "72", "73", "74"].includes(p2)) {
    return { lat: 22.5726, lng: 88.3639, area: "West Bengal Region", district: "West Bengal", state: "West Bengal" };
  }
  if (["75", "76", "77"].includes(p2)) {
    return { lat: 20.2961, lng: 85.8245, area: "Odisha Region", district: "Odisha", state: "Odisha" };
  }
  if (p2 === "78") {
    return { lat: 26.1445, lng: 91.7362, area: "Assam Region", district: "Assam", state: "Assam" };
  }
  if (p2 === "79") {
    return { lat: 25.5788, lng: 91.8933, area: "North East Region", district: "North East", state: "North East" };
  }

  // ── Eastern Zone 2: Bihar & Jharkhand (80xxxx - 85xxxx) ───────────
  if (p1 === "8") {
    return { lat: 25.5941, lng: 85.1376, area: "Bihar / Jharkhand Region", district: "Bihar / Jharkhand", state: "Bihar" };
  }

  // If PIN does not belong to any valid Indian postal zone (1-8):
  return undefined;
}

/** Look up coordinates for a PIN (resolves known PINs and Indian postal centroids). */
export function getPinCoords(pin: string): PinCoords | undefined {
  if (!pin) return undefined;
  const clean = pin.trim().replace(/\D/g, "");
  return PIN_COORDS[clean] || resolveIndianPinCentroid(clean);
}

/** Haversine distance between two coordinates, in kilometres. */
export function haversineKm(
  a: { lat: number; lng: number },
  b: { lat: number; lng: number }
): number {
  const R = 6371;
  const toRad = (d: number) => (d * Math.PI) / 180;
  const dLat = toRad(b.lat - a.lat);
  const dLng = toRad(b.lng - a.lng);
  const h =
    Math.sin(dLat / 2) ** 2 +
    Math.cos(toRad(a.lat)) * Math.cos(toRad(b.lat)) * Math.sin(dLng / 2) ** 2;
  return 2 * R * Math.asin(Math.sqrt(h));
}

/** Distance in km between two PINs, or null if either is unknown. */
export function distanceBetweenPins(pinA: string, pinB: string): number | null {
  const a = getPinCoords(pinA);
  const b = getPinCoords(pinB);
  return a && b ? haversineKm(a, b) : null;
}
