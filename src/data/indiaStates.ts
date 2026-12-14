import { KARNATAKA_DISTRICTS } from './categories';

export interface IndiaStateInfo {
  id: string;
  name: string;
  districts: string[];
  residueProfile: string;
}

export const INDIA_STATES: IndiaStateInfo[] = [
  {
    id: 'ka',
    name: 'Karnataka',
    districts: KARNATAKA_DISTRICTS,
    residueProfile:
      'Paddy straw, sugarcane bagasse, coconut husk, arecanut husk, cotton & maize stover.',
  },
  {
    id: 'ap',
    name: 'Andhra Pradesh',
    districts: [
      'Anantapur',
      'Chittoor',
      'East Godavari',
      'Guntur',
      'Kadapa',
      'Krishna',
      'Kurnool',
      'Nellore',
      'Prakasam',
      'Srikakulam',
      'Visakhapatnam',
      'Vizianagaram',
      'West Godavari',
    ],
    residueProfile:
      'Paddy straw, rice husk, groundnut shells, cotton stalks & coconut husk.',
  },
  {
    id: 'ar',
    name: 'Arunachal Pradesh',
    districts: [
      'Changlang',
      'East Siang',
      'Lohit',
      'Lower Subansiri',
      'Papum Pare',
      'Tawang',
      'Tirap',
      'West Kameng',
    ],
    residueProfile: 'Paddy straw, maize stover, bamboo & plantation biomass.',
  },
  {
    id: 'as',
    name: 'Assam',
    districts: [
      'Barpeta',
      'Bongaigaon',
      'Cachar',
      'Darrang',
      'Dibrugarh',
      'Goalpara',
      'Golaghat',
      'Jorhat',
      'Kamrup',
      'Nagaon',
      'Sivasagar',
      'Sonitpur',
      'Tinsukia',
    ],
    residueProfile:
      'Paddy straw, bamboo & tea prunings, mustard stalks & arecanut husk.',
  },
  {
    id: 'br',
    name: 'Bihar',
    districts: [
      'Araria',
      'Aurangabad',
      'Begusarai',
      'Bhagalpur',
      'Darbhanga',
      'Gaya',
      'Katihar',
      'Madhubani',
      'Muzaffarpur',
      'Nalanda',
      'Patna',
      'Purnia',
      'Rohtas',
      'Samastipur',
      'Saran',
      'Vaishali',
    ],
    residueProfile:
      'Maize stover & cobs, paddy straw, wheat straw & sugarcane trash.',
  },
  {
    id: 'ct',
    name: 'Chhattisgarh',
    districts: [
      'Balod',
      'Baloda Bazar',
      'Bastar',
      'Bilaspur',
      'Dhamtari',
      'Durg',
      'Janjgir-Champa',
      'Korba',
      'Mahasamund',
      'Raigarh',
      'Raipur',
      'Rajnandgaon',
    ],
    residueProfile: 'Paddy straw, rice husk, pulse husk & forest biomass.',
  },
  {
    id: 'ga',
    name: 'Goa',
    districts: ['North Goa', 'South Goa'],
    residueProfile: 'Coconut husk, arecanut husk, cashew shells & paddy straw.',
  },
  {
    id: 'gj',
    name: 'Gujarat',
    districts: [
      'Ahmedabad',
      'Amreli',
      'Anand',
      'Banaskantha',
      'Bharuch',
      'Bhavnagar',
      'Jamnagar',
      'Junagadh',
      'Kachchh',
      'Kheda',
      'Mehsana',
      'Morbi',
      'Rajkot',
      'Sabarkantha',
      'Surat',
      'Surendranagar',
      'Vadodara',
    ],
    residueProfile:
      'Cotton stalks, groundnut shells, castor stalks & wheat straw.',
  },
  {
    id: 'hr',
    name: 'Haryana',
    districts: [
      'Ambala',
      'Bhiwani',
      'Fatehabad',
      'Gurugram',
      'Hisar',
      'Jhajjar',
      'Jind',
      'Kaithal',
      'Karnal',
      'Kurukshetra',
      'Mahendragarh',
      'Panipat',
      'Rohtak',
      'Sirsa',
      'Sonipat',
      'Yamunanagar',
    ],
    residueProfile:
      'Paddy straw, wheat straw, mustard stalks & sugarcane trash.',
  },
  {
    id: 'hp',
    name: 'Himachal Pradesh',
    districts: [
      'Bilaspur',
      'Chamba',
      'Hamirpur',
      'Kangra',
      'Kullu',
      'Mandi',
      'Shimla',
      'Sirmaur',
      'Solan',
      'Una',
    ],
    residueProfile:
      'Maize stover, wheat straw, orchard prunings & pine needle biomass.',
  },
  {
    id: 'jh',
    name: 'Jharkhand',
    districts: [
      'Bokaro',
      'Deoghar',
      'Dhanbad',
      'Dumka',
      'East Singhbhum',
      'Giridih',
      'Hazaribagh',
      'Palamu',
      'Ranchi',
      'West Singhbhum',
    ],
    residueProfile: 'Paddy straw, maize stover, pulse husk & oilseed stalks.',
  },
  {
    id: 'kl',
    name: 'Kerala',
    districts: [
      'Alappuzha',
      'Ernakulam',
      'Idukki',
      'Kannur',
      'Kasaragod',
      'Kollam',
      'Kottayam',
      'Kozhikode',
      'Malappuram',
      'Palakkad',
      'Pathanamthitta',
      'Thiruvananthapuram',
      'Thrissur',
      'Wayanad',
    ],
    residueProfile:
      'Coconut husk, rubberwood & plantation biomass, banana stem & paddy straw.',
  },
  {
    id: 'mp',
    name: 'Madhya Pradesh',
    districts: [
      'Betul',
      'Bhopal',
      'Chhindwara',
      'Dewas',
      'Dhar',
      'Gwalior',
      'Hoshangabad',
      'Indore',
      'Jabalpur',
      'Khargone',
      'Mandsaur',
      'Morena',
      'Rewa',
      'Sagar',
      'Satna',
      'Sehore',
      'Ujjain',
      'Vidisha',
    ],
    residueProfile:
      'Soybean & pulse husk, wheat straw, gram stalks & maize stover.',
  },
  {
    id: 'mh',
    name: 'Maharashtra',
    districts: [
      'Ahmednagar',
      'Akola',
      'Amravati',
      'Aurangabad',
      'Beed',
      'Buldhana',
      'Jalgaon',
      'Kolhapur',
      'Latur',
      'Nagpur',
      'Nanded',
      'Nashik',
      'Osmanabad',
      'Parbhani',
      'Pune',
      'Sangli',
      'Satara',
      'Solapur',
      'Yavatmal',
    ],
    residueProfile:
      'Sugarcane bagasse, cotton stalks, soybean husk & sorghum stover.',
  },
  {
    id: 'mn',
    name: 'Manipur',
    districts: [
      'Bishnupur',
      'Churachandpur',
      'Imphal East',
      'Imphal West',
      'Senapati',
      'Thoubal',
      'Ukhrul',
    ],
    residueProfile: 'Paddy straw, rice husk, maize stover & bamboo biomass.',
  },
  {
    id: 'ml',
    name: 'Meghalaya',
    districts: [
      'East Garo Hills',
      'East Khasi Hills',
      'Ri Bhoi',
      'West Garo Hills',
      'West Jaintia Hills',
    ],
    residueProfile: 'Paddy straw, maize stover, pineapple & ginger residue.',
  },
  {
    id: 'mz',
    name: 'Mizoram',
    districts: ['Aizawl', 'Champhai', 'Kolasib', 'Lunglei', 'Serchhip'],
    residueProfile: 'Paddy straw, bamboo biomass & oilseed stalks.',
  },
  {
    id: 'nl',
    name: 'Nagaland',
    districts: ['Dimapur', 'Kohima', 'Mokokchung', 'Mon', 'Tuensang', 'Wokha'],
    residueProfile: 'Paddy straw, maize stover & bamboo residues.',
  },
  {
    id: 'or',
    name: 'Odisha',
    districts: [
      'Balasore',
      'Bargarh',
      'Bhadrak',
      'Bolangir',
      'Cuttack',
      'Ganjam',
      'Kalahandi',
      'Kendrapara',
      'Keonjhar',
      'Khordha',
      'Koraput',
      'Mayurbhanj',
      'Puri',
      'Sambalpur',
    ],
    residueProfile: 'Paddy straw, rice husk, pulse husk & oilseed stalks.',
  },
  {
    id: 'pb',
    name: 'Punjab',
    districts: [
      'Amritsar',
      'Barnala',
      'Bathinda',
      'Faridkot',
      'Fatehgarh Sahib',
      'Fazilka',
      'Ferozepur',
      'Gurdaspur',
      'Hoshiarpur',
      'Jalandhar',
      'Kapurthala',
      'Ludhiana',
      'Mansa',
      'Moga',
      'Patiala',
      'Sangrur',
    ],
    residueProfile: 'Paddy straw, wheat straw, maize stover & cotton stalks.',
  },
  {
    id: 'rj',
    name: 'Rajasthan',
    districts: [
      'Ajmer',
      'Alwar',
      'Barmer',
      'Bharatpur',
      'Bhilwara',
      'Bikaner',
      'Bundi',
      'Chittorgarh',
      'Ganganagar',
      'Hanumangarh',
      'Jaipur',
      'Jhalawar',
      'Jodhpur',
      'Kota',
      'Nagaur',
      'Pali',
      'Sikar',
      'Udaipur',
    ],
    residueProfile:
      'Mustard stalks, bajra/millet stover, guar & wheat straw.',
  },
  {
    id: 'sk',
    name: 'Sikkim',
    districts: ['East Sikkim', 'North Sikkim', 'South Sikkim', 'West Sikkim'],
    residueProfile: 'Maize stover, cardamom husk & organic farm residue.',
  },
  {
    id: 'tn',
    name: 'Tamil Nadu',
    districts: [
      'Coimbatore',
      'Cuddalore',
      'Dharmapuri',
      'Dindigul',
      'Erode',
      'Kancheepuram',
      'Karur',
      'Madurai',
      'Nagapattinam',
      'Namakkal',
      'Pollachi',
      'Salem',
      'Thanjavur',
      'Tiruchirappalli',
      'Tirunelveli',
      'Tiruppur',
      'Vellore',
      'Villupuram',
    ],
    residueProfile:
      'Coconut husk, sugarcane bagasse, paddy straw & groundnut shells.',
  },
  {
    id: 'tg',
    name: 'Telangana',
    districts: [
      'Adilabad',
      'Karimnagar',
      'Khammam',
      'Mahabubnagar',
      'Medak',
      'Nalgonda',
      'Nizamabad',
      'Rangareddy',
      'Sangareddy',
      'Siddipet',
      'Suryapet',
      'Warangal',
    ],
    residueProfile:
      'Paddy straw, cotton stalks, maize stover & tur pulse husk.',
  },
  {
    id: 'tr',
    name: 'Tripura',
    districts: ['Dhalai', 'Gomati', 'North Tripura', 'South Tripura', 'West Tripura'],
    residueProfile: 'Paddy straw, rubber & bamboo agricultural residue.',
  },
  {
    id: 'up',
    name: 'Uttar Pradesh',
    districts: [
      'Agra',
      'Aligarh',
      'Ayodhya',
      'Bareilly',
      'Bijnor',
      'Bulandshahr',
      'Gorakhpur',
      'Jhansi',
      'Kanpur Nagar',
      'Lakhimpur Kheri',
      'Lucknow',
      'Mathura',
      'Meerut',
      'Moradabad',
      'Muzaffarnagar',
      'Prayagraj',
      'Saharanpur',
      'Shahjahanpur',
      'Sitapur',
      'Varanasi',
    ],
    residueProfile:
      'Sugarcane bagasse & trash, paddy straw, wheat straw & mustard stalks.',
  },
  {
    id: 'ut',
    name: 'Uttarakhand',
    districts: [
      'Almora',
      'Chamoli',
      'Dehradun',
      'Haridwar',
      'Nainital',
      'Pauri Garhwal',
      'Udham Singh Nagar',
    ],
    residueProfile: 'Sugarcane trash, paddy straw, wheat straw & pine needles.',
  },
  {
    id: 'wb',
    name: 'West Bengal',
    districts: [
      'Bankura',
      'Birbhum',
      'Cooch Behar',
      'Hooghly',
      'Howrah',
      'Jalpaiguri',
      'Malda',
      'Murshidabad',
      'Nadia',
      'North 24 Parganas',
      'Paschim Medinipur',
      'Purba Bardhaman',
      'Purulia',
      'South 24 Parganas',
    ],
    residueProfile: 'Paddy straw, rice husk, jute sticks & mustard stalks.',
  },
  {
    id: 'jk',
    name: 'Jammu and Kashmir',
    districts: [
      'Anantnag',
      'Baramulla',
      'Budgam',
      'Jammu',
      'Kathua',
      'Kupwara',
      'Pulwama',
      'Samba',
      'Srinagar',
      'Udhampur',
    ],
    residueProfile: 'Paddy straw, orchard prunings, maize stover & walnut shells.',
  },
  {
    id: 'dl',
    name: 'Delhi',
    districts: ['North Delhi', 'North West Delhi', 'South West Delhi', 'West Delhi'],
    residueProfile: 'Peri-urban vegetable, grain straw & agro-market biomass.',
  },
  {
    id: 'ch',
    name: 'Chandigarh',
    districts: ['Chandigarh'],
    residueProfile: 'Peri-urban green waste & regional biomass aggregation.',
  },
  {
    id: 'py',
    name: 'Puducherry',
    districts: ['Karaikal', 'Mahe', 'Puducherry', 'Yanam'],
    residueProfile: 'Paddy straw, coconut husk & sugarcane trash.',
  },
  {
    id: 'an',
    name: 'Andaman and Nicobar Islands',
    districts: ['Nicobar', 'North and Middle Andaman', 'South Andaman'],
    residueProfile: 'Coconut husk, arecanut husk & tropical plantation residue.',
  },
  {
    id: 'dn',
    name: 'Dadra and Nagar Haveli',
    districts: ['Dadra and Nagar Haveli'],
    residueProfile: 'Paddy straw, pulse husk & sugarcane residue.',
  },
  {
    id: 'dd',
    name: 'Daman and Diu',
    districts: ['Daman', 'Diu'],
    residueProfile: 'Coconut husk & coastal crop residue.',
  },
  {
    id: 'ld',
    name: 'Lakshadweep',
    districts: ['Lakshadweep'],
    residueProfile: 'Coconut husk & coir biomass.',
  },
];

