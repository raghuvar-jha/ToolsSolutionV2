export const REVIEW_TAGS = ["Fast Delivery", "Genuine Product", "Great Value", "Bulk Ready"] as const;
type Tag = (typeof REVIEW_TAGS)[number];

/** [author, city, company, rating, title, body, tag] */
type Row = [string, string, string | null, 1 | 2 | 3 | 4 | 5, string | null, string, Tag | null];

/** 3–8 reviews per bestseller (SPEC §5.1), keyed by SKU. Dates are spread deterministically in the seed. */
const productReviews: Record<string, Row[]> = {
  "TS-ANC-MAG-12X35": [
    ["Rajesh Kumar", "Manesar", "Shree Balaji Fabricators", 5, "Clean holes in 16 mm plate", "Ordered 40 pcs for our fabrication unit in Manesar. Each 12 mm cutter gave 120+ holes in 16 mm MS plate before resharpening.", "Bulk Ready"],
    ["Imran Shaikh", "Pune", null, 5, null, "Original Magicut with the hologram sticker. Fits our Bosch GBM 50-2 perfectly.", "Genuine Product"],
    ["Suresh Patel", "Ahmedabad", "Patel Structurals", 4, "Good value", "Cuts fast with cutting oil. Price was lower than our local dealer and the GST invoice came with the parcel.", "Great Value"],
    ["Harpreet Singh", "Ludhiana", "HS Engineering Works", 5, null, "Received in two days. We use these daily on base plates and they hold their edge well.", "Fast Delivery"],
  ],
  "TS-HDB-ADD-PS25": [
    ["Anil Verma", "Noida", "Verma Electricals", 5, "Every size you need", "The metal case keeps the bits organised and the 0.5 mm steps are handy for tapping drill sizes.", "Genuine Product"],
    ["Priya Nair", "Kochi", null, 4, null, "Good bits for steel and aluminium. The smaller sizes need care in stainless.", null],
    ["Mohammed Arif", "Hyderabad", "Arif Auto Works", 5, null, "Bought 10 sets for our workshop technicians. Genuine Addison, same as we get from the distributor.", "Bulk Ready"],
    ["Deepak Joshi", "Jaipur", null, 5, "Fast shipping", "Ordered on Monday, delivered Wednesday. Split point starts without a punch.", "Fast Delivery"],
    ["Kavita Rao", "Bengaluru", "Precision Moulds", 4, null, "Sharp out of the box, and having every size up to 13 mm in one case is excellent for the price.", "Great Value"],
  ],
  "TS-DRL-BOS-GSB600": [
    ["Sanjay Gupta", "Ghaziabad", "Gupta Interiors", 5, "Workhorse drill", "Using it daily for furniture installations. Light, powerful enough for brick and the chuck holds bits firmly.", null],
    ["Ravi Teja", "Vijayawada", null, 5, null, "Genuine Bosch with warranty card. Registered it online without any issue.", "Genuine Product"],
    ["Amit Choudhary", "Indore", "AC Facility Services", 5, "Bought 12 for our teams", "We equipped all our maintenance teams with these. Bulk price and delivery to three sites was handled smoothly.", "Bulk Ready"],
    ["Neha Kulkarni", "Pune", null, 4, null, "Good drill for home and light work. Gets warm in long concrete drilling, which is expected at 600 W.", null],
    ["Vikram Malhotra", "Gurugram", null, 5, null, "Delivered next day in Gurugram. Cheapest price I found with a proper GST invoice.", "Fast Delivery"],
    ["Joseph Thomas", "Chennai", "JT Electricals", 4, null, "Reliable and easy to handle. Side handle could be sturdier.", "Great Value"],
  ],
  "TS-AGR-BOS-GWS600": [
    ["Ramesh Yadav", "Faridabad", "Yadav Steel Works", 5, "Best 4 inch grinder", "Slim grip, good power for cutting MS angles. Running two shifts for three months without trouble.", null],
    ["Karthik Subramanian", "Coimbatore", "KS Pump Spares", 5, null, "Genuine product, came sealed with warranty card. Delivery to Coimbatore took three days.", "Genuine Product"],
    ["Pooja Sharma", "Lucknow", null, 4, null, "Good grinder. The guard adjustment needs a spanner, which is a little slow.", null],
    ["Abdul Rehman", "Kolkata", "Rehman Gates & Grills", 5, "Ordered 6 pcs", "Price for six was better than the market. All units tested fine.", "Bulk Ready"],
    ["Manoj Tiwari", "Kanpur", null, 5, null, "Value for money. Cuts tiles and steel equally well.", "Great Value"],
    ["Sunil Bhatia", "Delhi", null, 5, null, "Arrived the next morning. Very happy with the service.", "Fast Delivery"],
    ["Ganesh Iyer", "Mumbai", "Iyer Marine Services", 4, null, "Solid tool for ship repair work. Carbon brushes lasted well.", null],
  ],
  "TS-MIC-INS-310925A": [
    ["Prakash Deshmukh", "Nashik", "Deshmukh Precision", 5, "Accurate and smooth", "Checked against our gauge blocks, within 2 µm across the range. Display is clear and the ratchet is smooth.", "Genuine Product"],
    ["Lakshmi Narayanan", "Chennai", null, 5, null, "Good micrometer for the price. Calibration certificate included.", "Great Value"],
    ["Rohit Saini", "Rudrapur", "Saini Auto Components", 4, null, "Bought 15 for our QC lab. All arrived with certificates and serial numbers.", "Bulk Ready"],
    ["Asha Menon", "Bengaluru", null, 5, null, "Fast delivery and well packed in the original case.", "Fast Delivery"],
  ],
  "TS-VCL-MIT-50019630": [
    ["Venkatesh Rao", "Hyderabad", "VR Tool Room", 5, "Japanese quality", "Clear display, smooth slide and it keeps zero when switched off. Genuine Mitutoyo, verified the serial with the distributor.", "Genuine Product"],
    ["Nitin Agarwal", "Agra", null, 5, null, "Worth the extra cost over unbranded digital calipers. Very precise.", null],
    ["Shalini Gupta", "Noida", "SG Quality Labs", 5, null, "Delivered same week to our Noida Sector 63 office. Invoice had our GSTIN correctly.", "Fast Delivery"],
    ["Balwinder Singh", "Chandigarh", null, 4, null, "Excellent caliper. The case could be better.", null],
    ["Arun Pillai", "Thiruvananthapuram", "Pillai Engineering", 5, null, "Ordered 8 for our inspection team. All excellent.", "Bulk Ready"],
  ],
  "TS-TKT-TAP-1001": [
    ["Vinod Kumar", "Bhiwadi", "VK Maintenance Services", 5, "Taparia never disappoints", "Strong spanners and pliers in one box. We keep one kit in every maintenance trolley.", "Bulk Ready"],
    ["Rekha Singh", "Patna", null, 5, null, "Genuine Taparia at a lower price than the local market.", "Great Value"],
    ["Dinesh Pandey", "Varanasi", null, 4, null, "Good quality tools. The box is basic but fine.", null],
    ["Mahesh Prajapati", "Noida", null, 5, "Everything for home repairs", "Using Taparia tools for 15 years. This kit is the same trusted quality.", "Genuine Product"],
    ["Geeta Devi", "Dehradun", null, 5, null, "Delivered in three days. Good packing.", "Fast Delivery"],
    ["Naveen Reddy", "Warangal", null, 5, null, "Good quality, quick delivery.", "Fast Delivery"],
  ],
  "TS-SSH-KAR-FS61": [
    ["Ashok Mehta", "Vapi", "Mehta Chemicals", 5, "Bought 200 pairs", "We buy these for all our plant workers. Sizes are accurate and the sole resists oil well.", "Bulk Ready"],
    ["Sunita Yadav", "Gurugram", null, 4, null, "Comfortable for a steel-toe shoe. Took a week to break in.", null],
    ["Rajiv Khanna", "Sonipat", "Khanna Warehousing", 5, null, "Good price for genuine Karam with IS marking.", "Genuine Product"],
    ["Pradeep Nagar", "Greater Noida", null, 5, null, "Next-day delivery in Greater Noida. Very convenient.", "Fast Delivery"],
  ],
  "TS-TGC-PTC-201B": [
    ["Kishore Bhat", "Mangaluru", "Bhat Tool Works", 5, "Solid clamp", "Holds firmly on our welding fixtures and the flanged base sits flat.", null],
    ["Satish Chauhan", "Rajkot", null, 5, null, "Well made for the price. Plating is even and the pivots have no play.", "Great Value"],
    ["Meena Krishnan", "Hosur", "MK Auto Parts", 4, null, "Ordered 40 for our fixture section. Good quality, quick dispatch.", "Bulk Ready"],
  ],
  "TS-FST-UNB-M8X25": [
    ["Santosh Patil", "Kolhapur", "Patil Tool & Die", 5, "Genuine Unbrako", "Heads are clean and the sockets don't round off. We ordered 20 boxes for our press tool section.", "Bulk Ready"],
    ["Farhan Ali", "Bhopal", null, 4, null, "Good finish and correct length. Every box had the full count.", null],
    ["Thomas Mathew", "Kottayam", "TM Engineering", 5, null, "Real 12.9 grade. They hold torque in our die sets without stretching.", "Genuine Product"],
    ["Rakesh Mishra", "Allahabad", null, 5, null, "Delivered in two days with a proper GST invoice.", "Fast Delivery"],
  ],
  "TS-CTW-BOS-105X1X25": [
    ["Gurpreet Sandhu", "Ludhiana", "Sandhu Agro Implements", 5, "Fast, clean cuts", "Thin discs cut SS and MS pipe quickly with very little burr. We use 10 boxes a month.", "Bulk Ready"],
    ["Hemant Soni", "Udaipur", null, 5, null, "Genuine Bosch, better life than the cheap wheels.", "Genuine Product"],
    ["Rafiq Khan", "Aurangabad", "Khan Fabrication", 4, null, "Good wheels. Price per piece works out well in the pack of 25.", "Great Value"],
    ["Vijay Shetty", "Mumbai", null, 5, null, "Delivered next day in Andheri.", "Fast Delivery"],
    ["Kamal Jain", "Indore", null, 5, null, "Consistent quality box after box.", null],
  ],
  "TS-WMC-ADO-CHAMP200": [
    ["Sukhdev Singh", "Amritsar", "Sukhdev Gate Works", 4, "Good for 3.15 mm rods", "Runs 3.15 mm electrodes smoothly all day and handles 4 mm rods too. Great for site work.", null],
    ["Ajay Rathore", "Jodhpur", null, 5, null, "Light and easy to carry. Arc is stable even with voltage fluctuation.", "Great Value"],
    ["Mohan Das", "Bhubaneswar", null, 4, null, "Good machine for the price. Cables could be longer.", null],
    ["Nikhil Jadhav", "Pune", "NJ Fabricators", 5, null, "Bought 3 for our site teams. Delivered within the week with invoice.", "Fast Delivery"],
  ],
  "TS-HWR-POL-MX15R": [
    ["Rahul Sharma", "Noida", "Rahul Electricals", 5, "Genuine Polycab", "Checked the hologram and length, full 90 m. We buy 20 coils at a time for housing projects.", "Bulk Ready"],
    ["Sneha Kapoor", "Delhi", null, 5, null, "Cheaper than the shop near me and delivered the next day.", "Fast Delivery"],
    ["Venu Gopal", "Bengaluru", null, 5, null, "Original product. Very flexible wire, easy to pull through conduit.", "Genuine Product"],
    ["Akhilesh Tripathi", "Lucknow", "AT Builders", 4, null, "Good quality. Would like better bulk discounts for 100+ coils.", "Great Value"],
    ["Mukesh Rawat", "Haridwar", null, 5, null, "Fast and reliable supplier for wires.", null],
    ["Shankar Murthy", "Mysuru", null, 5, null, "Same quality as the authorised dealer, delivered home.", "Genuine Product"],
  ],
  "TS-ACP-ING-AC255081": [
    ["Rajinder Pal", "Jalandhar", "RP Auto Garage", 4, "Good for garage use", "Runs our impact wrench and spray gun well. Slightly loud but expected.", null],
    ["Siddharth Bose", "Kolkata", null, 5, null, "Well packed and delivered in four days. Works perfectly.", "Fast Delivery"],
    ["Yogesh Patil", "Nagpur", "Patil Furniture", 4, null, "Good value for a 50 litre compressor. Pressure builds quickly.", "Great Value"],
    ["Irfan Qureshi", "Bhopal", null, 5, null, "Genuine Ingco with warranty card. No oil leaks.", "Genuine Product"],
  ],
};

