export type OtrVariant = {
  id: string;
  modelSlug: string;
  modelGroup: string;
  name: string;
  price: number;
  image: string;
};

export const OTR_SOURCE_META = {
  region: 'Wilayah Bekasi',
  skNumber: 'AI-DSO/DKI/WILAYAH/PL/37/XI/2026',
  effectiveDate: '1 November 2026',
};

function imageForVariant(modelGroup: string, name: string): string {
  switch (modelGroup) {
    case 'NEW AYLA':
      return '/images/ayla/utama.png';
    case 'SIGRA':
      return '/images/sigra/utama.png';
    case 'ALL NEW XENIA':
      return '/images/xenia/utama.png';
    case 'NEW TERIOS':
      return '/images/terios/utama.png';
    case 'NEW SIRION':
      return '/images/sirion/utama.png';
    case 'LUXIO':
      return '/images/luxio/utama.png';
    case 'GRAN MAX PICK UP & PICK UP BOX':
      return '/images/gran-max-pu/utama.png';
    case 'GRAN MAX MINIBUS':
      return name.includes(' BV ') ? '/images/gran-max-bv/utama.png' : '/images/gran-max-mb/utama.png';
    case 'ROCKY':
      return name.includes('HYBRID') ? '/images/rocky-hybrid/utama.png' : '/images/rocky/utama.png';
    default:
      return '/images/xenia/utama.png';
  }
}

function slugForVariant(modelGroup: string, name: string): string {
  switch (modelGroup) {
    case 'NEW AYLA':
      return 'ayla';
    case 'SIGRA':
      return 'sigra';
    case 'ALL NEW XENIA':
      return 'xenia';
    case 'NEW TERIOS':
      return 'terios';
    case 'NEW SIRION':
      return 'sirion';
    case 'LUXIO':
      return 'luxio';
    case 'GRAN MAX PICK UP & PICK UP BOX':
    case 'GRAN MAX MINIBUS':
      return 'gran-max';
    case 'ROCKY':
      return name.includes('HYBRID') ? 'rocky-hybrid' : 'rocky';
    default:
      return 'xenia';
  }
}