export const INDIA_STATE_BY_ID: Record<string, IndiaStateInfo> =
  Object.fromEntries(INDIA_STATES.map((s) => [s.id, s]));

export interface DistrictCropDetail {
  majorCrops: string;
  mainResidues: string;
  details: string;
}

export const DISTRICT_CROP_DETAILS: Record<string, DistrictCropDetail> = {
  // Karnataka
  Bagalkot: {
    majorCrops: 'Sugarcane, Maize, Sunflower, Onion',
    mainResidues: 'Sugarcane bagasse, cane trash, sunflower & maize stalks',
    details: 'Krishna basin irrigated belt with high-volume sugar mill bagasse and dryland oilseed stalks.',
  },
  Ballari: {
    majorCrops: 'Paddy, Cotton, Maize, Chilli',
    mainResidues: 'Paddy straw, rice husk, cotton stalks, maize stover',
    details: 'Tungabhadra command area with dense rice milling clusters and woody cotton stalks.',
  },
  Belagavi: {
    majorCrops: 'Sugarcane, Soybean, Maize, Wheat',
    mainResidues: 'Sugarcane bagasse, cane trash, soybean husk, wheat straw',
    details: 'Leading cane and grain belt supplying cogeneration, briquetting, and paperboard units.',
  },
  'Bengaluru Rural': {
    majorCrops: 'Ragi, Maize, Vegetables, Grapes',
    mainResidues: 'Millet stover, maize stalks, orchard prunings',
    details: 'Peri-urban mixed cropping belt suited for fodder, composting, and briquette aggregation.',
  },
  Chikkamagaluru: {
    majorCrops: 'Coffee, Arecanut, Paddy, Pepper',
    mainResidues: 'Coffee parchment husk, arecanut husk, silver oak prunings',
    details: 'Malnad plantation belt generating dry hulling husks and woody estate biomass.',
  },
  Chitradurga: {
    majorCrops: 'Groundnut, Maize, Ragi, Coconut',
    mainResidues: 'Groundnut shells, maize stover, coconut husk',
    details: 'Major decorticated groundnut shelling hub prized for high-calorific biomass briquettes.',
  },
  'Dakshina Kannada': {
    majorCrops: 'Arecanut, Coconut, Paddy, Cashew',
    mainResidues: 'Arecanut husk, coconut husk, cashew shell',
    details: 'Coastal plantation region supplying coir, cocopeat, fiberboard, and boiler fuel.',
  },
  Davanagere: {
    majorCrops: 'Paddy, Maize, Areca, Cotton',
    mainResidues: 'Rice husk, paddy straw, corn cobs & maize stover',
    details: 'Central Karnataka rice mill and maize hub with consistent year-round husk availability.',
  },
  Dharwad: {
    majorCrops: 'Wheat, Cotton, Soybean, Jowar',
    mainResidues: 'Wheat straw, cotton stalks, soybean & pulse husk',
    details: 'North Karnataka black-soil belt suited for livestock fodder, pellets, and pulp.',
  },
  Gadag: {
    majorCrops: 'Groundnut, Sunflower, Wheat, Onion',
    mainResidues: 'Groundnut shells, sunflower stalks, wheat straw',
    details: 'Dryland oilseed and cereal corridor producing low-moisture briquetting feedstock.',
  },
  Hassan: {
    majorCrops: 'Coconut, Ragi, Maize, Potato',
    mainResidues: 'Coconut husk, millet & sorghum stover, maize stalks',
    details: 'Southern coconut and millet belt with strong smallholder Combine & Sell potential.',
  },
  Haveri: {
    majorCrops: 'Maize, Cotton, Chilli, Jowar',
    mainResidues: 'Corn cobs, maize stover, cotton stalks',
    details: 'High-output maize and cotton belt ideal for pellet mills and biomass chipping.',
  },
  Kalaburagi: {
    majorCrops: 'Tur (Pigeon Pea), Cotton, Soybean, Jowar',
    mainResidues: 'Tur & pulse husk, cotton stalks, sorghum stover',
    details: 'India’s pulse bowl generating large volumes of dry threshing husk and woody stalks.',
  },
  Kodagu: {
    majorCrops: 'Coffee, Pepper, Paddy, Arecanut',
    mainResidues: 'Coffee husk, estate prunings, paddy straw',
    details: 'Hilly plantation district supplying hulling-yard coffee husk and organic compost inputs.',
  },
  Kolar: {
    majorCrops: 'Ragi, Tomato, Mango, Mulberry',
    mainResidues: 'Millet stover, orchard prunings, vegetable crop residue',
    details: 'Dryland horticulture and ragi belt suited for bio-compost and local fodder reuse.',
  },
  Koppal: {
    majorCrops: 'Paddy, Maize, Bajra, Sunflower',
    mainResidues: 'Paddy straw, rice stubble, sunflower stalks',
    details: 'Irrigated paddy zone with baled and field-raked stubble available for bio-CNG plants.',
  },
  Mandya: {
    majorCrops: 'Sugarcane, Paddy, Ragi, Coconut',
    mainResidues: 'Sugarcane bagasse, cane trash, paddy straw',
    details: 'Cauvery basin sugarcane and paddy heartland supporting tableware and bio-energy mills.',
  },
  Mysuru: {
    majorCrops: 'Paddy, Ragi, Sugarcane, Tobacco',
    mainResidues: 'Paddy straw, rice husk, millet stover',
    details: 'Southern mixed-crop belt supplying rice mills, cattle bedding, and mushroom substrates.',
  },
  Raichur: {
    majorCrops: 'Paddy, Cotton, Tur, Groundnut',
    mainResidues: 'Baled paddy straw, cotton stalks, rice husk',
    details: 'Tungabhadra-Krishna delta producing large square-baled Sona Masoori straw.',
  },
  Shivamogga: {
    majorCrops: 'Arecanut, Paddy, Maize, Ginger',
    mainResidues: 'Arecanut husk, paddy straw, maize stover',
    details: 'Malnad arecanut hub supplying cured husks for composite boards and thermal boilers.',
  },
  Tumakuru: {
    majorCrops: 'Coconut, Ragi, Groundnut, Arecanut',
    mainResidues: 'Coconut husk, groundnut shells, ragi stover',
    details: 'Leading coconut-producing district supplying coir units, cocopeat, and briquettes.',
  },
  Udupi: {
    majorCrops: 'Coconut, Paddy, Arecanut, Cashew',
    mainResidues: 'Coconut husk, paddy straw, cashew shell',
    details: 'Coastal belt with shed-cured mature coconut husks and direct highway access.',
  },
  'Uttara Kannada': {
    majorCrops: 'Arecanut, Coconut, Paddy, Banana',
    mainResidues: 'Arecanut husk, coconut husk, banana pseudostem',
    details: 'Coastal and Sahyadri plantation belt rich in fibrous husks and specialty biomass.',
  },
  Vijayapura: {
    majorCrops: 'Sugarcane, Jowar, Mustard, Tur, Grapes',
    mainResidues: 'Mustard stalks, sugarcane bagasse, sorghum stover',
    details: 'Northern dryland and canal belt supplying high-calorific woody stalks and cane residue.',
  },

  // Punjab & Haryana
  Ludhiana: {
    majorCrops: 'Paddy, Wheat, Maize, Potato',
    mainResidues: 'Paddy straw, wheat straw, maize stover',
    details: 'High-yield grain belt with mechanized baling for biomass power and bio-CNG plants.',
  },
  Amritsar: {
    majorCrops: 'Basmati Paddy, Wheat, Maize',
    mainResidues: 'Paddy straw, rice husk, wheat straw',
    details: 'Basmati rice and wheat corridor with large-scale baled straw supply.',
  },
  Patiala: {
    majorCrops: 'Paddy, Wheat, Sugarcane',
    mainResidues: 'Paddy stubble, wheat straw, sugarcane trash',
    details: 'Major ex-situ stubble collection zone feeding regional pellet and thermal units.',
  },
  Sangrur: {
    majorCrops: 'Paddy, Wheat, Cotton',
    mainResidues: 'Paddy straw, wheat straw, cotton stalks',
    details: 'Leading bio-CNG and biomass pellet feedstock hub in southern Punjab.',
  },
  Bathinda: {
    majorCrops: 'Cotton, Wheat, Paddy, Mustard',
    mainResidues: 'Cotton stalks, wheat straw, mustard stalks',
    details: 'Cotton-wheat belt supplying woody stalks for chipping and brick kilns.',
  },
  Karnal: {
    majorCrops: 'Paddy, Wheat, Sugarcane, Vegetables',
    mainResidues: 'Paddy straw, wheat straw, sugarcane trash',
    details: 'Rice-wheat heartland with established baler networks and co-firing demand.',
  },
  Hisar: {
    majorCrops: 'Cotton, Mustard, Wheat, Bajra',
    mainResidues: 'Cotton stalks, mustard stalks, millet stover',
    details: 'Dryland oilseed and cotton belt ideal for high-calorific briquetting.',
  },
  Sirsa: {
    majorCrops: 'Cotton, Wheat, Mustard, Paddy',
    mainResidues: 'Cotton stalks, mustard stalks, wheat straw',
    details: 'Major cotton-growing district with abundant winter woody stalk supply.',
  },

  // Maharashtra
  Kolhapur: {
    majorCrops: 'Sugarcane, Paddy, Soybean, Groundnut',
    mainResidues: 'Sugarcane bagasse, cane trash, soybean husk',
    details: 'Dense sugar-factory belt supplying bagasse for paper, tableware, and cogeneration.',
  },
  Sangli: {
    majorCrops: 'Sugarcane, Grapes, Jowar, Soybean',
    mainResidues: 'Sugarcane bagasse, vine prunings, sorghum stover',
    details: 'Krishna valley cane and horticulture belt with steady biomass aggregation.',
  },
  Satara: {
    majorCrops: 'Sugarcane, Jowar, Soybean, Ginger',
    mainResidues: 'Sugarcane trash, sorghum stover, soybean husk',
    details: 'Irrigated cane and dryland pulse region suited for briquettes and fodder.',
  },
  Pune: {
    majorCrops: 'Sugarcane, Bajra, Onion, Soybean',
    mainResidues: 'Sugarcane bagasse, millet stover, soybean husk',
    details: 'Western Maharashtra agro-industrial hub near pellet and bio-energy buyers.',
  },
  Solapur: {
    majorCrops: 'Sugarcane, Jowar, Tur, Pomegranate',
    mainResidues: 'Sugarcane trash, sorghum stover, pulse husk',
    details: 'Large cane and rabi jowar belt with high seasonal biomass availability.',
  },
  Ahmednagar: {
    majorCrops: 'Sugarcane, Bajra, Onion, Cotton',
    mainResidues: 'Sugarcane bagasse, cotton stalks, millet stover',
    details: 'Major cooperative sugar belt supplying industrial boilers and compost units.',
  },
  Nashik: {
    majorCrops: 'Grapes, Onion, Maize, Sugarcane',
    mainResidues: 'Vineyard prunings, maize stover, cane trash',
    details: 'Horticulture and grain district supplying woody prunings and stover.',
  },
  Jalgaon: {
    majorCrops: 'Banana, Cotton, Maize, Tur',
    mainResidues: 'Banana pseudostem, cotton stalks, maize stover',
    details: 'India’s banana belt with specialty fiber pseudostems and woody cotton stalks.',
  },
  Yavatmal: {
    majorCrops: 'Cotton, Soybean, Tur',
    mainResidues: 'Cotton stalks, soybean & pulse husk',
    details: 'Vidarbha cotton-pulse hub suited for biomass pellets and biochar.',
  },
  Latur: {
    majorCrops: 'Soybean, Tur, Sugarcane, Jowar',
    mainResidues: 'Soybean & pulse husk, cane trash, sorghum stover',
    details: 'Marathwada pulse and oilseed trading center with dry threshing husks.',
  },

  // Uttar Pradesh
  Meerut: {
    majorCrops: 'Sugarcane, Wheat, Paddy, Mustard',
    mainResidues: 'Sugarcane bagasse, cane trash, wheat straw',
    details: 'Western UP sugar belt supplying cogeneration, paperboard, and pellet mills.',
  },
  Muzaffarnagar: {
    majorCrops: 'Sugarcane, Wheat, Paddy',
    mainResidues: 'Sugarcane bagasse, cane trash, paddy straw',
    details: 'High-density cane and jaggery crushing zone with continuous bagasse output.',
  },
  LakhimpurKheri: {
    majorCrops: 'Sugarcane, Paddy, Wheat, Mustard',
    mainResidues: 'Sugarcane bagasse, paddy straw, mustard stalks',
    details: 'Terai sugar and grain belt with large-scale industrial biomass buyers.',
  },
  'Lakhimpur Kheri': {
    majorCrops: 'Sugarcane, Paddy, Wheat, Mustard',
    mainResidues: 'Sugarcane bagasse, paddy straw, mustard stalks',
    details: 'Terai sugar and grain belt with large-scale industrial biomass buyers.',
  },
  Varanasi: {
    majorCrops: 'Paddy, Wheat, Pulses, Vegetables',
    mainResidues: 'Paddy straw, rice husk, wheat straw',
    details: 'Eastern Gangetic plain grain belt suited for mushroom substrate and pellets.',
  },

  // Gujarat & Rajasthan
  Rajkot: {
    majorCrops: 'Groundnut, Cotton, Wheat, Cumin',
    mainResidues: 'Groundnut shells, cotton stalks, wheat straw',
    details: 'Saurashtra oilseed and cotton hub supplying shelling-yard groundnut shells.',
  },
  Junagadh: {
    majorCrops: 'Groundnut, Cotton, Wheat, Mango',
    mainResidues: 'Groundnut shells, cotton stalks, orchard prunings',
    details: 'Leading groundnut belt prized for low-moisture briquette and carbon feedstock.',
  },
  Surat: {
    majorCrops: 'Sugarcane, Paddy, Banana',
    mainResidues: 'Sugarcane bagasse, paddy straw, banana pseudostem',
    details: 'South Gujarat irrigated belt supplying sugar mills and paper packaging.',
  },
  Jaipur: {
    majorCrops: 'Bajra, Mustard, Wheat, Barley',
    mainResidues: 'Mustard stalks, millet stover, wheat straw',
    details: 'Semi-arid oilseed and millet zone supplying high-calorific mustard briquettes.',
  },
  Alwar: {
    majorCrops: 'Mustard, Bajra, Wheat, Cotton',
    mainResidues: 'Mustard stalks, millet stover, cotton stalks',
    details: 'Major mustard-producing district feeding NCR and Rajasthan biomass boilers.',
  },
  Ganganagar: {
    majorCrops: 'Wheat, Cotton, Mustard, Guar',
    mainResidues: 'Mustard stalks, cotton stalks, wheat straw',
    details: 'Canal-irrigated northern Rajasthan belt with abundant winter crop stalks.',
  },

  // Andhra Pradesh, Telangana & Tamil Nadu
  Guntur: {
    majorCrops: 'Cotton, Paddy, Chilli, Maize',
    mainResidues: 'Cotton stalks, paddy straw, rice husk, maize stover',
    details: 'Krishna delta commercial belt with dense rice mills and cotton fields.',
  },
  'East Godavari': {
    majorCrops: 'Paddy, Coconut, Sugarcane, Banana',
    mainResidues: 'Paddy straw, rice husk, coconut husk, cane bagasse',
    details: 'Fertile coastal delta offering year-round paddy and coconut biomass.',
  },
  Anantapur: {
    majorCrops: 'Groundnut, Maize, Sunflower, Cotton',
    mainResidues: 'Groundnut shells, sunflower stalks, cotton stalks',
    details: 'Rayalaseema oilseed belt supplying dry groundnut shells for briquettes.',
  },
  Warangal: {
    majorCrops: 'Cotton, Paddy, Maize, Chilli',
    mainResidues: 'Cotton stalks, paddy straw, maize stover',
    details: 'Telangana cotton and paddy hub suited for pelletization and bio-energy.',
  },
  Karimnagar: {
    majorCrops: 'Paddy, Maize, Cotton, Turmeric',
    mainResidues: 'Paddy straw, rice husk, corn cobs & stover',
    details: 'Irrigated Godavari belt with strong rice milling and maize residue supply.',
  },
  Coimbatore: {
    majorCrops: 'Coconut, Maize, Sorghum, Banana',
    mainResidues: 'Coconut husk, maize stover, sorghum stalks',
    details: 'Western Tamil Nadu coir and poultry-feed belt with strong industrial demand.',
  },
  Pollachi: {
    majorCrops: 'Coconut, Arecanut, Cocoa, Banana',
    mainResidues: 'Coconut husk, coir pith, banana pseudostem',
    details: 'Major coconut and coir cluster exporting cocopeat and biomass fuel.',
  },
  Thanjavur: {
    majorCrops: 'Paddy, Sugarcane, Pulses, Coconut',
    mainResidues: 'Paddy straw, rice husk, pulse husk',
    details: 'Cauvery delta rice bowl supplying baled straw and mill-grade rice husk.',
  },

  // Madhya Pradesh, Bihar, West Bengal, Odisha, Chhattisgarh
  Indore: {
    majorCrops: 'Soybean, Wheat, Gram, Maize',
    mainResidues: 'Soybean & pulse husk, wheat straw, maize stover',
    details: 'Malwa plateau soybean-wheat hub supplying feed blends and biomass pellets.',
  },
  Ujjain: {
    majorCrops: 'Soybean, Wheat, Gram',
    mainResidues: 'Soybean husk, wheat straw, pulse stalks',
    details: 'High-volume soybean threshing belt with dry pod husks and straw.',
  },
  Begusarai: {
    majorCrops: 'Maize, Wheat, Paddy, Mustard',
    mainResidues: 'Corn cobs, maize stover, wheat & paddy straw',
    details: 'Gangetic rabi maize belt producing dry cobs and stover for pellet plants.',
  },
  Purnia: {
    majorCrops: 'Maize, Paddy, Jute, Banana',
    mainResidues: 'Maize stover, jute sticks, paddy straw',
    details: 'Kosi-Seemanchal maize and jute corridor with abundant dry biomass.',
  },
  'Purba Bardhaman': {
    majorCrops: 'Paddy, Potato, Mustard, Jute',
    mainResidues: 'Paddy straw, rice husk, mustard stalks',
    details: 'West Bengal’s rice bowl with dense parboiled rice mills and husk supply.',
  },
  Bargarh: {
    majorCrops: 'Paddy, Pulses, Groundnut',
    mainResidues: 'Paddy straw, rice husk, pulse husk',
    details: 'Hirakud command area with bio-ethanol and biomass power feedstock.',
  },
  Raipur: {
    majorCrops: 'Paddy, Pulses, Oilseeds',
    mainResidues: 'Paddy straw, rice husk, pulse husk',
    details: 'Central Chhattisgarh rice-milling hub with steady boiler-grade husk.',
  },
};