/** 10 featured home reviews (DESIGN.md §5.14), about the store rather than one product. */
const homeReviews: Row[] = [
  ["Rajeev Khurana", "Gurugram", "Khurana Engineering Pvt. Ltd.", 5, null, "We moved our tooling purchases to Tools Solutions six months ago. Pricing is transparent, GST invoices are always correct and deliveries reach our Manesar plant in two days.", "Fast Delivery"],
  ["Ananya Bhattacharya", "Kolkata", "Eastern Fabtech", 5, null, "Genuine Magicut and KPT cutters at dealer prices. Their team helped us pick the right cutter for 25 mm plate.", "Genuine Product"],
  ["Mohit Agarwal", "Noida", "MA Facility Management", 5, null, "Ordered 300 pairs of safety shoes in mixed sizes. Packed size-wise and delivered to two sites on the same day.", "Bulk Ready"],
  ["Srinivas Reddy", "Hyderabad", "SR Tool Room", 4, null, "Good range of Insize and Mitutoyo instruments with calibration certificates. Prices beat our usual distributor.", "Great Value"],
  ["Pankaj Sethi", "Delhi", null, 5, null, "Bought a Bosch drill and grinder for my workshop. Delivered next day with warranty cards and a proper bill.", "Fast Delivery"],
  ["Lalitha Krishnan", "Chennai", "LK Electricals", 5, null, "Polycab wires and MCBs in bulk with credit terms for our contracting business. Very professional service.", "Bulk Ready"],
  ["Devendra Singh", "Jaipur", "DS Steel Structures", 5, null, "The quote came within an hour for 60 annular cutters and 20 boxes of cutting wheels. Better than the local market.", "Great Value"],
  ["Harish Menon", "Bengaluru", null, 4, null, "Easy to order, clear product details and genuine brands. Wish they had more pneumatic fittings.", "Genuine Product"],
  ["Parveen Kaur", "Chandigarh", "PK Interiors", 5, null, "Our go-to supplier for power tools and accessories. WhatsApp support answers quickly.", "Fast Delivery"],
  ["Ashwin Desai", "Ahmedabad", "Desai Pumps & Motors", 5, null, "Consistent quality on welding electrodes and abrasives every month. Billing and delivery are always on time.", "Bulk Ready"],
];

export type SeedReview = {
  id: string;
  productSku: string | null;
  author: string;
  city: string;
  company: string | null;
  rating: number;
  title: string | null;
  body: string;
  tag: string | null;
  isFeatured: boolean;
  createdAt: Date;
};

const SEED_EPOCH = Date.UTC(2026, 10, 20); // 20 Nov 2026
const daysAgo = (n: number) => new Date(SEED_EPOCH - n * 86_400_000);

const toReview = (id: string, productSku: string | null, isFeatured: boolean, row: Row, age: number): SeedReview => {
  const [author, city, company, rating, title, body, tag] = row;
  return { id, productSku, author, city, company, rating, title, body, tag, isFeatured, createdAt: daysAgo(age) };
};

export const reviews: SeedReview[] = [
  ...Object.entries(productReviews).flatMap(([sku, rows], pi) =>
    rows.map((row, i) => toReview(`rev-${sku.toLowerCase()}-${i + 1}`, sku, false, row, 3 + ((pi * 11 + i * 17) % 160))),
  ),
  ...homeReviews.map((row, i) => toReview(`rev-home-${i + 1}`, null, true, row, 2 + i * 9)),
];

export const productReviewSkus = Object.keys(productReviews);