const RAW_OTR_DATA: ReadonlyArray<{ group: string; items: ReadonlyArray<readonly [string, number]> }> = [
  {
    group: 'NEW AYLA',
    items: [
      ['ALL NEW ASTRADAIHATSU AYLA 1.0 M MT', 153_000_000],
      ['ALL NEW ASTRADAIHATSU AYLA 1.0 X MT', 165_900_000],
      ['ALL NEW ASTRADAIHATSU AYLA 1.0 X MT ADS', 171_800_000],
      ['ALL NEW ASTRADAIHATSU AYLA 1.0 X CVT', 185_900_000],
      ['ALL NEW ASTRADAIHATSU AYLA 1.0 X CVT ADS', 191_800_000],
      ['ALL NEW ASTRADAIHATSU AYLA 1.2 R MT', 178_000_000],
      ['ALL NEW ASTRADAIHATSU AYLA 1.2 R MT ADS', 183_900_000],
      ['ALL NEW ASTRADAIHATSU AYLA 1.2 R CVT', 198_000_000],
      ['ALL NEW ASTRADAIHATSU AYLA 1.2 R CVT ADS', 203_900_000],
    ],
  },
  {
    group: 'SIGRA',
    items: [
      ['SIGRA 1.0 D MT MC', 157_750_000],
      ['SIGRA 1.0 M MT MC', 170_150_000],
      ['SIGRA 1.2 X MT MC', 173_900_000],
      ['SIGRA 1.2 X MT DLX MC', 179_500_000],
      ['SIGRA 1.2 X AT MC', 187_200_000],
      ['SIGRA 1.2 X AT DLX MC', 192_700_000],
      ['SIGRA 1.2 R MT MC', 180_600_000],
      ['SIGRA 1.2 R MT DLX MC', 184_400_000],
      ['SIGRA 1.2 R AT MC', 195_400_000],
      ['SIGRA 1.2 R AT DLX MC', 199_200_000],
      ['SIGRA 1.2 R MT DLX SD', 186_500_000],
      ['SIGRA 1.2 R AT DLX SD', 201_300_000],
      ['SIGRA 1.2 R MT IMP', 182_600_000],
      ['SIGRA 1.2 R MT DLX IMP', 188_500_000],
      ['SIGRA 1.2 R MT DLX IMP 2 TONE', 190_500_000],
      ['SIGRA 1.2 R AT IMP', 197_400_000],
      ['SIGRA 1.2 R AT DLX IMP', 203_300_000],
      ['SIGRA 1.2 R AT DLX IMP 2 TONE', 205_300_000],
    ],
  },
  {
    group: 'ALL NEW XENIA',
    items: [
      ['ALL NEW XENIA 1.3 M MT', 237_250_000],
      ['ALL NEW XENIA 1.3 X MT', 240_450_000],
      ['ALL NEW XENIA 1.3 X CVT', 257_850_000],
      ['ALL NEW XENIA 1.3 R MT', 251_450_000],
      ['ALL NEW XENIA 1.3 R MT ADS', 260_550_000],
      ['ALL NEW XENIA 1.3 R MT ADS X', 263_050_000],
      ['ALL NEW XENIA 1.3 R MT ADS X TWO TONE', 265_050_000],
      ['ALL NEW XENIA 1.3 R MT SC', 252_950_000],
      ['ALL NEW XENIA 1.3 R MT SC ADS', 262_050_000],
      ['ALL NEW XENIA 1.3 R CVT', 268_950_000],
      ['ALL NEW XENIA 1.3 R CVT ADS', 277_950_000],
      ['ALL NEW XENIA 1.3 R CVT ADS X', 280_450_000],
      ['ALL NEW XENIA 1.3 R CVT ADS X TWO TONE', 282_450_000],
      ['ALL NEW XENIA 1.3 R CVT SC', 270_450_000],
      ['ALL NEW XENIA 1.3 R CVT SC ADS', 279_450_000],
      ['ALL NEW XENIA 1.5 R MT', 268_650_000],
      ['ALL NEW XENIA 1.5 R MT ADS', 277_650_000],
      ['ALL NEW XENIA 1.5 R MT SC', 270_150_000],
      ['ALL NEW XENIA 1.5 R MT SC ADS', 279_150_000],
      ['ALL NEW XENIA 1.5 R CVT', 283_050_000],
      ['ALL NEW XENIA 1.5 R CVT ADS', 292_150_000],
      ['ALL NEW XENIA 1.5 R CVT ADS X', 294_650_000],
      ['ALL NEW XENIA 1.5 R CVT ADS X TWO TONE', 296_650_000],
      ['ALL NEW XENIA 1.5 R CVT SC', 284_550_000],
      ['ALL NEW XENIA 1.5 R CVT SC ADS', 293_650_000],
      ['ALL NEW XENIA 1.5 R CVT ASA', 292_950_000],
      ['ALL NEW XENIA 1.5 R CVT ASA SC', 294_450_000],
      ['ALL NEW XENIA 1.5 R CVT ASA+', 303_950_000],
      ['ALL NEW XENIA 1.5 R CVT ASA+ SC', 305_450_000],
    ],
  },
  {
    group: 'NEW TERIOS',
    items: [
      ['NEW TERIOS X MT MC', 266_650_000],
      ['NEW TERIOS X MT ADS MC', 278_600_000],
      ['NEW TERIOS X AT MC', 277_550_000],
      ['NEW TERIOS X AT ADS MC', 289_500_000],
      ['NEW TERIOS R MT MC', 294_250_000],
      ['NEW TERIOS R MT ADS MC', 304_250_000],
      ['NEW TERIOS R AT MC', 305_150_000],
      ['NEW TERIOS R AT ADS MC', 315_150_000],
      ['NEW TERIOS R MT CUSTOM MC', 317_050_000],
      ['NEW TERIOS R AT CUSTOM MC', 327_950_000],
      ['NEW TERIOS X AT SE MC', 279_550_000],
    ],
  },
  {
    group: 'ROCKY',
    items: [
      ['NEW ROCKY 1.2 M MT', 224_250_000],
      ['NEW ROCKY 1.2 M MT HU', 224_900_000],
      ['NEW ROCKY 1.2 M CVT', 242_150_000],
      ['NEW ROCKY 1.2 M CVT HU', 242_800_000],
      ['NEW ROCKY 1.2 X MT', 238_350_000],
      ['NEW ROCKY 1.2 X MT HU', 239_000_000],
      ['NEW ROCKY 1.2 X MT ADS', 246_450_000],
      ['NEW ROCKY 1.2 X MT ADS HU', 247_100_000],
      ['NEW ROCKY 1.2 X CVT', 256_250_000],
      ['NEW ROCKY 1.2 X CVT HU', 256_900_000],
      ['NEW ROCKY 1.2 X CVT ADS', 264_350_000],
      ['NEW ROCKY 1.2 X CVT ADS HU', 265_000_000],
      ['NEW ROCKY 1.0 R TC MT', 264_250_000],
      ['NEW ROCKY 1.0 R TC MT 2 TONE', 266_750_000],
      ['NEW ROCKY 1.0 R TC MT ADS', 272_350_000],
      ['NEW ROCKY 1.0 R TC MT ADS 2 TONE', 274_850_000],
      ['NEW ROCKY 1.0 R TC CVT', 279_250_000],
      ['NEW ROCKY 1.0 R TC CVT 2 TONE', 281_750_000],
      ['NEW ROCKY 1.0 R TC CVT ADS', 287_350_000],
      ['NEW ROCKY 1.0 R TC CVT ADS 2 TONE', 289_850_000],
      ['NEW ROCKY 1.0 R TC CVT ASA', 289_150_000],
      ['NEW ROCKY 1.0 R TC CVT ASA 2 TONE', 291_650_000],
      ['NEW ROCKY 1.0 R TC CVT ASA+ SC', 301_650_000],
      ['ROCKY HYBRID 1.2 X', 300_850_000],
    ],
  },
  {
    group: 'NEW SIRION',
    items: [
      ['NEW SIRION X CVT', 238_450_000],
      ['NEW SIRION R CVT', 247_650_000],
    ],
  },
  {
    group: 'LUXIO',
    items: [
      ['LUXIO 1.5 D M/T MC E4', 250_850_000],
      ['LUXIO 1.5 X M/T MC E4', 270_050_000],
      ['LUXIO 1.5 X A/T MC E4', 282_150_000],
    ],
  },
  {
    group: 'GRAN MAX MINIBUS',
    items: [
      ['GRAN MAX BV 1.3 FH E4 FS', 191_750_000],
      ['GRAN MAX BV 1.3 AC FH E4 FS', 195_950_000],
      ['GRAN MAX BV 1.3 AC AB E4 FS', 201_950_000],
      ['GRAN MAX BV 1.5 AC PS FS', 202_450_000],
      ['GRAN MAX BV 1.5 AC PS ABS MC FS', 213_550_000],
      ['GRAN MAX BV 1.5 AT AC PS ABS FS', 238_900_000],
      ['GRAN MAX MB 1.3 D FH E4 FS', 223_750_000],
      ['GRAN MAX MB 1.3 D AB E4 FS', 230_350_000],
      ['GRAN MAX MB 1.3 D FF FH E4 FS', 230_550_000],
      ['GRAN MAX MB 1.5 D PS MC FS', 244_250_000],
    ],
  },
  {
    group: 'GRAN MAX PICK UP & PICK UP BOX',
    items: [
      ['GRAN MAX PU 1.3 STD FH E4', 182_150_000],
      ['GRAN MAX PU BOX 1.3 ALUMUNIUM PT FH E4', 206_150_000],
      ['GRAN MAX PU 1.3 3W FH E4', 182_150_000],
      ['GRAN MAX PU BOX 1.3 3W ALUMUNIUM FH E4', 206_150_000],
      ['GRAN MAX PU 1.3 STD GL E4', 180_550_000],
      ['GRAN MAX PU BOX 1.3 ALUMUNIUM PT GL E4', 204_550_000],
      ['GRAN MAX PU 1.5 STD MC', 191_550_000],
      ['GRAN MAX PU BOX 1.5 ALUMUNIUM PT MC', 215_650_000],
      ['GRAN MAX PU 1.5 3W MC', 191_550_000],
      ['GRAN MAX PU BOX 1.5 3W PT MC', 215_350_000],
      ['GRAN MAX PU BOX 1.5 3W ALUMUNIUM MC', 215_650_000],
      ['GRAN MAX PU AC PS 1.5 MC', 198_650_000],
      ['GRAN MAX PU AC PS BOX 1.5 ALUMIN PT MC', 222_750_000],
      ['GRAN MAX PU AC PS 1.5 AB MC', 204_550_000],
      ['GRAN MAX PU BOX 1.3 ALUMUNIUM ST FH E4', 206_150_000],
    ],
  },
];

export const OTR_GROUPS: ReadonlyArray<{ group: string; items: OtrVariant[] }> = RAW_OTR_DATA.map(({ group, items }) => ({
  group,
  items: items.map(([name, price], index) => ({
    id: `${group.toLowerCase().replace(/[^a-z0-9]+/g, '-')}-${index}-${name.toLowerCase().replace(/[^a-z0-9]+/g, '-')}`,
    modelSlug: slugForVariant(group, name),
    modelGroup: group,
    name,
    price,
    image: imageForVariant(group, name),
  })),
}));

export const ALL_OTR_VARIANTS: OtrVariant[] = OTR_GROUPS.flatMap((g) => g.items);

export function variantsForModelSlug(slug: string): Array<{ name: string; price: number }> {
  return ALL_OTR_VARIANTS.filter((v) => v.modelSlug === slug).map((v) => ({ name: v.name, price: v.price }));
}