export function getDistrictCropDetail(
  stateId: string | undefined,
  district: string
): DistrictCropDetail {
  if (DISTRICT_CROP_DETAILS[district]) {
    return DISTRICT_CROP_DETAILS[district];
  }
  const stateInfo = stateId ? INDIA_STATE_BY_ID[stateId] : undefined;
  const fallbackResidues =
    stateInfo?.residueProfile ??
    'Paddy straw, wheat straw, sugarcane trash, oilseed & pulse husks.';
  return {
    majorCrops: stateInfo
      ? `Regional ${stateInfo.name} field & plantation crops`
      : 'Regional grain, cash & plantation crops',
    mainResidues: fallbackResidues,
    details: `Post-harvest agricultural residue from ${district}${
      stateInfo ? ` (${stateInfo.name})` : ''
    } suited for biomass pellets, briquettes, compost, and bio-manufacturing.`,
  };
}

export const STATE_TOP_CROPS: Record<string, [string, string, string]> = {
  ka: ['Paddy', 'Sugarcane', 'Coconut'],
  ap: ['Paddy', 'Cotton', 'Groundnut'],
  ar: ['Paddy', 'Maize', 'Bamboo'],
  as: ['Paddy', 'Tea', 'Mustard'],
  br: ['Maize', 'Paddy', 'Wheat'],
  ct: ['Paddy', 'Pulses', 'Oilseeds'],
  ga: ['Coconut', 'Cashew', 'Paddy'],
  gj: ['Cotton', 'Groundnut', 'Wheat'],
  hr: ['Wheat', 'Paddy', 'Mustard'],
  hp: ['Maize', 'Wheat', 'Orchard Crops'],
  jh: ['Paddy', 'Maize', 'Pulses'],
  kl: ['Coconut', 'Rubber', 'Paddy'],
  mp: ['Soybean', 'Wheat', 'Gram'],
  mh: ['Sugarcane', 'Cotton', 'Soybean'],
  mn: ['Paddy', 'Maize', 'Bamboo'],
  ml: ['Paddy', 'Maize', 'Pineapple'],
  mz: ['Paddy', 'Bamboo', 'Oilseeds'],
  nl: ['Paddy', 'Maize', 'Bamboo'],
  or: ['Paddy', 'Pulses', 'Oilseeds'],
  pb: ['Wheat', 'Paddy', 'Maize'],
  rj: ['Mustard', 'Bajra', 'Wheat'],
  sk: ['Maize', 'Cardamom', 'Millet'],
  tn: ['Paddy', 'Coconut', 'Sugarcane'],
  tg: ['Paddy', 'Cotton', 'Maize'],
  tr: ['Paddy', 'Rubber', 'Bamboo'],
  up: ['Sugarcane', 'Wheat', 'Paddy'],
  ut: ['Sugarcane', 'Wheat', 'Paddy'],
  wb: ['Paddy', 'Jute', 'Mustard'],
  jk: ['Paddy', 'Maize', 'Apple'],
  dl: ['Wheat', 'Vegetables', 'Mustard'],
  ch: ['Wheat', 'Paddy', 'Vegetables'],
  py: ['Paddy', 'Coconut', 'Sugarcane'],
  an: ['Coconut', 'Arecanut', 'Paddy'],
  dn: ['Paddy', 'Pulses', 'Sugarcane'],
  dd: ['Coconut', 'Paddy', 'Pulses'],
  ld: ['Coconut', 'Coir', 'Banana'],
};

export function getStateTopCrops(stateId?: string): [string, string, string] {
  if (stateId && STATE_TOP_CROPS[stateId]) {
    return STATE_TOP_CROPS[stateId];
  }
  return ['Paddy', 'Wheat', 'Sugarcane'];
}

export function getDistrictsForState(stateId?: string): string[] {
  if (!stateId || stateId === 'all') {
    return KARNATAKA_DISTRICTS;
  }
  return INDIA_STATE_BY_ID[stateId]?.districts ?? [];
}

export function getStateIdForDistrict(district?: string): string {
  if (!district || district === 'all') return '';
  const match = INDIA_STATES.find((s) => s.districts.includes(district));
  return match?.id ?? '';
}
